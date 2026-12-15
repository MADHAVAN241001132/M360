import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'oled' | 'soft-dark' | 'system';
export type FontScale = 'sm' | 'md' | 'lg';

interface AppState {
  themeMode: ThemeMode;
  accentColor: string;
  moduleAccentsEnabled: boolean;
  fontScale: FontScale;
  reducedMotion: boolean;
  accessibleScrollbars: boolean;
  lowBandwidthMode: boolean;
  sensitiveOfflineCache: boolean;
  hideFinancialBalances: boolean;
  sidebarCollapsed: boolean;
  isAppLocked: boolean;
  activeDayModeSlug: string;
  pinnedRoutes: string[];
  recentRoutes: string[];
  commandPaletteOpen: boolean;
  quickCaptureOpen: boolean;

  setThemeMode: (mode: ThemeMode) => void;
  setAccentColor: (color: string) => void;
  setModuleAccentsEnabled: (v: boolean) => void;
  setFontScale: (scale: FontScale) => void;
  setReducedMotion: (v: boolean) => void;
  setAccessibleScrollbars: (v: boolean) => void;
  setLowBandwidthMode: (v: boolean) => void;
  setSensitiveOfflineCache: (v: boolean) => void;
  setHideFinancialBalances: (v: boolean) => void;
  setSidebarCollapsed: (v: boolean) => void;
  setAppLocked: (v: boolean) => void;
  setActiveDayModeSlug: (slug: string) => void;
  togglePinnedRoute: (route: string) => void;
  recordRecentRoute: (route: string) => void;
  setCommandPaletteOpen: (v: boolean) => void;
  setQuickCaptureOpen: (v: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      themeMode: 'light',
      accentColor: '#2563EB',
      moduleAccentsEnabled: true,
      fontScale: 'md',
      reducedMotion: false,
      accessibleScrollbars: false,
      lowBandwidthMode: false,
      sensitiveOfflineCache: false,
      hideFinancialBalances: false,
      sidebarCollapsed: false,
      isAppLocked: false,
      activeDayModeSlug: 'regular-college',
      pinnedRoutes: ['/', '/planner', '/goals', '/habits', '/zentro', '/placement', '/ai'],
      recentRoutes: ['/'],
      commandPaletteOpen: false,
      quickCaptureOpen: false,

      setThemeMode: (themeMode) => set({ themeMode }),
      setAccentColor: (accentColor) => set({ accentColor }),
      setModuleAccentsEnabled: (moduleAccentsEnabled) => set({ moduleAccentsEnabled }),
      setFontScale: (fontScale) => set({ fontScale }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setAccessibleScrollbars: (accessibleScrollbars) => set({ accessibleScrollbars }),
      setLowBandwidthMode: (lowBandwidthMode) => set({ lowBandwidthMode }),
      setSensitiveOfflineCache: (sensitiveOfflineCache) => set({ sensitiveOfflineCache }),
      setHideFinancialBalances: (hideFinancialBalances) => set({ hideFinancialBalances }),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setAppLocked: (isAppLocked) => set({ isAppLocked }),
      setActiveDayModeSlug: (activeDayModeSlug) => set({ activeDayModeSlug }),
      togglePinnedRoute: (route) =>
        set((s) => ({
          pinnedRoutes: s.pinnedRoutes.includes(route)
            ? s.pinnedRoutes.filter((r) => r !== route)
            : [...s.pinnedRoutes, route].slice(0, 10),
        })),
      recordRecentRoute: (route) =>
        set((s) => ({
          recentRoutes: [route, ...s.recentRoutes.filter((r) => r !== route)].slice(0, 8),
        })),
      setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
      setQuickCaptureOpen: (quickCaptureOpen) => set({ quickCaptureOpen }),
    }),
    {
      name: 'm360-app-preferences',
      partialize: (state) => ({
        themeMode: state.themeMode,
        accentColor: state.accentColor,
        moduleAccentsEnabled: state.moduleAccentsEnabled,
        fontScale: state.fontScale,
        reducedMotion: state.reducedMotion,
        accessibleScrollbars: state.accessibleScrollbars,
        lowBandwidthMode: state.lowBandwidthMode,
        sensitiveOfflineCache: state.sensitiveOfflineCache,
        hideFinancialBalances: state.hideFinancialBalances,
        sidebarCollapsed: state.sidebarCollapsed,
        activeDayModeSlug: state.activeDayModeSlug,
        pinnedRoutes: state.pinnedRoutes,
        recentRoutes: state.recentRoutes,
      }),
    },
  ),
);
