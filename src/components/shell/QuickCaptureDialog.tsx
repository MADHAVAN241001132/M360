import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { useTasks } from '@/hooks/use-tasks';
import { M360_MODULES } from '@/lib/module-registry';

export function QuickCaptureDialog() {
  const { quickCaptureOpen, setQuickCaptureOpen } = useAppStore();
  const { createRecord, isMutating } = useTasks();
  const [title, setTitle] = useState('');
  const [module, setModule] = useState('planner');
  const [priority, setPriority] = useState<'critical' | 'high' | 'medium' | 'low'>('medium');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [error, setError] = useState<string | null>(null);

  if (!quickCaptureOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }
    setError(null);
    try {
      await createRecord({
        title: title.trim(),
        module,
        priority,
        status: 'inbox',
        estimated_minutes: estimatedMinutes,
      });
      setTitle('');
      setQuickCaptureOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
      onClick={() => setQuickCaptureOpen(false)}
    >
      <div
        className="m360-card w-full max-w-md p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Quick Capture"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-headline text-base font-semibold">Quick Capture</h3>
          <button
            type="button"
            onClick={() => setQuickCaptureOpen(false)}
            className="p-1.5 rounded hover:bg-[var(--m360-surface-secondary)]"
            aria-label="Close quick capture"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">
              Task or Action
            </label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Solve 2 DP problems, Review RM Tuition Physics test..."
              className="w-full px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">
                Source Module
              </label>
              <select
                value={module}
                onChange={(e) => setModule(e.target.value)}
                className="w-full px-2.5 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              >
                {M360_MODULES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.number} · {m.shortName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as typeof priority)}
                className="w-full px-2.5 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">
              Estimated Duration (minutes)
            </label>
            <input
              type="number"
              min={5}
              max={480}
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(Number(e.target.value) || 30)}
              className="w-full px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] tabular-nums"
            />
          </div>

          {error && <p className="text-xs text-[var(--m360-error)]">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setQuickCaptureOpen(false)}
              className="px-3 py-2 text-xs font-medium rounded border border-[var(--m360-border)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isMutating}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              {isMutating ? 'Saving...' : 'Add to Universal Planner'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
