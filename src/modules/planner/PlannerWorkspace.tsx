import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Flame, Layers, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { useTasks, type M360Task } from '@/hooks/use-tasks';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { useAppStore } from '@/stores/app-store';
import { ADAPTIVE_DAY_MODES, calculateRealisticCapacity } from '@/engines/day-modes';
import { M360_MODULES } from '@/lib/module-registry';

interface CalendarEventRecord {
  id: string;
  title: string;
  module: string;
  event_type: string;
  start_at: string;
  end_at: string;
  is_protected: boolean;
}

export function PlannerWorkspace() {
  const { tasks, isLoading, createRecord, updateRecord, deleteRecord, toggleDone } = useTasks();
  const eventsTable = useSupabaseTable<CalendarEventRecord>('calendar_events', {
    orderBy: 'start_at',
    ascending: true,
    offlineCapable: true,
  });

  const { activeDayModeSlug, setActiveDayModeSlug } = useAppStore();
  const [tab, setTab] = useState<'tasks' | 'kanban' | 'day-modes' | 'calendar' | 'focus'>('tasks');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [newTitle, setNewTitle] = useState('');
  const [newModule, setNewModule] = useState('planner');
  const [newPriority, setNewPriority] = useState<M360Task['priority']>('medium');
  const [newMinutes, setNewMinutes] = useState(30);

  // Calendar event form
  const [eventTitle, setEventTitle] = useState('');
  const [eventType, setEventType] = useState('protected');
  const [eventStart, setEventStart] = useState(() => new Date().toISOString().slice(0, 16));
  const [eventEnd, setEventEnd] = useState(() => new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16));

  const activeMode =
    ADAPTIVE_DAY_MODES.find((m) => m.slug === activeDayModeSlug) ?? ADAPTIVE_DAY_MODES[0];

  const filteredTasks = useMemo(() => {
    if (moduleFilter === 'all') return tasks;
    return tasks.filter((t) => t.module === moduleFilter);
  }, [tasks, moduleFilter]);

  const openMinutes = filteredTasks
    .filter((t) => t.status !== 'done' && t.status !== 'cancelled')
    .reduce((acc, t) => acc + (t.estimated_minutes || 0), 0);

  const capacity = calculateRealisticCapacity(activeMode, openMinutes);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await createRecord({
      title: newTitle.trim(),
      module: newModule,
      priority: newPriority,
      status: 'todo',
      estimated_minutes: newMinutes,
    });
    setNewTitle('');
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    await eventsTable.createRecord({
      title: eventTitle.trim(),
      module: 'planner',
      event_type: eventType,
      start_at: new Date(eventStart).toISOString(),
      end_at: new Date(eventEnd).toISOString(),
      is_protected: eventType === 'protected' || eventType === 'family' || eventType === 'recreation',
    });
    setEventTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-xl font-semibold">Daily Planner & Adaptive Day Modes</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Single source of truth across all 19 modules · Realistic capacity (no rigid 8h ceiling) · Protected sleep & personal time
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'tasks', label: 'Universal Inbox' },
            { id: 'kanban', label: 'Kanban' },
            { id: 'day-modes', label: '15 Day Modes' },
            { id: 'calendar', label: 'Calendar & Protected Time' },
            { id: 'focus', label: 'Focus & Capacity' },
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

      {/* Capacity Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--m360-text-muted)]">Active Day Mode</div>
          <div className="font-headline text-base font-semibold mt-1">{activeMode.name}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--m360-text-muted)]">Protected Time</div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">{capacity.protectedHours}h</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--m360-text-muted)]">Available Focus</div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">{capacity.availableFocusHours}h</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--m360-text-muted)]">Workload Utilization</div>
          <div className={`font-display text-xl font-bold tabular-nums mt-1 ${capacity.isOvercommitted ? 'text-[var(--m360-error)]' : ''}`}>
            {capacity.utilizationPercent}%
          </div>
        </div>
      </div>

      {capacity.isOvercommitted && (
        <div className="m360-card p-3 border-[var(--m360-warning)] flex items-center gap-2 text-xs text-[var(--m360-warning)]">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            Schedule conflict warning: Open task estimates ({openMinutes}m) exceed today&apos;s realistic focus capacity ({capacity.availableFocusMinutes}m). Defer lower-priority tasks to backlog rather than cutting protected sleep.
          </span>
        </div>
      )}

      {tab === 'tasks' && (
        <div className="space-y-4">
          <form onSubmit={handleAddTask} className="m360-card p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-5">
              <label className="block text-xs text-[var(--m360-text-muted)] mb-1">Task Title</label>
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Add task to universal planner..."
                className="w-full px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs text-[var(--m360-text-muted)] mb-1">Module</label>
              <select
                value={newModule}
                onChange={(e) => setNewModule(e.target.value)}
                className="w-full px-2.5 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              >
                {M360_MODULES.map((m) => (
                  <option key={m.id} value={m.id}>{m.shortName}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[var(--m360-text-muted)] mb-1">Priority</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as M360Task['priority'])}
                className="w-full px-2.5 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex gap-2">
              <input
                type="number"
                min={5}
                max={480}
                value={newMinutes}
                onChange={(e) => setNewMinutes(Number(e.target.value) || 30)}
                className="w-20 px-2 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] tabular-nums"
              />
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </form>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--m360-text-muted)]">Filter by module:</span>
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="px-2.5 py-1 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface)]"
            >
              <option value="all">All Modules ({tasks.length})</option>
              {M360_MODULES.map((m) => (
                <option key={m.id} value={m.id}>{m.shortName}</option>
              ))}
            </select>
          </div>

          <div className="m360-card divide-y divide-[var(--m360-border-subtle)]">
            {isLoading ? (
              <div className="p-6 text-center text-xs text-[var(--m360-text-muted)]">Loading tasks...</div>
            ) : filteredTasks.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--m360-text-muted)]">
                No tasks in this view yet. Add one above or via Quick Capture.
              </div>
            ) : (
              filteredTasks.map((t) => (
                <div key={t.id} className="p-3.5 flex items-center justify-between gap-3">
                  <label className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={t.status === 'done'}
                      onChange={() => toggleDone(t)}
                    />
                    <div className="min-w-0">
                      <div className={`text-sm font-medium truncate ${t.status === 'done' ? 'line-through text-[var(--m360-text-muted)]' : ''}`}>
                        {t.title}
                      </div>
                      <div className="text-[11px] font-mono text-[var(--m360-text-muted)] flex items-center gap-2">
                        <span>{t.module}</span>
                        <span>·</span>
                        <span>{t.priority}</span>
                        <span>·</span>
                        <span>{t.estimated_minutes}m</span>
                      </div>
                    </div>
                  </label>

                  <div className="flex items-center gap-2">
                    <select
                      value={t.status}
                      onChange={(e) => updateRecord({ id: t.id, baseVersion: t.version, updates: { status: e.target.value as M360Task['status'] } })}
                      className="px-2 py-1 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
                    >
                      <option value="inbox">Inbox</option>
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Done</option>
                      <option value="backlog">Backlog</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteRecord(t.id)}
                      className="p-1.5 text-[var(--m360-text-muted)] hover:text-[var(--m360-error)]"
                      aria-label="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {(['inbox', 'todo', 'in_progress', 'done'] as const).map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col);
            return (
              <div key={col} className="m360-card p-3 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]">
                  <span>{col.replace('_', ' ')}</span>
                  <span className="font-mono">{colTasks.length}</span>
                </div>
                <div className="space-y-2">
                  {colTasks.map((t) => (
                    <div key={t.id} className="p-3 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] space-y-1.5">
                      <div className="text-xs font-medium">{t.title}</div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-[var(--m360-text-muted)]">
                        <span>{t.module}</span>
                        <span>{t.estimated_minutes}m</span>
                      </div>
                    </div>
                  ))}
                  {colTasks.length === 0 && (
                    <div className="text-[11px] text-[var(--m360-text-muted)] py-4 text-center">Empty</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'day-modes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ADAPTIVE_DAY_MODES.map((m) => {
            const cap = calculateRealisticCapacity(m, openMinutes);
            const isActive = m.slug === activeDayModeSlug;
            return (
              <div key={m.slug} className={`m360-card p-4 space-y-3 ${isActive ? 'border-[var(--m360-primary)]' : ''}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-headline text-sm font-semibold">{m.name}</h3>
                  {isActive && (
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)]">
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--m360-text-muted)]">{m.description}</p>
                <div className="grid grid-cols-3 gap-2 text-[11px] font-mono pt-2 border-t border-[var(--m360-border-subtle)] tabular-nums">
                  <div>College: {m.collegeHours}h</div>
                  <div>Tuition: {m.tuitionHours}h</div>
                  <div>Focus: {cap.availableFocusHours}h</div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveDayModeSlug(m.slug)}
                  className="w-full py-1.5 rounded text-xs font-medium border border-[var(--m360-border)] hover:bg-[var(--m360-surface-secondary)]"
                >
                  {isActive ? 'Selected Mode' : 'Activate Mode'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'calendar' && (
        <div className="space-y-4">
          <form onSubmit={handleAddEvent} className="m360-card p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs text-[var(--m360-text-muted)] mb-1">Event / Block Title</label>
              <input
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="e.g., Sleep, RM Tuition Batch, ZENTRO Sprint"
                className="w-full px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--m360-text-muted)] mb-1">Type</label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-2.5 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              >
                <option value="protected">Protected Time</option>
                <option value="college">College</option>
                <option value="tuition">RM Tuition</option>
                <option value="zentro">ZENTRO</option>
                <option value="family">Family</option>
                <option value="recreation">Recreation</option>
                <option value="exam">Exam</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--m360-text-muted)] mb-1">Start</label>
              <input
                type="datetime-local"
                value={eventStart}
                onChange={(e) => setEventStart(e.target.value)}
                className="w-full px-2 py-2 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="datetime-local"
                value={eventEnd}
                onChange={(e) => setEventEnd(e.target.value)}
                className="w-full px-2 py-2 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium shrink-0"
              >
                Block
              </button>
            </div>
          </form>

          <div className="m360-card divide-y divide-[var(--m360-border-subtle)]">
            {eventsTable.data.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--m360-text-muted)]">
                No calendar blocks scheduled yet.
              </div>
            ) : (
              eventsTable.data.map((ev) => (
                <div key={ev.id} className="p-3.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-[var(--m360-text-muted)]" />
                    <div>
                      <div className="font-medium">{ev.title}</div>
                      <div className="font-mono text-[11px] text-[var(--m360-text-muted)]">
                        {new Date(ev.start_at).toLocaleString()} → {new Date(ev.end_at).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-[var(--m360-border)] uppercase">
                      {ev.event_type}
                    </span>
                    <button
                      type="button"
                      onClick={() => eventsTable.deleteRecord(ev.id)}
                      className="p-1 text-[var(--m360-text-muted)] hover:text-[var(--m360-error)]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'focus' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="m360-card p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--m360-text-muted)]">
              <Clock className="w-4 h-4" /> Protected Essentials
            </div>
            <p className="text-xs text-[var(--m360-text-muted)]">
              Sleep ({activeMode.sleepHours}h), meals & breaks ({activeMode.mealsAndBreaksHours}h), and personal/family time ({activeMode.protectedPersonalHours}h) are subtracted before calculating work capacity.
            </p>
          </div>
          <div className="m360-card p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--m360-text-muted)]">
              <Layers className="w-4 h-4" /> Recommended Focus Today
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeMode.recommendedFocus.map((f) => (
                <span key={f} className="px-2 py-1 rounded text-xs border border-[var(--m360-border)]">
                  {f}
                </span>
              ))}
            </div>
          </div>
          <div className="m360-card p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--m360-text-muted)]">
              <Flame className="w-4 h-4" /> Completion Summary
            </div>
            <div className="font-display text-2xl font-bold tabular-nums flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[var(--m360-success)]" />
              {tasks.filter((t) => t.status === 'done').length} / {tasks.length} Tasks
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
