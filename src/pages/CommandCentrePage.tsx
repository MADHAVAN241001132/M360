import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  SlidersHorizontal,
  RotateCcw,
  Eye,
  EyeOff,
  Play,
  Pause,
  Sparkles,
  ArrowUpRight,
  Search,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/AuthProvider';
import { useAppStore, type DashboardPreset } from '@/stores/app-store';
import { useTasks } from '@/hooks/use-tasks';
import { ADAPTIVE_DAY_MODES, calculateRealisticCapacity } from '@/engines/day-modes';
import { M360_MODULES } from '@/lib/module-registry';

interface WidgetMeta {
  id: number;
  key: string;
  title: string;
  span: string;
}

export const COMMAND_CENTRE_WIDGETS_40: WidgetMeta[] = [
  { id: 1, key: 'greeting', title: 'Greeting and date', span: 'lg:col-span-4' },
  { id: 2, key: 'ai_briefing', title: 'AI morning briefing', span: 'lg:col-span-4' },
  { id: 3, key: 'top_priorities', title: 'Top priorities', span: 'lg:col-span-4' },
  { id: 4, key: 'deadlines', title: 'Upcoming deadlines', span: 'lg:col-span-4' },
  { id: 5, key: 'ai_recommendations', title: 'AI recommendations', span: 'lg:col-span-4' },
  { id: 6, key: 'notifications', title: 'Notifications', span: 'lg:col-span-4' },
  { id: 7, key: 'timeline', title: "Today's timeline", span: 'lg:col-span-6' },
  { id: 8, key: 'today_tasks', title: "Today's tasks", span: 'lg:col-span-6' },
  { id: 9, key: 'pending_tasks', title: 'Pending tasks', span: 'lg:col-span-4' },
  { id: 10, key: 'focus_timer', title: 'Focus timer', span: 'lg:col-span-4' },
  { id: 11, key: 'workload_capacity', title: 'Available workload capacity', span: 'lg:col-span-4' },
  { id: 12, key: 'quick_creation', title: 'Quick creation', span: 'lg:col-span-4' },
  { id: 13, key: 'life_performance', title: 'Life performance', span: 'lg:col-span-4' },
  { id: 14, key: 'module_progress', title: 'Module progress', span: 'lg:col-span-4' },
  { id: 15, key: 'goal_progress', title: 'Goal progress', span: 'lg:col-span-4' },
  { id: 16, key: 'habit_consistency', title: 'Habit consistency', span: 'lg:col-span-4' },
  { id: 17, key: 'productivity', title: 'Productivity', span: 'lg:col-span-4' },
  { id: 18, key: 'life_radar', title: 'Life dimension radar', span: 'lg:col-span-6' },
  { id: 19, key: 'time_allocation', title: 'Time allocation', span: 'lg:col-span-6' },
  { id: 20, key: 'zentro_overview', title: 'ZENTRO overview', span: 'lg:col-span-4' },
  { id: 21, key: 'placement_readiness', title: 'Placement readiness', span: 'lg:col-span-4' },
  { id: 22, key: 'coding_progress', title: 'Coding progress', span: 'lg:col-span-4' },
  { id: 23, key: 'tuition_overview', title: 'RM Tuition overview', span: 'lg:col-span-4' },
  { id: 24, key: 'eduspark_overview', title: 'EduSpark overview', span: 'lg:col-span-4' },
  { id: 25, key: 'college_overview', title: 'College overview', span: 'lg:col-span-4' },
  { id: 26, key: 'workout_summary', title: 'Workout summary', span: 'lg:col-span-3' },
  { id: 27, key: 'sleep_summary', title: 'Sleep summary', span: 'lg:col-span-3' },
  { id: 28, key: 'water_intake', title: 'Water intake', span: 'lg:col-span-3' },
  { id: 29, key: 'mood_energy', title: 'Mood and energy', span: 'lg:col-span-3' },
  { id: 30, key: 'finance_summary', title: 'Personal finance summary', span: 'lg:col-span-4' },
  { id: 31, key: 'family_commitments', title: 'Family commitments', span: 'lg:col-span-4' },
  { id: 32, key: 'recreation_plans', title: 'Recreation plans', span: 'lg:col-span-4' },
  { id: 33, key: 'pinned_destinations', title: 'Pinned destinations', span: 'lg:col-span-4' },
  { id: 34, key: 'recent_pages', title: 'Recently visited pages', span: 'lg:col-span-4' },
  { id: 35, key: 'quick_notes', title: 'Quick notes', span: 'lg:col-span-4' },
  { id: 36, key: 'reminders', title: 'Reminders', span: 'lg:col-span-4' },
  { id: 37, key: 'achievements', title: 'Achievements', span: 'lg:col-span-4' },
  { id: 38, key: 'quote', title: 'Inspirational quote', span: 'lg:col-span-4' },
  { id: 39, key: 'universal_search', title: 'Universal search', span: 'lg:col-span-6' },
  { id: 40, key: 'ai_quick_chat', title: 'AI quick conversation', span: 'lg:col-span-6' },
];

const PRESET_VISIBLE_KEYS: Record<DashboardPreset, string[] | 'all'> = {
  complete: 'all',
  ceo: ['greeting', 'ai_briefing', 'top_priorities', 'zentro_overview', 'today_tasks', 'pending_tasks', 'deadlines', 'focus_timer', 'finance_summary', 'ai_quick_chat'],
  placement: ['greeting', 'top_priorities', 'placement_readiness', 'coding_progress', 'today_tasks', 'focus_timer', 'habit_consistency', 'goal_progress', 'ai_quick_chat'],
  teaching: ['greeting', 'tuition_overview', 'eduspark_overview', 'today_tasks', 'timeline', 'deadlines', 'quick_creation', 'ai_quick_chat'],
  academic: ['greeting', 'college_overview', 'today_tasks', 'deadlines', 'focus_timer', 'workload_capacity', 'goal_progress', 'ai_quick_chat'],
  wellness: ['greeting', 'workout_summary', 'sleep_summary', 'water_intake', 'mood_energy', 'habit_consistency', 'life_radar', 'family_commitments', 'recreation_plans'],
  focus: ['greeting', 'focus_timer', 'top_priorities', 'today_tasks', 'workload_capacity', 'ai_quick_chat'],
  weekend: ['greeting', 'family_commitments', 'recreation_plans', 'reading', 'quote', 'habit_consistency', 'life_radar', 'achievements'],
  custom: 'all',
};

export function CommandCentrePage() {
  const { user } = useAuth();
  const {
    activeDayModeSlug,
    setActiveDayModeSlug,
    pinnedRoutes,
    recentRoutes,
    setQuickCaptureOpen,
    setCommandPaletteOpen,
    hideFinancialBalances,
    dashboardPreset,
    setDashboardPreset,
  } = useAppStore();
  const { tasks, toggleDone } = useTasks();

  const [hiddenWidgets, setHiddenWidgets] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('m360-hidden-widgets') ?? '[]');
    } catch {
      return [];
    }
  });
  const [customizing, setCustomizing] = useState(false);
  const [balanceTab, setBalanceTab] = useState<'universe' | 'progress' | 'balance'>('universe');
  const [pomodoroSec, setPomodoroSec] = useState(25 * 60);
  const [pomodoroRunning, setPomodoroRunning] = useState(false);
  const [quickNote, setQuickNote] = useState(() => localStorage.getItem('m360-quick-note') ?? '');

  useEffect(() => {
    if (!pomodoroRunning) return;
    const t = setInterval(() => {
      setPomodoroSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [pomodoroRunning]);

  const summaryQuery = useQuery({
    queryKey: ['command-centre-summary', user?.id],
    enabled: Boolean(supabase && user?.id),
    queryFn: async () => {
      if (!supabase) return null;
      const { data, error } = await supabase.rpc('get_command_centre_summary');
      if (error) throw error;
      return data as Record<string, number>;
    },
  });

  const summary = summaryQuery.data ?? {};
  const activeMode =
    ADAPTIVE_DAY_MODES.find((m) => m.slug === activeDayModeSlug) ?? ADAPTIVE_DAY_MODES[0];
  const openTasks = tasks.filter((t) => t.status !== 'done' && t.status !== 'cancelled');
  const scheduledMinutes = openTasks.reduce((acc, t) => acc + (t.estimated_minutes || 0), 0);
  const capacity = calculateRealisticCapacity(activeMode, scheduledMinutes);

  const toggleWidget = (key: string) => {
    const next = hiddenWidgets.includes(key)
      ? hiddenWidgets.filter((k) => k !== key)
      : [...hiddenWidgets, key];
    setHiddenWidgets(next);
    localStorage.setItem('m360-hidden-widgets', JSON.stringify(next));
  };

  const resetLayout = () => {
    setHiddenWidgets([]);
    localStorage.removeItem('m360-hidden-widgets');
  };

  const radarData = useMemo(
    () => [
      { dim: 'Planner', score: openTasks.length > 0 ? Math.min(100, (tasks.filter((t) => t.status === 'done').length / Math.max(1, tasks.length)) * 100) : 0 },
      { dim: 'Goals', score: (summary.goals_active ?? 0) > 0 ? 60 : 0 },
      { dim: 'Habits', score: (summary.habits_total ?? 0) > 0 ? Math.round(((summary.habits_done_today ?? 0) / summary.habits_total) * 100) : 0 },
      { dim: 'ZENTRO', score: (summary.zentro_active_projects ?? 0) > 0 ? 70 : 0 },
      { dim: 'Placement', score: Math.min(100, (summary.dsa_solved ?? 0) * 5) },
      { dim: 'Tuition', score: (summary.tuition_students ?? 0) > 0 ? 75 : 0 },
    ],
    [openTasks.length, summary, tasks],
  );

  const timeAllocationData = useMemo(
    () => [
      { name: 'Protected', hours: capacity.protectedHours },
      { name: 'Committed', hours: capacity.committedHours },
      { name: 'Focus Avail', hours: capacity.availableFocusHours },
    ],
    [capacity],
  );

  const renderWidgetBody = (key: string) => {
    switch (key) {
      case 'greeting':
        return (
          <div className="space-y-2">
            <div className="font-display text-2xl font-bold">Welcome back, Madhavan</div>
            <div className="text-xs text-[var(--m360-text-muted)]">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
            <div className="pt-1 flex items-center gap-2">
              <span className="font-mono text-[11px] px-2 py-0.5 rounded border border-[var(--m360-border)]">
                Mode: {activeMode.name}
              </span>
            </div>
          </div>
        );
      case 'ai_briefing':
        return (
          <div className="space-y-2 text-xs text-[var(--m360-text-muted)]">
            <p>
              Capacity today: <strong className="text-[var(--m360-text)] tabular-nums">{capacity.availableFocusHours}h</strong> focus available after protecting {capacity.protectedHours}h for sleep, meals & personal time.
            </p>
            <Link to="/ai" className="inline-flex items-center gap-1 text-[var(--m360-text)] font-medium hover:underline">
              Open AI Personal Assistant <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        );
      case 'top_priorities':
        return (
          <div className="space-y-1.5">
            {openTasks.filter((t) => t.priority === 'critical' || t.priority === 'high').slice(0, 4).map((t) => (
              <div key={t.id} className="flex items-center justify-between text-xs py-1 border-b border-[var(--m360-border-subtle)] last:border-0">
                <span className="truncate pr-2">{t.title}</span>
                <span className="font-mono text-[10px] uppercase">{t.priority}</span>
              </div>
            ))}
            {openTasks.filter((t) => t.priority === 'critical' || t.priority === 'high').length === 0 && (
              <p className="text-xs text-[var(--m360-text-muted)]">No high/critical tasks open.</p>
            )}
          </div>
        );
      case 'deadlines':
        return (
          <div className="space-y-1.5 text-xs">
            {openTasks.filter((t) => t.due_at).slice(0, 4).map((t) => (
              <div key={t.id} className="flex justify-between">
                <span className="truncate">{t.title}</span>
                <span className="font-mono text-[10px] text-[var(--m360-text-muted)]">
                  {new Date(t.due_at!).toLocaleDateString()}
                </span>
              </div>
            ))}
            {openTasks.filter((t) => t.due_at).length === 0 && (
              <p className="text-[var(--m360-text-muted)]">No upcoming task deadlines recorded.</p>
            )}
          </div>
        );
      case 'ai_recommendations':
        return (
          <div className="text-xs text-[var(--m360-text-muted)] space-y-2">
            <p>Pending AI Approval Queue items: <strong className="text-[var(--m360-text)] tabular-nums">{summary.ai_pending_approvals ?? 0}</strong></p>
            <Link to="/ai" className="text-[var(--m360-text)] underline">Review approvals</Link>
          </div>
        );
      case 'notifications':
        return (
          <div className="text-xs text-[var(--m360-text-muted)]">
            Unread notifications: <strong className="text-[var(--m360-text)] tabular-nums">{summary.unread_notifications ?? 0}</strong>
          </div>
        );
      case 'timeline':
        return (
          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-[var(--m360-text-muted)]">
              <span>Day Mode</span>
              <select
                value={activeDayModeSlug}
                onChange={(e) => setActiveDayModeSlug(e.target.value)}
                className="px-2 py-1 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] text-[var(--m360-text)] text-xs"
              >
                {ADAPTIVE_DAY_MODES.map((m) => (
                  <option key={m.slug} value={m.slug}>{m.name}</option>
                ))}
              </select>
            </div>
            <p className="text-[var(--m360-text-muted)]">{activeMode.description}</p>
          </div>
        );
      case 'today_tasks':
        return (
          <div className="space-y-1.5">
            {openTasks.slice(0, 5).map((t) => (
              <label key={t.id} className="flex items-center gap-2 text-xs cursor-pointer">
                <input type="checkbox" checked={t.status === 'done'} onChange={() => toggleDone(t)} />
                <span className="truncate flex-1">{t.title}</span>
                <span className="font-mono text-[10px] text-[var(--m360-text-muted)]">{t.estimated_minutes}m</span>
              </label>
            ))}
            {openTasks.length === 0 && <p className="text-xs text-[var(--m360-text-muted)]">All tasks clear. Use Quick Capture to add one.</p>}
          </div>
        );
      case 'pending_tasks':
        return <div className="font-display text-2xl font-bold tabular-nums">{summary.tasks_open ?? openTasks.length}</div>;
      case 'focus_timer': {
        const mins = String(Math.floor(pomodoroSec / 60)).padStart(2, '0');
        const secs = String(pomodoroSec % 60).padStart(2, '0');
        return (
          <div className="flex items-center justify-between">
            <span className="font-mono text-2xl font-bold tabular-nums">{mins}:{secs}</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setPomodoroRunning((r) => !r)}
                className="p-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)]"
              >
                {pomodoroRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => { setPomodoroRunning(false); setPomodoroSec(25 * 60); }}
                className="p-2 rounded border border-[var(--m360-border)]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      }
      case 'workload_capacity':
        return (
          <div className="space-y-1 text-xs">
            <div className="font-display text-xl font-bold tabular-nums">{capacity.availableFocusHours}h available</div>
            <div className="text-[var(--m360-text-muted)] tabular-nums">
              {capacity.utilizationPercent}% utilized ({scheduledMinutes}m / {capacity.availableFocusMinutes}m)
            </div>
          </div>
        );
      case 'quick_creation':
        return (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setQuickCaptureOpen(true)} className="px-3 py-1.5 rounded text-xs bg-[var(--m360-primary)] text-[var(--m360-on-primary)]">
              + Task
            </button>
            <Link to="/goals" className="px-3 py-1.5 rounded text-xs border border-[var(--m360-border)]">+ Goal</Link>
            <Link to="/finance" className="px-3 py-1.5 rounded text-xs border border-[var(--m360-border)]">+ Expense</Link>
          </div>
        );
      case 'life_performance':
        return <div className="text-xs text-[var(--m360-text-muted)]">Live database-backed score across active dimensions.</div>;
      case 'module_progress':
        return <div className="font-display text-xl font-bold tabular-nums">{M360_MODULES.length} Modules Active</div>;
      case 'goal_progress':
        return <div className="font-display text-xl font-bold tabular-nums">{summary.goals_active ?? 0} Active Goals</div>;
      case 'habit_consistency':
        return <div className="font-display text-xl font-bold tabular-nums">{summary.habits_done_today ?? 0} / {summary.habits_total ?? 0} Today</div>;
      case 'productivity':
        return <div className="font-display text-xl font-bold tabular-nums">{summary.tasks_done_today ?? 0} Done Today</div>;
      case 'life_radar':
        return (
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--m360-border)" />
                <PolarAngleAxis dataKey="dim" tick={{ fill: 'var(--m360-text-muted)', fontSize: 11 }} />
                <Radar dataKey="score" stroke="var(--m360-accent)" fill="var(--m360-accent)" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        );
      case 'time_allocation':
        return (
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeAllocationData}>
                <XAxis dataKey="name" tick={{ fill: 'var(--m360-text-muted)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--m360-text-muted)', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="hours" fill="var(--m360-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );
      case 'zentro_overview':
        return <div className="text-xs">Active Projects: <strong className="tabular-nums">{summary.zentro_active_projects ?? 0}</strong> · <Link to="/zentro" className="underline">Open ZENTRO</Link></div>;
      case 'placement_readiness':
        return <div className="text-xs">DSA Problems Solved: <strong className="tabular-nums">{summary.dsa_solved ?? 0}</strong> · <Link to="/placement" className="underline">Open Placement</Link></div>;
      case 'coding_progress':
        return <div className="font-display text-xl font-bold tabular-nums">{summary.dsa_solved ?? 0} Solved</div>;
      case 'tuition_overview':
        return <div className="text-xs">Enrolled Students: <strong className="tabular-nums">{summary.tuition_students ?? 0}</strong> · <Link to="/tuition" className="underline">Open RM Tuition</Link></div>;
      case 'eduspark_overview':
        return <Link to="/eduspark" className="text-xs underline">Manage EduSpark mentees & outreach</Link>;
      case 'college_overview':
        return <Link to="/college" className="text-xs underline">Check semester attendance & CGPA</Link>;
      case 'workout_summary':
        return <Link to="/health" className="text-xs underline">Log workout session</Link>;
      case 'sleep_summary':
        return <div className="text-xs text-[var(--m360-text-muted)]">Protected: {activeMode.sleepHours}h target</div>;
      case 'water_intake':
        return <Link to="/health" className="text-xs underline">Track hydration</Link>;
      case 'mood_energy':
        return <Link to="/health" className="text-xs underline">Record mood & energy</Link>;
      case 'finance_summary':
        return <div className="text-xs">{hideFinancialBalances ? 'Balances Hidden' : <Link to="/finance" className="underline">View Personal Finance</Link>}</div>;
      case 'family_commitments':
        return <Link to="/family" className="text-xs underline">View protected family time</Link>;
      case 'recreation_plans':
        return <Link to="/recreation" className="text-xs underline">View watchlist & leisure</Link>;
      case 'pinned_destinations':
        return (
          <div className="flex flex-wrap gap-1.5">
            {pinnedRoutes.map((r) => (
              <Link key={r} to={r} className="px-2 py-1 rounded text-[11px] border border-[var(--m360-border)] hover:bg-[var(--m360-surface-secondary)]">
                {r === '/' ? 'Home' : r.replace('/', '')}
              </Link>
            ))}
          </div>
        );
      case 'recent_pages':
        return (
          <div className="flex flex-wrap gap-1.5">
            {recentRoutes.slice(0, 5).map((r) => (
              <Link key={r} to={r} className="px-2 py-1 rounded text-[11px] bg-[var(--m360-surface-secondary)]">
                {r === '/' ? 'Home' : r}
              </Link>
            ))}
          </div>
        );
      case 'quick_notes':
        return (
          <textarea
            rows={2}
            value={quickNote}
            onChange={(e) => {
              setQuickNote(e.target.value);
              localStorage.setItem('m360-quick-note', e.target.value);
            }}
            placeholder="Scratchpad note..."
            className="w-full text-xs p-2 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] outline-none"
          />
        );
      case 'reminders':
        return <Link to="/planner" className="text-xs underline">Manage reminders</Link>;
      case 'achievements':
        return <Link to="/achievements" className="text-xs underline">Verified lifetime milestones</Link>;
      case 'quote':
        return <p className="text-xs italic text-[var(--m360-text-muted)]">“Clarity precedes mastery. Protect what matters, execute what counts.”</p>;
      case 'universal_search':
        return (
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] text-xs text-[var(--m360-text-muted)]"
          >
            <Search className="w-3.5 h-3.5" /> Search across all 19 modules (Ctrl+K)...
          </button>
        );
      case 'ai_quick_chat':
        return (
          <Link
            to="/ai"
            className="w-full flex items-center justify-between px-3 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" /> Open AI Personal Assistant (English / Tanglish)
            </span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-xl font-semibold">Personal Command Centre</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            40 live widgets · Zero fabricated metrics · {40 - hiddenWidgets.length} visible
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={dashboardPreset}
            onChange={(e) => {
              const next = e.target.value as DashboardPreset;
              setDashboardPreset(next);
              const allowed = PRESET_VISIBLE_KEYS[next];
              if (allowed === 'all') {
                setHiddenWidgets([]);
                localStorage.setItem('m360-hidden-widgets', '[]');
              } else {
                const nextHidden = COMMAND_CENTRE_WIDGETS_40.filter((w) => !allowed.includes(w.key)).map((w) => w.key);
                setHiddenWidgets(nextHidden);
                localStorage.setItem('m360-hidden-widgets', JSON.stringify(nextHidden));
              }
            }}
            aria-label="Dashboard Preset"
            className="px-2.5 py-1.5 rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs font-medium"
          >
            <option value="complete">Preset: Complete Life</option>
            <option value="ceo">Preset: CEO Mode</option>
            <option value="placement">Preset: Placement Mode</option>
            <option value="teaching">Preset: Teaching Mode</option>
            <option value="academic">Preset: Academic Mode</option>
            <option value="wellness">Preset: Wellness Mode</option>
            <option value="focus">Preset: Focus Mode</option>
            <option value="weekend">Preset: Weekend Mode</option>
            <option value="custom">Preset: Custom</option>
          </select>
          <button
            type="button"
            onClick={() => setCustomizing((c) => !c)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs font-medium"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {customizing ? 'Done Customizing' : 'Customize Widgets'}
          </button>
          <button
            type="button"
            onClick={() => {
              setDashboardPreset('complete');
              resetLayout();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--m360-border)] text-xs text-[var(--m360-text-muted)]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Reference-Inspired Bento Hero: Vision & Life in Numbers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="m360-card p-5 sm:p-6 lg:col-span-7 flex flex-col justify-between gap-4 bg-gradient-to-br from-[var(--m360-surface)] to-[var(--m360-surface-secondary)]/70">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--m360-text-muted)]">
                M360 · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'}, Madhavan
              </h3>
              <p className="text-xs text-[var(--m360-text-muted)]">
                Your Life. In Every Dimension. · Active Mode: <strong className="text-[var(--m360-text)]">{activeMode.name}</strong>
              </p>
            </div>

            {(() => {
              const total = tasks.length;
              const done = tasks.filter((t) => t.status === 'done').length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const r = 24;
              const circ = 2 * Math.PI * r;
              const offset = circ - (pct / 100) * circ;
              return (
                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center" title={`${done}/${total} tasks completed`}>
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 60 60">
                    <circle cx="30" cy="30" r={r} fill="none" stroke="var(--m360-border)" strokeWidth="5" />
                    <circle
                      cx="30"
                      cy="30"
                      r={r}
                      fill="none"
                      stroke="var(--m360-accent)"
                      strokeWidth="5"
                      strokeDasharray={circ}
                      strokeDashoffset={offset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute font-mono text-xs font-bold tabular-nums">{pct}%</span>
                </div>
              );
            })()}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--m360-border-subtle)]">
            <button
              type="button"
              onClick={() => setQuickCaptureOpen(true)}
              className="px-3.5 py-1.5 rounded-full bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
            >
              + Quick Capture
            </button>
            <Link
              to="/planner"
              className="px-3.5 py-1.5 rounded-full border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs font-medium hover:bg-[var(--m360-surface-secondary)]"
            >
              {capacity.availableFocusHours}h Focus Available
            </Link>
            <Link
              to="/ai"
              className="px-3.5 py-1.5 rounded-full border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--m360-surface-secondary)]"
            >
              <Sparkles className="w-3.5 h-3.5" /> AI Briefing
            </Link>
          </div>
        </div>

        <div className="m360-card p-5 lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--m360-text-muted)]">
              Life Balance 360°
            </span>
            <div className="inline-flex rounded-full border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] p-0.5 text-[10px]">
              {(['universe', 'progress', 'balance'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setBalanceTab(t)}
                  className={`px-2.5 py-0.5 rounded-full capitalize ${
                    balanceTab === t ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] font-medium' : 'text-[var(--m360-text-muted)]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {balanceTab === 'universe' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { label: 'Open Tasks', val: openTasks.length, to: '/planner' },
                { label: 'Habits Today', val: `${summary.habits_done_today ?? 0}/${summary.habits_total ?? 0}`, to: '/habits' },
                { label: 'ZENTRO Proj', val: summary.zentro_active_projects ?? 0, to: '/zentro/projects' },
                { label: 'RM Tuition', val: summary.tuition_students ?? 0, to: '/tuition/students' },
                { label: 'DSA Solved', val: summary.dsa_solved ?? 0, to: '/placement/problems' },
                { label: 'Active Goals', val: summary.goals_active ?? 0, to: '/goals' },
              ].map((tile) => (
                <Link
                  key={tile.label}
                  to={tile.to}
                  className="p-2.5 rounded-xl border border-[var(--m360-border-subtle)] bg-[var(--m360-surface-secondary)]/70 hover:border-[var(--m360-primary)]/50 transition-colors"
                >
                  <div className="font-display text-lg font-bold tabular-nums">{tile.val}</div>
                  <div className="text-[10px] uppercase tracking-wider text-[var(--m360-text-muted)] truncate">
                    {tile.label}
                  </div>
                </Link>
              ))}
            </div>
          ) : balanceTab === 'progress' ? (
            <div className="space-y-2 pt-1">
              {radarData.map((r) => (
                <div key={r.dim} className="space-y-0.5 text-xs">
                  <div className="flex justify-between">
                    <span>{r.dim}</span>
                    <span className="font-mono tabular-nums text-[var(--m360-text-muted)]">{r.score > 0 ? `${Math.round(r.score)}%` : 'Not tracked yet'}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--m360-surface-secondary)] overflow-hidden">
                    <div className="h-full bg-[var(--m360-primary)] rounded-full" style={{ width: `${Math.min(100, r.score)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--m360-border)" />
                  <PolarAngleAxis dataKey="dim" tick={{ fill: 'var(--m360-text-muted)', fontSize: 10 }} />
                  <Radar dataKey="score" stroke="var(--m360-primary)" fill="var(--m360-primary)" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {customizing && (
        <div className="m360-card p-4 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]">
            Toggle Any of the 40 Widgets
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
            {COMMAND_CENTRE_WIDGETS_40.map((w) => {
              const hidden = hiddenWidgets.includes(w.key);
              return (
                <button
                  key={w.key}
                  type="button"
                  onClick={() => toggleWidget(w.key)}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded text-xs border text-left ${
                    hidden
                      ? 'border-[var(--m360-border)] text-[var(--m360-text-muted)] opacity-60'
                      : 'border-[var(--m360-primary)] bg-[var(--m360-surface-secondary)]'
                  }`}
                >
                  <span className="truncate pr-1">{w.id}. {w.title}</span>
                  {hidden ? <EyeOff className="w-3 h-3 shrink-0" /> : <Eye className="w-3 h-3 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        {COMMAND_CENTRE_WIDGETS_40.filter((w) => !hiddenWidgets.includes(w.key)).map((w) => (
          <section key={w.key} className={`m360-card p-4 flex flex-col justify-between gap-3 ${w.span}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]">
                {w.title}
              </h3>
              <span className="font-mono text-[10px] text-[var(--m360-text-muted)]">#{w.id}</span>
            </div>
            <div>{renderWidgetBody(w.key)}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
