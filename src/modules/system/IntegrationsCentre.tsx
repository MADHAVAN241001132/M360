import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { INTEGRATIONS_67, type IntegrationStatus } from '@/engines/integrations-catalog';

const STATUS_LABELS: Record<IntegrationStatus, string> = {
  connected: 'Connected',
  disconnected: 'Disconnected',
  configuration_required: 'Config Required',
  authorization_required: 'OAuth Required',
  unsupported: 'Unsupported (PWA)',
  manual_import: 'Manual Import',
  quick_access: 'Quick Access',
  sync_failed: 'Sync Failed',
};

export function IntegrationsCentre() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INTEGRATIONS_67.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.capabilityNote.toLowerCase().includes(q)
      );
    });
  }, [search, statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-headline text-xl font-semibold">Integration Centre (67 Integrations)</h2>
        <p className="text-xs text-[var(--m360-text-muted)]">
          Honest capability & authorization states · No fabricated connections or client-side OAuth secrets
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded border border-[var(--m360-border)] bg-[var(--m360-surface)]">
          <Search className="w-3.5 h-3.5 text-[var(--m360-text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search all 67 integrations..."
            className="w-full bg-transparent text-xs outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface)]"
        >
          <option value="all">All Statuses ({INTEGRATIONS_67.length})</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div key={item.id} className="m360-card p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-[var(--m360-text-muted)]">
                  #{item.id} · {item.category}
                </span>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-[var(--m360-border)]">
                  {STATUS_LABELS[item.status]}
                </span>
              </div>
              <h3 className="font-headline text-sm font-semibold">{item.name}</h3>
              <p className="text-xs text-[var(--m360-text-muted)]">{item.capabilityNote}</p>
            </div>
            <div className="pt-2 border-t border-[var(--m360-border-subtle)] text-[11px] font-mono text-[var(--m360-text-muted)]">
              Action: {item.actionLabel}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
