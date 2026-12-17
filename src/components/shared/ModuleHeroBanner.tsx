import type { ReactNode } from 'react';
import { Shield } from 'lucide-react';

interface ModuleHeroBannerProps {
  badge: string;
  title: string;
  subtitle: string;
  accentHex?: string;
  privacyLevel?: number;
  actions?: ReactNode;
}

export function ModuleHeroBanner({
  badge,
  title,
  subtitle,
  accentHex = '#8B5CF6',
  privacyLevel,
  actions,
}: ModuleHeroBannerProps) {
  return (
    <div
      className="m360-card p-5 sm:p-6 relative overflow-hidden"
      style={{
        background: `linear-gradient(125deg, var(--m360-surface) 0%, var(--m360-surface-secondary) 60%, ${accentHex}1f 100%)`,
      }}
    >
      <div
        className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full opacity-20 blur-2xl"
        style={{ background: accentHex }}
      />
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold border"
              style={{ borderColor: `${accentHex}55`, color: accentHex, backgroundColor: `${accentHex}15` }}
            >
              {badge}
            </span>
            {privacyLevel !== undefined && (
              <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border border-[var(--m360-border)] text-[var(--m360-text-muted)]">
                <Shield className="w-2.5 h-2.5" /> Level {privacyLevel}
              </span>
            )}
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight truncate">{title}</h2>
          <p className="text-xs text-[var(--m360-text-muted)] max-w-2xl">{subtitle}</p>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
      </div>
    </div>
  );
}
