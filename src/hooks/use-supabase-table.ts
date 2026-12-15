import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/AuthProvider';
import { offlineDb } from '@/lib/offline-db';
import { queueOfflineMutation } from '@/engines/sync-engine';

export interface TableQueryOptions {
  orderBy?: string;
  ascending?: boolean;
  filters?: Record<string, string | number | boolean>;
  offlineCapable?: boolean;
}

export function useSupabaseTable<T extends { id: string }>(
  tableName: string,
  options: TableQueryOptions = {},
) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = [tableName, user?.id, options.orderBy, options.ascending, JSON.stringify(options.filters ?? {})];

  const listQuery = useQuery({
    queryKey,
    enabled: Boolean(user?.id && supabase),
    queryFn: async (): Promise<T[]> => {
      if (!supabase || !user?.id) return [];
      try {
        let q = supabase.from(tableName).select('*').eq('owner_id', user.id);
        if (options.filters) {
          for (const [k, v] of Object.entries(options.filters)) {
            q = q.eq(k, v);
          }
        }
        if (options.orderBy) {
          q = q.order(options.orderBy, { ascending: options.ascending ?? false });
        } else {
          q = q.order('created_at', { ascending: false });
        }
        const { data, error } = await q;
        if (error) throw error;
        const rows = (data ?? []) as T[];

        if (options.offlineCapable) {
          await offlineDb.cache.bulkPut(
            rows.map((r) => ({
              key: `${tableName}:${r.id}`,
              tableName,
              recordId: r.id,
              data: r as unknown as Record<string, unknown>,
              updatedAt: new Date().toISOString(),
            })),
          );
        }
        return rows;
      } catch (err) {
        if (options.offlineCapable && !navigator.onLine) {
          const cached = await offlineDb.cache.where('tableName').equals(tableName).toArray();
          return cached.map((c) => c.data as unknown as T);
        }
        throw err;
      }
    },
  });

  const createMutation = useMutation({
    mutationFn: async (payload: Partial<T>) => {
      if (!user?.id) throw new Error('Not authenticated');
      const id = payload.id ?? crypto.randomUUID();
      const record = { ...payload, id, owner_id: user.id };

      if (!navigator.onLine && options.offlineCapable) {
        await queueOfflineMutation({
          tableName,
          operation: 'insert',
          recordId: id,
          payload: record as Record<string, unknown>,
        });
        await offlineDb.cache.put({
          key: `${tableName}:${id}`,
          tableName,
          recordId: id,
          data: record as Record<string, unknown>,
          updatedAt: new Date().toISOString(),
        });
        return record as unknown as T;
      }

      if (!supabase) throw new Error('Supabase not configured');
      const { data, error } = await supabase.from(tableName).insert(record).select().single();
      if (error) throw error;
      return data as T;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [tableName] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates, baseVersion }: { id: string; updates: Partial<T>; baseVersion?: number }) => {
      if (!user?.id) throw new Error('Not authenticated');
      if (!navigator.onLine && options.offlineCapable) {
        await queueOfflineMutation({
          tableName,
          operation: 'update',
          recordId: id,
          payload: updates as Record<string, unknown>,
          baseVersion,
        });
        return { id, ...updates } as unknown as T;
      }
      if (!supabase) throw new Error('Supabase not configured');
      const { data, error } = await supabase
        .from(tableName)
        .update(updates as Record<string, unknown>)
        .eq('id', id)
        .eq('owner_id', user.id)
        .select()
        .single();
      if (error) throw error;
      return data as T;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [tableName] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!user?.id) throw new Error('Not authenticated');
      if (!navigator.onLine && options.offlineCapable) {
        await queueOfflineMutation({
          tableName,
          operation: 'delete',
          recordId: id,
          payload: {},
        });
        await offlineDb.cache.delete(`${tableName}:${id}`);
        return id;
      }
      if (!supabase) throw new Error('Supabase not configured');
      const { error } = await supabase.from(tableName).delete().eq('id', id).eq('owner_id', user.id);
      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [tableName] });
    },
  });

  return {
    data: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    error: listQuery.error,
    refetch: listQuery.refetch,
    createRecord: createMutation.mutateAsync,
    updateRecord: updateMutation.mutateAsync,
    deleteRecord: deleteMutation.mutateAsync,
    isMutating: createMutation.isPending || updateMutation.isPending || deleteMutation.isPending,
  };
}
