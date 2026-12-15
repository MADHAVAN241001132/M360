import { useEffect, type ReactNode } from 'react';
import { useAppStore } from '@/stores/app-store';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { themeMode, accentColor, fontScale, reducedMotion, accessibleScrollbars } = useAppStore();

  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const resolved =
      themeMode === 'system' ? (prefersDark ? 'oled' : 'light') : themeMode;

    root.classList.remove('dark', 'theme-oled', 'theme-soft-dark', 'theme-light');
    if (resolved === 'oled') {
      root.classList.add('dark', 'theme-oled');
    } else if (resolved === 'soft-dark') {
      root.classList.add('dark', 'theme-soft-dark');
    } else {
      root.classList.add('theme-light');
    }

    root.style.setProperty('--m360-accent', accentColor);
    root.classList.remove('font-scale-sm', 'font-scale-md', 'font-scale-lg');
    root.classList.add(`font-scale-${fontScale}`);
    root.classList.toggle('reduced-motion', reducedMotion);
    root.classList.toggle('accessible-scrollbars', accessibleScrollbars);
  }, [themeMode, accentColor, fontScale, reducedMotion, accessibleScrollbars]);

  return <>{children}</>;
}
