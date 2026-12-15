import { useState } from 'react';
import { Check, Flame, PauseCircle, Plus, Trash2 } from 'lucide-react';
import { useSupabaseTable } from '@/hooks/use-supabase-table';

interface HabitRecord {
  id: string;
  title: string;
  category: string;
  habit_type: 'build' | 'reduce';
  frequency: string;
  target_value: number;
  unit: string;
  minimum_effort_alt?: string;
  current_streak: number;
  best_streak: number;
}

interface HabitLogRecord {
  id: string;
  habit_id: string;
  log_date: string;
  status: 'completed' | 'partial' | 'rest' | 'missed';
}

export function HabitsWorkspace() {
  const habitsTable = useSupabaseTable<HabitRecord>('habits', { offlineCapable: true });
  const logsTable = useSupabaseTable<HabitLogRecord>('habit_logs', { offlineCapable: true });

  const [title, setTitle] = useState('');
  const [habitType, setHabitType] = useState<'build' | 'reduce'>('build');
  const [minAlt, setMinAlt] = useState('');

  const today = new Date().toISOString().slice(0, 10);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await habitsTable.createRecord({
      title: title.trim(),
      habit_type: habitType,
      category: 'productivity',
      frequency: 'daily',
      target_value: 1,
      unit: 'check',
      minimum_effort_alt: minAlt.trim() || undefined,
    });
    setTitle('');
    setMinAlt('');
  };

  const logToday = async (habit: HabitRecord, status: HabitLogRecord['status']) => {
    const existing = logsTable.data.find((l) => l.habit_id === habit.id && l.log_date === today);
    if (existing) {
      await logsTable.updateRecord({ id: existing.id, updates: { status } });
    } else {
      await logsTable.createRecord({ habit_id: habit.id, log_date: today, status });
      if (status === 'completed' || status === 'partial') {
        const nextStreak = habit.current_streak + 1;
        await habitsTable.updateRecord({
          id: habit.id,
          updates: {
            current_streak: nextStreak,
            best_streak: Math.max(habit.best_streak, nextStreak),
          },
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-headline text-xl font-semibold">Habits & Routine Tracker</h2>
        <p className="text-xs text-[var(--m360-text-muted)]">
          Positive habits, unwanted habit reduction, partial completion, rest days & minimum-effort fallbacks
        </p>
      </div>

      <form onSubmit={handleCreate} className="m360-card p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-5">
          <label className="block text-xs text-[var(--m360-text-muted)] mb-1">Habit Name</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., 2 DSA Problems Daily, Zero Doomscrolling..."
            className="w-full px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-[var(--m360-text-muted)] mb-1">Type</label>
          <select
            value={habitType}
            onChange={(e) => setHabitType(e.target.value as 'build' | 'reduce')}
            className="w-full px-2.5 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          >
            <option value="build">Build (+)</option>
            <option value="reduce">Reduce (-)</option>
          </select>
        </div>
        <div className="sm:col-span-3">
          <label className="block text-xs text-[var(--m360-text-muted)] mb-1">Minimum-Effort Fallback</label>
          <input
            value={minAlt}
            onChange={(e) => setMinAlt(e.target.value)}
            placeholder="e.g., 1 easy problem on exam days"
            className="w-full px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium inline-flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Habit
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {habitsTable.data.map((h) => {
          const todayLog = logsTable.data.find((l) => l.habit_id === h.id && l.log_date === today);
          return (
            <div key={h.id} className="m360-card p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase text-[var(--m360-text-muted)]">
                    {h.habit_type === 'build' ? 'Positive Habit' : 'Habit Reduction'} · {h.frequency}
                  </span>
                  <h3 className="font-headline text-base font-semibold">{h.title}</h3>
                  {h.minimum_effort_alt && (
                    <p className="text-[11px] text-[var(--m360-text-muted)]">Min fallback: {h.minimum_effort_alt}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-xs px-2 py-0.5 rounded border border-[var(--m360-border)] tabular-nums">
                    <Flame className="w-3.5 h-3.5 text-[var(--m360-warning)]" /> {h.current_streak}d
                  </span>
                  <button
                    type="button"
                    onClick={() => habitsTable.deleteRecord(h.id)}
                    className="p-1 text-[var(--m360-text-muted)] hover:text-[var(--m360-error)]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--m360-border-subtle)]">
                {(['completed', 'partial', 'rest'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => logToday(h, st)}
                    className={`px-3 py-1.5 rounded text-xs font-medium border capitalize inline-flex items-center gap-1 ${
                      todayLog?.status === st
                        ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                        : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
                    }`}
                  >
                    {st === 'completed' ? <Check className="w-3 h-3" /> : st === 'rest' ? <PauseCircle className="w-3 h-3" /> : null}
                    {st}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
