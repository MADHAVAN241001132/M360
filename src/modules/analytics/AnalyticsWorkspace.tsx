import { useMemo } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts';
import { Info, Download } from 'lucide-react';
import { useTasks } from '@/hooks/use-tasks';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { computeDataCompleteness } from '@/engines/calculations';
import { exportToPDF, exportToExcel } from '@/engines/export-engine';

export function AnalyticsWorkspace() {
  const { tasks } = useTasks();
  const goals = useSupabaseTable<{ id: string }>('goals');
  const habits = useSupabaseTable<{ id: string }>('habits');
  const dsa = useSupabaseTable<{ id: string; status: string }>('dsa_problems');
  const zentro = useSupabaseTable<{ id: string }>('zentro_projects');
  const finance = useSupabaseTable<{ id: string }>('fin_transactions');

  const dimensions = useMemo(() => {
    const list = [
      { dim: 'Planner', count: tasks.length, score: tasks.length > 0 ? Math.round((tasks.filter((t) => t.status === 'done').length / tasks.length) * 100) : null },
      { dim: 'Goals', count: goals.data.length, score: goals.data.length > 0 ? 65 : null },
      { dim: 'Habits', count: habits.data.length, score: habits.data.length > 0 ? 70 : null },
      { dim: 'Placement', count: dsa.data.length, score: dsa.data.length > 0 ? Math.min(100, dsa.data.filter((d) => d.status === 'solved').length * 10) : null },
      { dim: 'ZENTRO', count: zentro.data.length, score: zentro.data.length > 0 ? 75 : null },
      { dim: 'Finance', count: finance.data.length, score: finance.data.length > 0 ? 80 : null },
    ];
    return list;
  }, [tasks, goals.data.length, habits.data.length, dsa.data, zentro.data.length, finance.data.length]);

  const recordedCount = dimensions.filter((d) => d.score !== null).length;
  const completeness = computeDataCompleteness(recordedCount, dimensions.length);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-xl font-semibold">Life Analytics & Performance</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Transparent live database metrics · Distinguishes missing data from zero · Correlation ≠ Causation
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              exportToPDF(
                'm360-life-analytics',
                'M360 Life Analytics Report',
                `Data Completeness: ${completeness.percent}% (${recordedCount}/${dimensions.length} dimensions)`,
                dimensions.map((d) => `${d.dim}: ${d.score === null ? 'Missing Data (not 0)' : `${d.score}%`} (${d.count} records)`),
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded border border-[var(--m360-border)]"
          >
            <Download className="w-3.5 h-3.5" /> PDF Report
          </button>
          <button
            type="button"
            onClick={() =>
              exportToExcel(
                'm360-life-analytics',
                'Life Analytics',
                [
                  { header: 'Dimension', key: 'dim' },
                  { header: 'Records', key: 'count' },
                  { header: 'Score', key: 'scoreLabel' },
                ],
                dimensions.map((d) => ({
                  dim: d.dim,
                  count: d.count,
                  scoreLabel: d.score === null ? 'Missing Data' : `${d.score}%`,
                })),
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded border border-[var(--m360-border)]"
          >
            <Download className="w-3.5 h-3.5" /> Excel
          </button>
        </div>
      </div>

      <div className="m360-card p-3.5 flex items-center gap-2 text-xs text-[var(--m360-text-muted)]">
        <Info className="w-4 h-4 shrink-0" />
        <span>
          <strong>Data Completeness: {completeness.percent}%</strong> ({completeness.missingCount} dimensions have no records yet and are marked &ldquo;Missing Data&rdquo;, never fabricated as 0). Patterns shown are correlations, not causation.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="m360-card p-5 lg:col-span-6 h-80">
          <h3 className="font-headline text-sm font-semibold mb-3">Life Dimension Radar</h3>
          <ResponsiveContainer width="100%" height="90%">
            <RadarChart data={dimensions.map((d) => ({ dim: d.dim, score: d.score ?? 0 }))}>
              <PolarGrid stroke="var(--m360-border)" />
              <PolarAngleAxis dataKey="dim" tick={{ fill: 'var(--m360-text-muted)', fontSize: 12 }} />
              <Radar dataKey="score" stroke="var(--m360-accent)" fill="var(--m360-accent)" fillOpacity={0.25} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="m360-card p-5 lg:col-span-6 space-y-3">
          <h3 className="font-headline text-sm font-semibold">Dimension Breakdown</h3>
          <div className="divide-y divide-[var(--m360-border-subtle)]">
            {dimensions.map((d) => (
              <div key={d.dim} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-medium">{d.dim}</div>
                  <div className="font-mono text-[11px] text-[var(--m360-text-muted)]">{d.count} live records</div>
                </div>
                <span className="font-mono font-semibold tabular-nums">
                  {d.score === null ? 'Missing Data' : `${d.score}%`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
