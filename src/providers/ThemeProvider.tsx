import { useEffect, type ReactNode } from 'react';
import { useAppStore } from '@/stores/app-store';

const ALL_THEME_CLASSES = [
  'dark',
  'theme-oled',
  'theme-soft-dark',
  'theme-midnight',
  'theme-sage',
  'theme-cosmic',
  'theme-light',
];

export function ThemeProvider({ children }: { children: ReactNode }) {
  const {
    themeMode,
    accentColor,
    fontScale,
    cardDensity,
    radiusStyle,
    reducedMotion,
    accessibleScrollbars,
  } = useAppStore();

  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const resolved =
      themeMode === 'system' ? (prefersDark ? 'oled' : 'light') : themeMode;

    root.classList.remove(...ALL_THEME_CLASSES);
    if (resolved === 'oled') {
      root.classList.add('dark', 'theme-oled');
    } else if (resolved === 'soft-dark') {
      root.classList.add('dark', 'theme-soft-dark');
    } else if (resolved === 'midnight') {
      root.classList.add('dark', 'theme-midnight');
    } else if (resolved === 'sage') {
      root.classList.add('dark', 'theme-sage');
    } else if (resolved === 'cosmic') {
      root.classList.add('dark', 'theme-cosmic');
    } else {
      root.classList.add('theme-light');
    }

    root.style.setProperty('--m360-accent', accentColor);
    root.style.setProperty(
      '--m360-radius',
      radiusStyle === 'sharp' ? '8px' : radiusStyle === 'pill' ? '22px' : '16px',
    );
    root.classList.remove('font-scale-sm', 'font-scale-md', 'font-scale-lg');
    root.classList.add(`font-scale-${fontScale}`);
    root.classList.toggle('density-compact', cardDensity === 'compact');
    root.classList.toggle('reduced-motion', reducedMotion);
    root.classList.toggle('accessible-scrollbars', accessibleScrollbars);
  }, [
    themeMode,
    accentColor,
    fontScale,
    cardDensity,
    radiusStyle,
    reducedMotion,
    accessibleScrollbars,
  ]);

  return <>{children}</>;
}
