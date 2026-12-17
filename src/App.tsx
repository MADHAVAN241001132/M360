import { Suspense, lazy, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/providers/AuthProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { ErrorBoundary } from '@/components/shell/ErrorBoundary';
import { AppShell } from '@/components/shell/AppShell';
import { LoginPage } from '@/pages/LoginPage';

const CommandCentrePage = lazy(() =>
  import('@/pages/CommandCentrePage').then((m) => ({ default: m.CommandCentrePage })),
);
const ModulesDirectoryPage = lazy(() =>
  import('@/pages/ModulesDirectoryPage').then((m) => ({ default: m.ModulesDirectoryPage })),
);
const PlannerWorkspace = lazy(() =>
  import('@/modules/planner/PlannerWorkspace').then((m) => ({ default: m.PlannerWorkspace })),
);
const GoalsWorkspace = lazy(() =>
  import('@/modules/goals/GoalsWorkspace').then((m) => ({ default: m.GoalsWorkspace })),
);
const HabitsWorkspace = lazy(() =>
  import('@/modules/habits/HabitsWorkspace').then((m) => ({ default: m.HabitsWorkspace })),
);
const ZentroWorkspace = lazy(() =>
  import('@/modules/zentro/ZentroWorkspace').then((m) => ({ default: m.ZentroWorkspace })),
);
const PlacementWorkspace = lazy(() =>
  import('@/modules/placement/PlacementWorkspace').then((m) => ({ default: m.PlacementWorkspace })),
);
const TuitionWorkspace = lazy(() =>
  import('@/modules/tuition/TuitionWorkspace').then((m) => ({ default: m.TuitionWorkspace })),
);
const EduSparkWorkspace = lazy(() =>
  import('@/modules/eduspark/EduSparkWorkspace').then((m) => ({ default: m.EduSparkWorkspace })),
);
const CollegeWorkspace = lazy(() =>
  import('@/modules/college/CollegeWorkspace').then((m) => ({ default: m.CollegeWorkspace })),
);
const PersonalDevWorkspace = lazy(() =>
  import('@/modules/personal-dev/PersonalDevWorkspace').then((m) => ({ default: m.PersonalDevWorkspace })),
);
const EnglishWorkspace = lazy(() =>
  import('@/modules/english/EnglishWorkspace').then((m) => ({ default: m.EnglishWorkspace })),
);
const KnowledgeWorkspace = lazy(() =>
  import('@/modules/knowledge/KnowledgeWorkspace').then((m) => ({ default: m.KnowledgeWorkspace })),
);
const AchievementsWorkspace = lazy(() =>
  import('@/modules/achievements/AchievementsWorkspace').then((m) => ({ default: m.AchievementsWorkspace })),
);
const HealthWorkspace = lazy(() =>
  import('@/modules/health/HealthWorkspace').then((m) => ({ default: m.HealthWorkspace })),
);
const FinanceWorkspace = lazy(() =>
  import('@/modules/finance/FinanceWorkspace').then((m) => ({ default: m.FinanceWorkspace })),
);
const FamilyWorkspace = lazy(() =>
  import('@/modules/family/FamilyWorkspace').then((m) => ({ default: m.FamilyWorkspace })),
);
const JournalWorkspace = lazy(() =>
  import('@/modules/journal/JournalWorkspace').then((m) => ({ default: m.JournalWorkspace })),
);
const RecreationWorkspace = lazy(() =>
  import('@/modules/recreation/RecreationWorkspace').then((m) => ({ default: m.RecreationWorkspace })),
);
const AIAssistantWorkspace = lazy(() =>
  import('@/modules/ai/AIAssistantWorkspace').then((m) => ({ default: m.AIAssistantWorkspace })),
);
const AnalyticsWorkspace = lazy(() =>
  import('@/modules/analytics/AnalyticsWorkspace').then((m) => ({ default: m.AnalyticsWorkspace })),
);
const IntegrationsCentre = lazy(() =>
  import('@/modules/system/IntegrationsCentre').then((m) => ({ default: m.IntegrationsCentre })),
);
const ReportsCentre = lazy(() =>
  import('@/modules/system/ReportsCentre').then((m) => ({ default: m.ReportsCentre })),
);
const DataBackupCentre = lazy(() =>
  import('@/modules/system/DataBackupCentre').then((m) => ({ default: m.DataBackupCentre })),
);
const SyncCentre = lazy(() =>
  import('@/modules/system/SyncCentre').then((m) => ({ default: m.SyncCentre })),
);
const SecurityCentre = lazy(() =>
  import('@/modules/system/SecurityCentre').then((m) => ({ default: m.SecurityCentre })),
);
const AutomationStudio = lazy(() =>
  import('@/modules/system/AutomationStudio').then((m) => ({ default: m.AutomationStudio })),
);
const UniversalFileManagerPage = lazy(() =>
  import('@/components/shared/UniversalFileManager').then((m) => ({ default: m.UniversalFileManager })),
);
const ActivityTimelinePage = lazy(() =>
  import('@/modules/system/ActivityTimelinePage').then((m) => ({ default: m.ActivityTimelinePage })),
);
const SettingsPage = lazy(() =>
  import('@/modules/system/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--m360-bg)] text-[var(--m360-text-muted)] text-xs font-mono">
        Loading M360...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <AppShell>{children}</AppShell>;
}

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <BrowserRouter>
              <Suspense
                fallback={
                  <div className="p-8 text-center text-xs font-mono text-[var(--m360-text-muted)]">
                    Loading workspace...
                  </div>
                }
              >
                <Routes>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/" element={<ProtectedRoute><CommandCentrePage /></ProtectedRoute>} />
                  <Route path="/modules" element={<ProtectedRoute><ModulesDirectoryPage /></ProtectedRoute>} />
                  <Route path="/planner/*" element={<ProtectedRoute><PlannerWorkspace /></ProtectedRoute>} />
                  <Route path="/goals/*" element={<ProtectedRoute><GoalsWorkspace /></ProtectedRoute>} />
                  <Route path="/habits/*" element={<ProtectedRoute><HabitsWorkspace /></ProtectedRoute>} />
                  <Route path="/zentro/*" element={<ProtectedRoute><ZentroWorkspace /></ProtectedRoute>} />
                  <Route path="/placement/*" element={<ProtectedRoute><PlacementWorkspace /></ProtectedRoute>} />
                  <Route path="/tuition/*" element={<ProtectedRoute><TuitionWorkspace /></ProtectedRoute>} />
                  <Route path="/eduspark/*" element={<ProtectedRoute><EduSparkWorkspace /></ProtectedRoute>} />
                  <Route path="/college/*" element={<ProtectedRoute><CollegeWorkspace /></ProtectedRoute>} />
                  <Route path="/personal-dev/*" element={<ProtectedRoute><PersonalDevWorkspace /></ProtectedRoute>} />
                  <Route path="/english/*" element={<ProtectedRoute><EnglishWorkspace /></ProtectedRoute>} />
                  <Route path="/knowledge/*" element={<ProtectedRoute><KnowledgeWorkspace /></ProtectedRoute>} />
                  <Route path="/achievements/*" element={<ProtectedRoute><AchievementsWorkspace /></ProtectedRoute>} />
                  <Route path="/health/*" element={<ProtectedRoute><HealthWorkspace /></ProtectedRoute>} />
                  <Route path="/finance/*" element={<ProtectedRoute><FinanceWorkspace /></ProtectedRoute>} />
                  <Route path="/family/*" element={<ProtectedRoute><FamilyWorkspace /></ProtectedRoute>} />
                  <Route path="/journal/*" element={<ProtectedRoute><JournalWorkspace /></ProtectedRoute>} />
                  <Route path="/recreation/*" element={<ProtectedRoute><RecreationWorkspace /></ProtectedRoute>} />
                  <Route path="/ai/*" element={<ProtectedRoute><AIAssistantWorkspace /></ProtectedRoute>} />
                  <Route path="/analytics/*" element={<ProtectedRoute><AnalyticsWorkspace /></ProtectedRoute>} />
                  <Route path="/system/integrations" element={<ProtectedRoute><IntegrationsCentre /></ProtectedRoute>} />
                  <Route path="/system/reports" element={<ProtectedRoute><ReportsCentre /></ProtectedRoute>} />
                  <Route path="/system/data" element={<ProtectedRoute><DataBackupCentre /></ProtectedRoute>} />
                  <Route path="/system/sync" element={<ProtectedRoute><SyncCentre /></ProtectedRoute>} />
                  <Route path="/system/security" element={<ProtectedRoute><SecurityCentre /></ProtectedRoute>} />
                  <Route path="/system/automation" element={<ProtectedRoute><AutomationStudio /></ProtectedRoute>} />
                  <Route path="/system/documents" element={<ProtectedRoute><UniversalFileManagerPage /></ProtectedRoute>} />
                  <Route path="/system/activity" element={<ProtectedRoute><ActivityTimelinePage /></ProtectedRoute>} />
                  <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
export default App;
