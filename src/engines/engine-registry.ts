export interface SharedEngineMeta {
  id: number;
  name: string;
  responsibility: string;
  implementationFile: string;
}

export const SHARED_ENGINES_25: SharedEngineMeta[] = [
  { id: 1, name: 'Universal Task Engine', responsibility: 'Single source of truth for tasks across all 19 modules', implementationFile: 'src/hooks/use-tasks.ts' },
  { id: 2, name: 'Calendar and Scheduling Engine', responsibility: 'Time blocks, recurring events, conflict detection', implementationFile: 'src/engines/day-modes.ts' },
  { id: 3, name: 'Goal and Milestone Engine', responsibility: 'Goal hierarchy, SMART validation, verified outcomes', implementationFile: 'src/modules/goals/GoalsWorkspace.tsx' },
  { id: 4, name: 'Habit and Consistency Engine', responsibility: 'Streaks, rest days, partial completion, cross-module links', implementationFile: 'src/modules/habits/HabitsWorkspace.tsx' },
  { id: 5, name: 'AI Intelligence Engine', responsibility: 'Server-side Gemini/OpenAI/Claude routing & tool calling', implementationFile: 'api/ai.ts' },
  { id: 6, name: 'Workload and Capacity Engine', responsibility: '15 adaptive day modes, protected time, no 8h ceiling', implementationFile: 'src/engines/day-modes.ts' },
  { id: 7, name: 'Notification and Reminder Engine', responsibility: 'In-app notifications & browser Web Push', implementationFile: 'src/components/shell/AppShell.tsx' },
  { id: 8, name: 'Universal Search Engine', responsibility: 'Command Palette (Ctrl+K) across modules & Level 0 exclusion', implementationFile: 'src/components/shell/CommandPalette.tsx' },
  { id: 9, name: 'Analytics and Reporting Engine', responsibility: 'Missing-data-aware metrics & correlation disclaimers', implementationFile: 'src/engines/calculations.ts' },
  { id: 10, name: 'Document and Media Engine', responsibility: 'Private Supabase Storage buckets & signed URLs', implementationFile: 'src/lib/supabase.ts' },
  { id: 11, name: 'Financial Transaction Engine', responsibility: 'Personal vs ZENTRO separation, savings rate, net worth', implementationFile: 'src/engines/calculations.ts' },
  { id: 12, name: 'Knowledge and Learning Engine', responsibility: 'Markdown notes, backlinks & spaced repetition flashcards', implementationFile: 'src/modules/knowledge/KnowledgeWorkspace.tsx' },
  { id: 13, name: 'Achievement and Recognition Engine', responsibility: 'Verified milestones & STAR stories (no fabrication)', implementationFile: 'src/modules/achievements/AchievementsWorkspace.tsx' },
  { id: 14, name: 'Automation and Workflow Engine', responsibility: 'Scheduled & trigger-based automations', implementationFile: 'src/modules/system/AutomationStudio.tsx' },
  { id: 15, name: 'Data Synchronization Engine', responsibility: 'Dexie.js IndexedDB queue, version checks & conflict UI', implementationFile: 'src/engines/sync-engine.ts' },
  { id: 16, name: 'Security and Privacy Engine', responsibility: 'RLS, Level 0-4 AI matrix, redaction & vault locks', implementationFile: 'src/engines/ai-privacy.ts' },
  { id: 17, name: 'Export and Report Generation Engine', responsibility: 'PDF (jsPDF), Excel (ExcelJS), CSV & JSON exports', implementationFile: 'src/engines/export-engine.ts' },
  { id: 18, name: 'Personalization Engine', responsibility: '4 themes, accents, font scale, reduced motion, dashboard layout', implementationFile: 'src/stores/app-store.ts' },
  { id: 19, name: 'Integration Engine', responsibility: '67 integrations with honest capability states', implementationFile: 'src/engines/integrations-catalog.ts' },
  { id: 20, name: 'Audit and Recovery Engine', responsibility: 'Immutable audit_logs, archive & backup verification', implementationFile: 'src/modules/system/DataBackupCentre.tsx' },
  { id: 21, name: 'Global Activity Engine', responsibility: 'Cross-module activity feed & recent destinations', implementationFile: 'src/stores/app-store.ts' },
  { id: 22, name: 'Quick Capture Engine', responsibility: 'Instant task/note/expense capture modal from any route', implementationFile: 'src/components/shell/QuickCaptureDialog.tsx' },
  { id: 23, name: 'Template Engine', responsibility: 'Routine, goal, note & 70-mark exam templates', implementationFile: 'src/engines/calculations.ts' },
  { id: 24, name: 'Progress Calculation Engine', responsibility: 'Weighted CGPA, tuition ranks & goal rollup', implementationFile: 'src/engines/calculations.ts' },
  { id: 25, name: 'Validation and Error Recovery Engine', responsibility: 'Zod schemas, React ErrorBoundary & retry', implementationFile: 'src/components/shell/ErrorBoundary.tsx' },
];
