import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';

export interface SelectableEntity {
  id: string;
  label: string;
  sublabel?: string;
  archived?: boolean;
}

interface EntitySelectorProps {
  label: string;
  entities: SelectableEntity[];
  value: string | string[];
  onChange: (next: string | string[]) => void;
  multiple?: boolean;
  placeholder?: string;
  includeArchived?: boolean;
}

export function EntitySelector({
  label,
  entities,
  value,
  onChange,
  multiple = false,
  placeholder = 'Search...',
  includeArchived = false,
}: EntitySelectorProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const selectedIds = useMemo(
    () => (Array.isArray(value) ? value : value ? [value] : []),
    [value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entities.filter((e) => {
      if (!includeArchived && e.archived) return false;
      if (!q) return true;
      return (
        e.label.toLowerCase().includes(q) ||
        (e.sublabel ?? '').toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q)
      );
    });
  }, [entities, query, includeArchived]);

  const toggle = (id: string) => {
    if (!multiple) {
      onChange(id);
      setOpen(false);
      return;
    }
    const exists = selectedIds.includes(id);
    onChange(exists ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
  };

  return (
    <div className="space-y-1.5 relative">
      <label className="block text-xs font-medium text-[var(--m360-text-muted)]">{label}</label>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedIds.map((id) => {
            const item = entities.find((e) => e.id === id);
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-[var(--m360-surface-secondary)] border border-[var(--m360-border)]"
              >
                <span>{item?.label ?? id.slice(0, 8)}</span>
                <button
                  type="button"
                  onClick={() => toggle(id)}
                  className="text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
                  aria-label="Remove selection"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]">
        <Search className="w-3.5 h-3.5 text-[var(--m360-text-muted)] shrink-0" />
        <input
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className="w-full bg-transparent text-xs outline-none"
        />
        {open && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-[10px] font-mono text-[var(--m360-text-muted)]"
          >
            Done
          </button>
        )}
      </div>

      {open && (
        <div className="z-30 max-h-48 overflow-y-auto m360-scroll-subtle rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface)] shadow-lg divide-y divide-[var(--m360-border-subtle)]">
          {filtered.length === 0 ? (
            <div className="p-3 text-xs text-[var(--m360-text-muted)]">No matching records.</div>
          ) : (
            filtered.slice(0, 30).map((e) => {
              const isSelected = selectedIds.includes(e.id);
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => toggle(e.id)}
                  className="w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs hover:bg-[var(--m360-surface-secondary)]"
                >
                  <div className="min-w-0">
                    <div className="font-medium truncate">{e.label}</div>
                    {e.sublabel && <div className="text-[10px] text-[var(--m360-text-muted)] truncate">{e.sublabel}</div>}
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0 text-[var(--m360-accent)]" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
