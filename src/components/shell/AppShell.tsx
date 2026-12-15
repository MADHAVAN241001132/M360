import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  Target,
  CheckSquare,
  LayoutGrid,
  Sparkles,
  BarChart3,
  Settings,
  Search,
  Plus,
  Bell,
  Lock,
  WifiOff,
  ChevronLeft,
  ChevronRight,
  Pin,
  Sun,
  Moon,
  Monitor,
  LogOut,
  User,
} from 'lucide-react';
import { M360_MODULES, SYSTEM_WORKSPACES } from '@/lib/module-registry';
import { MODULE_SUBMODULES } from '@/lib/submodule-registry';
import { useAppStore } from '@/stores/app-store';
import { useAuth } from '@/providers/AuthProvider';
import { CommandPalette } from './CommandPalette';
import { QuickCaptureDialog } from './QuickCaptureDialog';
import { M360Mark } from '@/components/brand/M360Logo';

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const {
    themeMode,
    setThemeMode,
    sidebarCollapsed,
    setSidebarCollapsed,
    pinnedRoutes,
    togglePinnedRoute,
    recordRecentRoute,
    setCommandPaletteOpen,
    setQuickCaptureOpen,
    isAppLocked,
    setAppLocked,
  } = useAppStore();

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    recordRecentRoute(location.pathname);
  }, [location.pathname, recordRecentRoute]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const currentModule = M360_MODULES.find((m) => location.pathname.startsWith(m.route));
  const currentSystem = SYSTEM_WORKSPACES.find((s) => location.pathname.startsWith(s.route));
  const pageTitle =
    location.pathname === '/'
      ? 'Command Centre'
      : location.pathname === '/modules'
        ? 'All 19 Modules'
        : currentModule?.name ?? currentSystem?.name ?? 'M360';

  const isPinned = pinnedRoutes.includes(location.pathname);

  const cycleTheme = () => {
    const order = ['light', 'oled', 'soft-dark', 'system'] as const;
    const next = order[(order.indexOf(themeMode) + 1) % order.length];
    setThemeMode(next);
  };

  if (isAppLocked) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--m360-bg)] text-[var(--m360-text)]">
        <div className="m360-card max-w-sm w-full p-6 space-y-4 text-center">
          <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center bg-[var(--m360-surface-secondary)] border border-[var(--m360-border)]">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="font-headline text-lg font-semibold">M360 Locked</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Signed in as {user?.email}. Unlock to resume your private workspace.
          </p>
          <button
            type="button"
            onClick={() => setAppLocked(false)}
            className="w-full py-2.5 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-sm font-medium"
          >
            Unlock M360
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[var(--m360-bg)] text-[var(--m360-text)]">
      {/* Desktop Primary Icon Rail (68px) */}
      <aside className="hidden lg:flex flex-col items-center w-[68px] shrink-0 border-r border-[var(--m360-border)] bg-[var(--m360-surface)] py-4 justify-between sticky top-0 h-screen">
        <div className="flex flex-col items-center gap-3 w-full">
          <Link
            to="/"
            className="hover:opacity-90 transition-opacity"
            title="M360 Command Centre"
          >
            <M360Mark className="w-10 h-10" />
          </Link>

          <nav className="flex flex-col items-center gap-1.5 mt-2 w-full px-2" aria-label="Primary rail">
            {[
              { to: '/', icon: LayoutDashboard, label: 'Command Centre' },
              { to: '/planner', icon: CalendarDays, label: 'Daily Planner' },
              { to: '/goals', icon: Target, label: 'Goals & Vision' },
              { to: '/habits', icon: CheckSquare, label: 'Habits & Routines' },
              { to: '/modules', icon: LayoutGrid, label: 'All 19 Modules' },
              { to: '/ai', icon: Sparkles, label: 'AI Assistant' },
              { to: '/analytics', icon: BarChart3, label: 'Life Analytics' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  title={item.label}
                  className={({ isActive }) =>
                    `w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)]'
                        : 'text-[var(--m360-text-muted)] hover:bg-[var(--m360-surface-secondary)] hover:text-[var(--m360-text)]'
                    }`
                  }
                >
                  <Icon className="w-[18px] h-[18px]" />
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={cycleTheme}
            title={`Theme: ${themeMode}`}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[var(--m360-text-muted)] hover:bg-[var(--m360-surface-secondary)]"
          >
            {themeMode === 'light' ? (
              <Sun className="w-[18px] h-[18px]" />
            ) : themeMode === 'system' ? (
              <Monitor className="w-[18px] h-[18px]" />
            ) : (
              <Moon className="w-[18px] h-[18px]" />
            )}
          </button>
          <NavLink
            to="/settings"
            title="System Settings"
            className={({ isActive }) =>
              `w-10 h-10 rounded-lg flex items-center justify-center ${
                isActive
                  ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)]'
                  : 'text-[var(--m360-text-muted)] hover:bg-[var(--m360-surface-secondary)]'
              }`
            }
          >
            <Settings className="w-[18px] h-[18px]" />
          </NavLink>
        </div>
      </aside>

      {/* Desktop Contextual Sidebar (240px, collapsible) */}
      {!sidebarCollapsed && (
        <aside className="hidden xl:flex flex-col w-[240px] shrink-0 border-r border-[var(--m360-border)] bg-[var(--m360-surface)] sticky top-0 h-screen overflow-y-auto m360-scroll-hidden">
          <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--m360-border)]">
            <span className="font-headline text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]">
              Dimensions (19)
            </span>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              className="p-1 rounded hover:bg-[var(--m360-surface-secondary)] text-[var(--m360-text-muted)]"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 space-y-4">
            {currentModule && MODULE_SUBMODULES[currentModule.id] && (
              <div className="pb-3 border-b border-[var(--m360-border)]">
                <div className="px-2 pb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--m360-text)]">
                    {currentModule.shortName} Workspaces
                  </span>
                  <span className="font-mono text-[10px] text-[var(--m360-text-muted)]">
                    {MODULE_SUBMODULES[currentModule.id].length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {MODULE_SUBMODULES[currentModule.id].map((sub) => (
                    <NavLink
                      key={sub.route}
                      to={sub.route}
                      end={sub.route === currentModule.route}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors ${
                          isActive
                            ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] font-medium'
                            : 'text-[var(--m360-text-muted)] hover:bg-[var(--m360-surface-secondary)] hover:text-[var(--m360-text)]'
                        }`
                      }
                    >
                      <span className="truncate">{sub.label}</span>
                      <span className="font-mono text-[9px] opacity-65 ml-1">{sub.code}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-[var(--m360-text-muted)]">
                Pinned
              </div>
              <div className="space-y-0.5">
                {pinnedRoutes.map((route) => {
                  const mod = M360_MODULES.find((m) => m.route === route);
                  const label = route === '/' ? 'Command Centre' : mod?.shortName ?? route;
                  return (
                    <NavLink
                      key={route}
                      to={route}
                      end={route === '/'}
                      className={({ isActive }) =>
                        `block px-2.5 py-1.5 rounded text-xs font-medium truncate ${
                          isActive
                            ? 'bg-[var(--m360-surface-secondary)] text-[var(--m360-text)]'
                            : 'text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]'
                        }`
                      }
                    >
                      {label}
                    </NavLink>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-[var(--m360-text-muted)]">
                All Modules
              </div>
              <div className="space-y-0.5">
                {M360_MODULES.map((m) => (
                  <NavLink
                    key={m.id}
                    to={m.route}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors ${
                        isActive
                          ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] font-medium'
                          : 'text-[var(--m360-text-muted)] hover:bg-[var(--m360-surface-secondary)] hover:text-[var(--m360-text)]'
                      }`
                    }
                  >
                    <span className="truncate">
                      <span className="font-mono text-[10px] opacity-70 mr-1.5">{m.number}</span>
                      {m.shortName}
                    </span>
                    <span className="font-mono text-[10px] opacity-60">L{m.aiPrivacyLevel}</span>
                  </NavLink>
                ))}
              </div>
            </div>

            <div>
              <div className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-[var(--m360-text-muted)]">
                System Centres
              </div>
              <div className="space-y-0.5">
                {SYSTEM_WORKSPACES.map((s) => (
                  <NavLink
                    key={s.id}
                    to={s.route}
                    className={({ isActive }) =>
                      `block px-2.5 py-1.5 rounded text-xs truncate ${
                        isActive
                          ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] font-medium'
                          : 'text-[var(--m360-text-muted)] hover:bg-[var(--m360-surface-secondary)] hover:text-[var(--m360-text)]'
                      }`
                    }
                  >
                    {s.name}
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Global Header (56px) */}
        <header className="h-14 sticky top-0 z-30 border-b border-[var(--m360-border)] bg-[var(--m360-surface)] px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {sidebarCollapsed && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                className="hidden xl:inline-flex p-1.5 rounded hover:bg-[var(--m360-surface-secondary)] text-[var(--m360-text-muted)]"
                aria-label="Expand sidebar"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
            {location.pathname !== '/' && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="p-1.5 rounded hover:bg-[var(--m360-surface-secondary)] text-[var(--m360-text-muted)]"
                aria-label="Go back"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[var(--m360-text-muted)]">
                <Link to="/" className="hover:underline">
                  M360
                </Link>
                {currentModule && (
                  <>
                    <span>/</span>
                    <span className="font-mono">{currentModule.prefix}</span>
                  </>
                )}
              </div>
              <h1 className="font-headline text-sm sm:text-base font-semibold truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isOnline && (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-1 rounded border border-[var(--m360-warning)] text-[var(--m360-warning)]">
                <WifiOff className="w-3 h-3" /> Offline
              </span>
            )}

            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] text-xs text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
              <kbd className="font-mono text-[10px] opacity-75">Ctrl+K</kbd>
            </button>

            <button
              type="button"
              onClick={() => setQuickCaptureOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Quick Capture</span>
            </button>

            <button
              type="button"
              onClick={() => togglePinnedRoute(location.pathname)}
              title={isPinned ? 'Unpin route' : 'Pin route'}
              className={`p-2 rounded border border-[var(--m360-border)] ${
                isPinned ? 'bg-[var(--m360-surface-secondary)] text-[var(--m360-text)]' : 'text-[var(--m360-text-muted)]'
              }`}
            >
              <Pin className="w-3.5 h-3.5" />
            </button>

            <Link
              to="/system/sync"
              title="Sync & Notifications"
              className="p-2 rounded border border-[var(--m360-border)] text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
            >
              <Bell className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setAppLocked(true)}
              title="Lock M360"
              className="p-2 rounded border border-[var(--m360-border)] text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => signOut()}
              title="Sign out"
              className="p-2 rounded border border-[var(--m360-border)] text-[var(--m360-text-muted)] hover:text-[var(--m360-error)]"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-8 max-w-[1600px] w-full mx-auto">
          {currentModule && MODULE_SUBMODULES[currentModule.id] && (
            <nav
              className="xl:hidden flex items-center gap-1.5 overflow-x-auto pb-3 mb-4 border-b border-[var(--m360-border)]"
              aria-label={`${currentModule.shortName} submodules`}
            >
              {MODULE_SUBMODULES[currentModule.id].map((sub) => (
                <NavLink
                  key={sub.route}
                  to={sub.route}
                  end={sub.route === currentModule.route}
                  className={({ isActive }) =>
                    `shrink-0 px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                      isActive
                        ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                        : 'border-[var(--m360-border)] text-[var(--m360-text-muted)] bg-[var(--m360-surface)]'
                    }`
                  }
                >
                  {sub.label}
                </NavLink>
              ))}
            </nav>
          )}
          {children}
        </main>
      </div>

      {/* Mobile Floating Bottom Navigation Dock (5 destinations) */}
      <nav
        className="lg:hidden fixed bottom-3 left-3 right-3 z-40 h-14 rounded-[28px] border border-[var(--m360-border)] bg-[var(--m360-surface)] flex items-center justify-around px-2 shadow-lg"
        aria-label="Mobile navigation dock"
      >
        {[
          { to: '/', icon: LayoutDashboard, label: 'Home' },
          { to: '/planner', icon: CalendarDays, label: 'Planner' },
          { to: '/modules', icon: LayoutGrid, label: 'Modules' },
          { to: '/ai', icon: Sparkles, label: 'AI' },
          { to: '/settings', icon: User, label: 'Profile' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center px-3 py-1 rounded-2xl text-[10px] font-medium min-w-[54px] min-h-[44px] ${
                  isActive
                    ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)]'
                    : 'text-[var(--m360-text-muted)]'
                }`
              }
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <CommandPalette />
      <QuickCaptureDialog />
    </div>
  );
}
