import { offlineDb, type OfflineMutation } from '@/lib/offline-db';
import { supabase } from '@/lib/supabase';

export async function queueOfflineMutation(input: Omit<OfflineMutation, 'id' | 'clientMutationId' | 'status' | 'createdAt'>) {
  const clientMutationId = crypto.randomUUID();
  const mutation: OfflineMutation = {
    ...input,
    clientMutationId,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  await offlineDb.mutations.add(mutation);
  return clientMutationId;
}

export async function flushOfflineQueue(ownerId: string): Promise<{
  syncedCount: number;
  conflictCount: number;
  failedCount: number;
}> {
  if (!supabase || !navigator.onLine) {
    return { syncedCount: 0, conflictCount: 0, failedCount: 0 };
  }

  const pending = await offlineDb.mutations.where('status').equals('pending').sortBy('createdAt');
  let syncedCount = 0;
  let conflictCount = 0;
  let failedCount = 0;

  for (const item of pending) {
    if (!item.id) continue;
    try {
      if (item.operation === 'insert') {
        const { error } = await supabase
          .from(item.tableName)
          .upsert({ ...item.payload, id: item.recordId, owner_id: ownerId }, { onConflict: 'id' });
        if (error) throw error;
      } else if (item.operation === 'update') {
        if (item.baseVersion !== undefined) {
          const { data: current, error: fetchErr } = await supabase
            .from(item.tableName)
            .select('*')
            .eq('id', item.recordId)
            .maybeSingle();
          if (fetchErr) throw fetchErr;
          if (current && typeof current.version === 'number' && current.version !== item.baseVersion) {
            await offlineDb.mutations.update(item.id, {
              status: 'conflict',
              conflictServerPayload: current,
            });
            conflictCount++;
            continue;
          }
        }
        const { error } = await supabase
          .from(item.tableName)
          .update(item.payload)
          .eq('id', item.recordId)
          .eq('owner_id', ownerId);
        if (error) throw error;
      } else if (item.operation === 'delete') {
        const { error } = await supabase
          .from(item.tableName)
          .delete()
          .eq('id', item.recordId)
          .eq('owner_id', ownerId);
        if (error) throw error;
      }

      await offlineDb.mutations.update(item.id, { status: 'synced' });
      await supabase.from('sync_log').upsert(
        {
          owner_id: ownerId,
          client_mutation_id: item.clientMutationId,
          table_name: item.tableName,
          operation: item.operation,
          record_id: item.recordId,
          status: 'synced',
        },
        { onConflict: 'owner_id,client_mutation_id' },
      );
      syncedCount++;
    } catch (err) {
      await offlineDb.mutations.update(item.id, {
        status: 'failed',
        errorMessage: err instanceof Error ? err.message : 'Sync failed',
      });
      failedCount++;
    }
  }

  if (syncedCount + conflictCount + failedCount > 0) {
    await offlineDb.syncHistory.add({
      timestamp: new Date().toISOString(),
      syncedCount,
      conflictCount,
      failedCount,
      summary: `Synced ${syncedCount}, conflicts ${conflictCount}, failed ${failedCount}`,
    });
  }

  return { syncedCount, conflictCount, failedCount };
}

export async function resolveConflictMutation(
  mutationId: number,
  resolution: 'keep_local' | 'accept_server',
  ownerId: string,
) {
  const item = await offlineDb.mutations.get(mutationId);
  if (!item || !supabase) return;

  if (resolution === 'keep_local') {
    const { error } = await supabase
      .from(item.tableName)
      .update(item.payload)
      .eq('id', item.recordId)
      .eq('owner_id', ownerId);
    if (error) throw error;
  }
  await offlineDb.mutations.update(mutationId, { status: 'synced' });
}
