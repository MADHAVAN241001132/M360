import { useMemo, useState } from 'react';
import { Clock, Search } from 'lucide-react';
import { useSupabaseTable } from '@/hooks/use-supabase-table';

interface ActivityRow {
  id: string;
  module_id: string;
  entity_type: string;
  entity_id?: string | null;
  action: string;
  summary: string;
  created_at: string;
}

export function ActivityTimelinePage() {
  const logs = useSupabaseTable<ActivityRow>('m360_activity_logs', { orderBy: 'created_at', ascending: false });
  const [moduleFilter, setModuleFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.data.filter((l) => {
      if (moduleFilter !== 'all' && l.module_id !== moduleFilter) return false;
      if (!q) return true;
      return l.summary.toLowerCase().includes(q) || l.action.toLowerCase().includes(q) || l.entity_type.toLowerCase().includes(q);
    });
  }, [logs.data, moduleFilter, search]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-headline text-xl font-semibold">Global Activity Timeline</h2>
        <p className="text-xs text-[var(--m360-text-muted)]">
          Secret-free audit trail of record creations, edits, attendance submissions, file uploads & automations
        </p>
      </div>

      <div className="m360-card p-3 flex flex-col sm:flex-row gap-2.5">
        <div className="flex items-center gap-2 flex-1 px-3 py-1.5 rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]">
          <Search className="w-3.5 h-3.5 text-[var(--m360-text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter activity logs..."
            className="w-full bg-transparent text-xs outline-none"
          />
        </div>
        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] text-xs"
        >
          <option value="all">All Modules</option>
          <option value="tuition">RM Tuition</option>
          <option value="zentro">ZENTRO</option>
          <option value="eduspark">EduSpark</option>
          <option value="automation">Automation</option>
          <option value="knowledge">Documents</option>
        </select>
      </div>

      <div className="m360-card divide-y divide-[var(--m360-border-subtle)]">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--m360-text-muted)]">
            No activity recorded yet.
          </div>
        ) : (
          filtered.slice(0, 60).map((l) => (
            <div key={l.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="space-y-0.5">
                <div className="font-medium">{l.summary}</div>
                <div className="font-mono text-[10px] text-[var(--m360-text-muted)] uppercase">
                  {l.module_id} · {l.entity_type} · {l.action}
                </div>
              </div>
              <div className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--m360-text-muted)] shrink-0">
                <Clock className="w-3 h-3" />
                {new Date(l.created_at).toLocaleString('en-IN')}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
