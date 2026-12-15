import { Database, Download } from 'lucide-react';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { exportToJSON } from '@/engines/export-engine';

interface AuditLog {
  id: string;
  module: string;
  action: string;
  entity_type: string;
  created_at: string;
}

export function DataBackupCentre() {
  const audits = useSupabaseTable<AuditLog>('audit_logs');
  const tasks = useSupabaseTable<{ id: string }>('tasks');
  const goals = useSupabaseTable<{ id: string }>('goals');
  const habits = useSupabaseTable<{ id: string }>('habits');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-xl font-semibold">Data, Backup & Recovery Centre</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Personal data export, 14 private Supabase Storage buckets & immutable audit history
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            exportToJSON('m360-personal-export', {
              exportedAt: new Date().toISOString(),
              tasks: tasks.data,
              goals: goals.data,
              habits: habits.data,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
        >
          <Download className="w-3.5 h-3.5" /> Export Personal Snapshot (JSON)
        </button>
      </div>

      <div className="m360-card p-4 flex items-center gap-3 text-xs text-[var(--m360-text-muted)]">
        <Database className="w-4 h-4 shrink-0" />
        <span>
          Connected to Supabase PostgreSQL (`dxmpzxupwmkdxhbbftfy`). Note: Automated Point-In-Time Recovery (PITR) depends on your Supabase project billing plan; use regular JSON/Excel exports for portable local backups.
        </span>
      </div>

      <div className="m360-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--m360-border)] font-headline text-sm font-semibold">
          Audit History
        </div>
        {audits.data.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--m360-text-muted)]">No audit events recorded yet.</div>
        ) : (
          <div className="divide-y divide-[var(--m360-border-subtle)]">
            {audits.data.slice(0, 20).map((a) => (
              <div key={a.id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                <span>
                  <strong className="font-mono">{a.module}</strong> · {a.action} ({a.entity_type})
                </span>
                <span className="font-mono text-[11px] text-[var(--m360-text-muted)]">
                  {new Date(a.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
