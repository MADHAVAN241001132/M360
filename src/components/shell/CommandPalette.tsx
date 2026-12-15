import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, ShieldAlert } from 'lucide-react';
import { M360_MODULES, SYSTEM_WORKSPACES } from '@/lib/module-registry';
import { useAppStore } from '@/stores/app-store';

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen } = useAppStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      } else if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = [
      { id: 'home', label: 'Command Centre', sub: '40 live widgets & daily overview', route: '/', privacy: 2 },
      { id: 'modules', label: 'All 19 Modules Directory', sub: 'Browse all life dimensions', route: '/modules', privacy: 2 },
      ...M360_MODULES.map((m) => ({
        id: m.id,
        label: `${m.number} · ${m.name}`,
        sub: m.description,
        route: m.route,
        privacy: m.aiPrivacyLevel,
      })),
      ...SYSTEM_WORKSPACES.map((s) => ({
        id: s.id,
        label: `${s.prefix} · ${s.name}`,
        sub: 'System Workspace',
        route: s.route,
        privacy: 2,
      })),
    ];
    if (!q) return base.slice(0, 10);
    return base.filter(
      (item) => item.label.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q),
    );
  }, [query]);

  if (!commandPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/60"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="m360-card w-full max-w-xl overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Universal Command Palette"
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--m360-border)]">
          <Search className="w-4 h-4 text-[var(--m360-text-muted)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to module, workspace, or system centre (Ctrl+K)..."
            className="w-full bg-transparent text-sm outline-none text-[var(--m360-text)] placeholder:text-[var(--m360-text-muted)]"
          />
          <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded border border-[var(--m360-border)] text-[var(--m360-text-muted)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-[var(--m360-border-subtle)]">
          {results.length === 0 ? (
            <div className="p-6 text-center text-sm text-[var(--m360-text-muted)]">
              No matching destinations found.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  navigate(item.route);
                  setCommandPaletteOpen(false);
                  setQuery('');
                }}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[var(--m360-surface-secondary)] transition-colors"
              >
                <div className="min-w-0 pr-3">
                  <div className="text-sm font-medium truncate flex items-center gap-2">
                    <span>{item.label}</span>
                    {item.privacy === 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--m360-border)] text-[var(--m360-text-muted)]">
                        <ShieldAlert className="w-3 h-3" /> Level 0
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--m360-text-muted)] truncate">{item.sub}</div>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 text-[var(--m360-text-muted)]" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
