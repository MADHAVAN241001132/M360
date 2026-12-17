import { useState } from 'react';
import { Play, Plus, ShieldAlert, CheckCircle2, PauseCircle } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { logGlobalActivity } from '@/engines/relationship-engine';

interface AutomationRule {
  id: string;
  name: string;
  trigger_event: string;
  action_type: string;
  is_enabled: boolean;
  requires_approval: boolean;
  run_count: number;
  last_run_at: string | null;
}

interface AutomationLog {
  id: string;
  rule_id: string | null;
  status: string;
  summary: string;
  executed_at: string;
}

const PRESET_RULES = [
  { name: 'Meeting Scheduled → Sync Planner Task', trigger_event: 'zentro.meeting.created', action_type: 'create_planner_task', requires_approval: false },
  { name: 'Tuition Test Created → Add Calendar Reminder', trigger_event: 'tuition.test.created', action_type: 'create_calendar_event', requires_approval: false },
  { name: 'Workout Completed → Check In Fitness Habit', trigger_event: 'health.workout.logged', action_type: 'habit_checkin', requires_approval: false },
  { name: 'Coding Problem Solved → Update Topic Mastery', trigger_event: 'placement.problem.solved', action_type: 'update_topic_progress', requires_approval: false },
];

export function AutomationStudio() {
  const { user } = useAuth();
  const rules = useSupabaseTable<AutomationRule>('m360_automation_rules');
  const logs = useSupabaseTable<AutomationLog>('m360_automation_logs', { orderBy: 'executed_at', ascending: false });

  const [name, setName] = useState('');
  const [triggerEvent, setTriggerEvent] = useState('zentro.meeting.created');
  const [actionType, setActionType] = useState('create_planner_task');
  const [requiresApproval, setRequiresApproval] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await rules.createRecord({
      name: name.trim(),
      trigger_event: triggerEvent,
      action_type: actionType,
      is_enabled: true,
      requires_approval: requiresApproval,
      run_count: 0,
    });
    setName('');
  };

  const runRuleNow = async (rule: AutomationRule) => {
    if (!user?.id) return;
    const status = rule.requires_approval ? 'pending_approval' : 'executed';
    await logs.createRecord({
      rule_id: rule.id,
      status,
      summary: `${rule.name} (${rule.trigger_event} → ${rule.action_type})`,
      executed_at: new Date().toISOString(),
    });
    await rules.updateRecord({
      id: rule.id,
      updates: {
        run_count: Number(rule.run_count || 0) + 1,
        last_run_at: new Date().toISOString(),
      },
    });
    await logGlobalActivity({
      ownerId: user.id,
      moduleId: 'automation',
      entityType: 'automation_rule',
      entityId: rule.id,
      action: status,
      summary: `Automation "${rule.name}" ${status}`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-xl font-semibold">Cross-Module Automation Studio</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Deterministic, idempotent cross-module rules · Level 4 autonomous AI execution disabled by default
          </p>
        </div>
      </div>

      <div className="m360-card p-4 flex items-start gap-2.5 text-xs text-[var(--m360-text-muted)]">
        <ShieldAlert className="w-4 h-4 shrink-0 text-[var(--m360-warning)] mt-0.5" />
        <span>
          All rules run deterministically inside your owner account. Level 0 private modules (Journal & Medical Vault) cannot be read or triggered by AI automations.
        </span>
      </div>

      {/* Create Rule Form */}
      <form onSubmit={handleCreate} className="m360-card p-5 space-y-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]">
          Create Automation Rule
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Rule name (e.g. Tuition Test → Planner)"
            required
            className="px-3 py-2 text-xs rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          />
          <select
            value={triggerEvent}
            onChange={(e) => setTriggerEvent(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          >
            <option value="zentro.meeting.created">Trigger: ZENTRO Meeting Created</option>
            <option value="tuition.test.created">Trigger: RM Tuition Test Created</option>
            <option value="tuition.marks.saved">Trigger: Marks Saved</option>
            <option value="health.workout.logged">Trigger: Workout Completed</option>
            <option value="placement.problem.solved">Trigger: Coding Problem Solved</option>
            <option value="eduspark.session.scheduled">Trigger: EduSpark Session Scheduled</option>
          </select>
          <select
            value={actionType}
            onChange={(e) => setActionType(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          >
            <option value="create_planner_task">Action: Create Planner Task</option>
            <option value="create_calendar_event">Action: Add Calendar Event</option>
            <option value="habit_checkin">Action: Habit Check-in</option>
            <option value="update_topic_progress">Action: Update Topic Progress</option>
            <option value="log_activity">Action: Record Activity Entry</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={requiresApproval}
              onChange={(e) => setRequiresApproval(e.target.checked)}
            />
            Require owner approval before execution
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> Add Automation Rule
          </button>
        </div>
      </form>

      {/* Quick Presets */}
      {rules.data.length === 0 && (
        <div className="m360-card p-5 space-y-3">
          <div className="text-xs font-semibold">Recommended Cross-Module Templates</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PRESET_RULES.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => rules.createRecord({ ...p, is_enabled: true, run_count: 0 })}
                className="p-3 rounded-lg border border-[var(--m360-border)] text-left text-xs hover:bg-[var(--m360-surface-secondary)]"
              >
                <div className="font-medium">{p.name}</div>
                <div className="font-mono text-[10px] text-[var(--m360-text-muted)] mt-0.5">
                  {p.trigger_event} → {p.action_type}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active Rules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {rules.data.map((r) => (
          <div key={r.id} className="m360-card p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-headline text-sm font-semibold">{r.name}</div>
                <div className="font-mono text-[11px] text-[var(--m360-text-muted)]">
                  {r.trigger_event} → {r.action_type}
                </div>
              </div>
              <button
                type="button"
                onClick={() => rules.updateRecord({ id: r.id, updates: { is_enabled: !r.is_enabled } })}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-mono border ${
                  r.is_enabled
                    ? 'border-[var(--m360-success)] text-[var(--m360-success)]'
                    : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
                }`}
              >
                {r.is_enabled ? <CheckCircle2 className="w-3 h-3" /> : <PauseCircle className="w-3 h-3" />}
                {r.is_enabled ? 'Enabled' : 'Paused'}
              </button>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[var(--m360-text-muted)] pt-2 border-t border-[var(--m360-border-subtle)]">
              <span className="font-mono">Runs: {r.run_count}</span>
              <button
                type="button"
                onClick={() => runRuleNow(r)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--m360-border)] text-[var(--m360-text)] hover:bg-[var(--m360-surface-secondary)]"
              >
                <Play className="w-3 h-3" /> Run Test
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Execution History */}
      <div className="m360-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--m360-border)] text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]">
          Execution History ({logs.data.length})
        </div>
        {logs.data.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--m360-text-muted)]">No automation executions yet.</div>
        ) : (
          <div className="divide-y divide-[var(--m360-border-subtle)] text-xs">
            {logs.data.slice(0, 15).map((l) => (
              <div key={l.id} className="px-4 py-2.5 flex items-center justify-between gap-2">
                <span className="truncate">{l.summary}</span>
                <span className="font-mono text-[10px] uppercase shrink-0">{l.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
