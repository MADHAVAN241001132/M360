import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Shield } from 'lucide-react';
import { M360_MODULES, SYSTEM_WORKSPACES } from '@/lib/module-registry';

export function ModulesDirectoryPage() {
  const [filter, setFilter] = useState<'all' | 'productivity' | 'business' | 'growth' | 'personal' | 'intelligence'>('all');

  const visible = filter === 'all' ? M360_MODULES : M360_MODULES.filter((m) => m.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-xl font-semibold">All 19 Life Modules</h2>
          <p className="text-xs text-[var(--m360-text-muted)] mt-1">
            Private single-owner workspaces unified by 25 shared engines and strict Level 0–4 AI privacy.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'productivity', 'business', 'growth', 'personal', 'intelligence'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded text-xs font-medium capitalize border ${
                filter === cat
                  ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                  : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visible.map((m) => (
          <Link
            key={m.id}
            to={m.route}
            className="m360-card p-5 hover:border-[var(--m360-text-muted)] transition-colors flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[var(--m360-text-muted)]">
                  {m.number} · {m.prefix}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded border border-[var(--m360-border)] text-[var(--m360-text-muted)]">
                  <Shield className="w-3 h-3" /> Level {m.aiPrivacyLevel}
                </span>
              </div>
              <h3 className="font-headline text-base font-semibold flex items-center justify-between">
                <span>{m.name}</span>
                <ArrowUpRight className="w-4 h-4 text-[var(--m360-text-muted)]" />
              </h3>
              <p className="text-xs text-[var(--m360-text-muted)] leading-relaxed">{m.description}</p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[var(--m360-border-subtle)] text-[11px] font-mono text-[var(--m360-text-muted)]">
              <span>{m.destinations} Stitch destinations</span>
              <span>{m.aiPrivacyLabel.split('·')[1]?.trim() ?? m.aiPrivacyLabel}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="space-y-3">
        <h3 className="font-headline text-base font-semibold">Shared System Workspaces</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SYSTEM_WORKSPACES.map((s) => (
            <Link
              key={s.id}
              to={s.route}
              className="m360-card p-4 hover:border-[var(--m360-text-muted)] flex items-center justify-between"
            >
              <div>
                <div className="font-mono text-[10px] text-[var(--m360-text-muted)]">{s.prefix}</div>
                <div className="text-sm font-medium">{s.name}</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[var(--m360-text-muted)]" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
