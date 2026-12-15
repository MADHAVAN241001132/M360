import { useState } from 'react';
import { CheckCircle2, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { exportToPDF } from '@/engines/export-engine';

interface GoalRecord {
  id: string;
  title: string;
  description?: string;
  horizon: string;
  category: string;
  priority: string;
  status: string;
  progress_percent: number;
  outcome_verified: boolean;
  target_date?: string;
}

interface VisionCard {
  id: string;
  text: string;
  category: string;
}

export function GoalsWorkspace() {
  const goalsTable = useSupabaseTable<GoalRecord>('goals', { offlineCapable: true });
  const [tab, setTab] = useState<'goals' | 'vision-board' | 'horizons'>('goals');

  const [title, setTitle] = useState('');
  const [horizon, setHorizon] = useState('quarterly');
  const [category, setCategory] = useState('career');
  const [targetDate, setTargetDate] = useState('');

  // Interactive Vision Board with Undo/Redo
  const [cards, setCards] = useState<VisionCard[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('m360-vision-cards') ?? '[]');
    } catch {
      return [];
    }
  });
  const [history, setHistory] = useState<VisionCard[][]>([]);
  const [cardText, setCardText] = useState('');

  const saveCards = (next: VisionCard[]) => {
    setHistory((h) => [...h, cards]);
    setCards(next);
    localStorage.setItem('m360-vision-cards', JSON.stringify(next));
  };

  const undoCard = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setCards(prev);
    localStorage.setItem('m360-vision-cards', JSON.stringify(prev));
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await goalsTable.createRecord({
      title: title.trim(),
      horizon,
      category,
      target_date: targetDate || undefined,
      status: 'active',
      progress_percent: 0,
      outcome_verified: false,
    });
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-xl font-semibold">Goals & Vision Board</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Mission, 1–10 year visions, SMART goals, interactive vision board & verified outcomes (distinct from activity logs)
          </p>
        </div>

        <div className="flex gap-1.5">
          {[
            { id: 'goals', label: 'SMART Goals' },
            { id: 'vision-board', label: 'Vision Board' },
            { id: 'horizons', label: '1Y–10Y Horizons' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded text-xs font-medium border ${
                tab === t.id
                  ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                  : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'goals' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateGoal} className="m360-card p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-5">
              <label className="block text-xs text-[var(--m360-text-muted)] mb-1">Goal Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Crack Tier-1 SWE Placement, Scale ZENTRO to 5 Clients..."
                className="w-full px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[var(--m360-text-muted)] mb-1">Horizon</label>
              <select
                value={horizon}
                onChange={(e) => setHorizon(e.target.value)}
                className="w-full px-2.5 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="annual">Annual</option>
                <option value="1y">1 Year</option>
                <option value="3y">3 Years</option>
                <option value="5y">5 Years</option>
                <option value="10y">10 Years</option>
                <option value="mission">Mission</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[var(--m360-text-muted)] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-2.5 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              >
                <option value="career">Career / Placement</option>
                <option value="zentro">ZENTRO</option>
                <option value="academics">Academics</option>
                <option value="tuition">RM Tuition</option>
                <option value="health">Health</option>
                <option value="finance">Finance</option>
                <option value="personal">Personal</option>
              </select>
            </div>
            <div className="sm:col-span-3 flex gap-2">
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-2 py-2 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium shrink-0 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goalsTable.data.map((g) => (
              <div key={g.id} className="m360-card p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] uppercase text-[var(--m360-text-muted)]">
                      {g.horizon} · {g.category}
                    </div>
                    <h3 className="font-headline text-base font-semibold">{g.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => goalsTable.deleteRecord(g.id)}
                    className="p-1 text-[var(--m360-text-muted)] hover:text-[var(--m360-error)]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs tabular-nums">
                    <span>Activity Progress</span>
                    <span className="font-mono">{g.progress_percent}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={g.progress_percent}
                    onChange={(e) =>
                      goalsTable.updateRecord({ id: g.id, updates: { progress_percent: Number(e.target.value) } })
                    }
                    className="w-full"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--m360-border-subtle)] text-xs">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={g.outcome_verified}
                      onChange={(e) =>
                        goalsTable.updateRecord({
                          id: g.id,
                          updates: {
                            outcome_verified: e.target.checked,
                            status: e.target.checked ? 'completed' : 'active',
                          },
                        })
                      }
                    />
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--m360-success)]" />
                      Outcome Verified
                    </span>
                  </label>
                  <span className="font-mono text-[11px] text-[var(--m360-text-muted)]">
                    {g.target_date ?? 'No target date'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'vision-board' && (
        <div className="space-y-4">
          <div className="m360-card p-4 flex flex-wrap items-center gap-2">
            <input
              value={cardText}
              onChange={(e) => setCardText(e.target.value)}
              placeholder="Add vision quote, milestone card, or affirmation..."
              className="flex-1 min-w-[220px] px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
            />
            <button
              type="button"
              onClick={() => {
                if (!cardText.trim()) return;
                saveCards([...cards, { id: crypto.randomUUID(), text: cardText.trim(), category: 'Vision' }]);
                setCardText('');
              }}
              className="px-4 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
            >
              Add Card
            </button>
            <button
              type="button"
              onClick={undoCard}
              disabled={history.length === 0}
              className="px-3 py-2 rounded border border-[var(--m360-border)] text-xs inline-flex items-center gap-1 disabled:opacity-40"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Undo
            </button>
            <button
              type="button"
              onClick={() =>
                exportToPDF(
                  'm360-vision-board',
                  'M360 Vision Board',
                  'Personal Life Vision & Milestones',
                  cards.map((c, i) => `${i + 1}. ${c.text}`),
                )
              }
              className="px-3 py-2 rounded border border-[var(--m360-border)] text-xs"
            >
              Export PDF
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((c) => (
              <div key={c.id} className="m360-card p-5 flex flex-col justify-between min-h-[140px]">
                <div className="flex items-start justify-between">
                  <Sparkles className="w-4 h-4 text-[var(--m360-text-muted)]" />
                  <button
                    type="button"
                    onClick={() => saveCards(cards.filter((x) => x.id !== c.id))}
                    className="text-[var(--m360-text-muted)] hover:text-[var(--m360-error)]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="font-headline text-base font-medium mt-3">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'horizons' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {['mission', '10y', '5y', '3y', '1y', 'annual', 'quarterly', 'monthly'].map((h) => {
            const list = goalsTable.data.filter((g) => g.horizon === h);
            return (
              <div key={h} className="m360-card p-4 space-y-2">
                <div className="font-mono text-xs uppercase font-semibold">{h} Horizon</div>
                <div className="font-display text-2xl font-bold tabular-nums">{list.length}</div>
                <div className="space-y-1 text-xs text-[var(--m360-text-muted)]">
                  {list.slice(0, 3).map((g) => (
                    <div key={g.id} className="truncate">• {g.title}</div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
