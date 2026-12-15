import { useSupabaseTable } from './use-supabase-table';

export interface M360Task {
  id: string;
  owner_id: string;
  title: string;
  description?: string | null;
  module: string;
  source_record_id?: string | null;
  parent_task_id?: string | null;
  goal_id?: string | null;
  status: 'inbox' | 'todo' | 'in_progress' | 'done' | 'cancelled' | 'backlog';
  priority: 'critical' | 'high' | 'medium' | 'low';
  due_at?: string | null;
  scheduled_start?: string | null;
  scheduled_end?: string | null;
  estimated_minutes: number;
  actual_minutes: number;
  recurrence_rule?: string | null;
  tags: string[];
  is_archived: boolean;
  deleted_at?: string | null;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
  version: number;
}

export function useTasks(moduleFilter?: string) {
  const table = useSupabaseTable<M360Task>('tasks', {
    orderBy: 'created_at',
    ascending: false,
    filters: moduleFilter ? { module: moduleFilter, is_archived: false } : { is_archived: false },
    offlineCapable: true,
  });

  const activeTasks = table.data.filter((t) => !t.deleted_at);

  const toggleDone = async (task: M360Task) => {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    await table.updateRecord({
      id: task.id,
      baseVersion: task.version,
      updates: {
        status: nextStatus,
        completed_at: nextStatus === 'done' ? new Date().toISOString() : null,
      },
    });
  };

  return {
    ...table,
    tasks: activeTasks,
    toggleDone,
  };
}
