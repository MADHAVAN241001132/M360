import { useAppStore, type ThemeMode, type FontScale, type CardDensity, type RadiusStyle } from '@/stores/app-store';
import { SHARED_ENGINES_25 } from '@/engines/engine-registry';
import { M360Logo } from '@/components/brand/M360Logo';

const ACCENT_PRESETS = [
  { name: 'Blue', hex: '#2563EB' },
  { name: 'Purple', hex: '#8B5CF6' },
  { name: 'Green', hex: '#10B981' },
  { name: 'Amber', hex: '#F59E0B' },
  { name: 'Pink', hex: '#EC4899' },
  { name: 'Cyan', hex: '#06B6D4' },
  { name: 'Neutral', hex: '#737373' },
];

export function SettingsPage() {
  const {
    themeMode,
    setThemeMode,
    accentColor,
    setAccentColor,
    fontScale,
    setFontScale,
    cardDensity,
    setCardDensity,
    radiusStyle,
    setRadiusStyle,
    reducedMotion,
    setReducedMotion,
    accessibleScrollbars,
    setAccessibleScrollbars,
    lowBandwidthMode,
    setLowBandwidthMode,
    sensitiveOfflineCache,
    setSensitiveOfflineCache,
  } = useAppStore();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-headline text-xl font-semibold">System Settings & PWA</h2>
        <p className="text-xs text-[var(--m360-text-muted)]">
          Monochrome Intelligence appearance, accessibility, offline privacy & 25 shared engine diagnostics
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="m360-card p-5 space-y-4">
          <h3 className="font-headline text-sm font-semibold">Appearance (7 Themes + Custom)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(
              [
                { id: 'oled', label: 'OLED Monochrome' },
                { id: 'midnight', label: 'Midnight Intelligence' },
                { id: 'sage', label: 'Sage Balance' },
                { id: 'cosmic', label: 'Cosmic Violet' },
                { id: 'light', label: 'Premium Light' },
                { id: 'soft-dark', label: 'Soft Graphite' },
                { id: 'system', label: 'System Appearance' },
              ] as Array<{ id: ThemeMode; label: string }>
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setThemeMode(t.id)}
                className={`px-3 py-2 rounded-lg text-xs font-medium border text-left ${
                  themeMode === t.id
                    ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                    : 'border-[var(--m360-border)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <div className="text-[11px] font-medium text-[var(--m360-text-muted)] mb-1">Card Density</div>
              <div className="flex gap-1.5">
                {(['comfortable', 'compact'] as CardDensity[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCardDensity(d)}
                    className={`flex-1 px-2.5 py-1.5 rounded text-xs capitalize border ${
                      cardDensity === d ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)]' : 'border-[var(--m360-border)]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-[var(--m360-text-muted)] mb-1">Corner Radius</div>
              <div className="flex gap-1.5">
                {(['sharp', 'rounded', 'pill'] as RadiusStyle[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRadiusStyle(r)}
                    className={`flex-1 px-2 py-1.5 rounded text-xs capitalize border ${
                      radiusStyle === r ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)]' : 'border-[var(--m360-border)]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="text-xs font-medium text-[var(--m360-text-muted)]">Accent Colour</div>
            <div className="flex flex-wrap gap-2">
              {ACCENT_PRESETS.map((a) => (
                <button
                  key={a.hex}
                  type="button"
                  onClick={() => setAccentColor(a.hex)}
                  className={`px-2.5 py-1 rounded text-xs border flex items-center gap-1.5 ${
                    accentColor === a.hex ? 'border-[var(--m360-primary)] font-semibold' : 'border-[var(--m360-border)]'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: a.hex }} />
                  {a.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="m360-card p-5 space-y-4">
          <h3 className="font-headline text-sm font-semibold">Accessibility & Offline Controls</h3>

          <div className="flex items-center justify-between text-xs">
            <span>Text Size</span>
            <div className="flex gap-1.5">
              {(['sm', 'md', 'lg'] as FontScale[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFontScale(s)}
                  className={`px-2.5 py-1 rounded border uppercase font-mono ${
                    fontScale === s ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)]' : 'border-[var(--m360-border)]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span>Reduced Motion</span>
            <input type="checkbox" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked)} />
          </label>

          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span>Always Show Subtle Scrollbars (Accessibility)</span>
            <input
              type="checkbox"
              checked={accessibleScrollbars}
              onChange={(e) => setAccessibleScrollbars(e.target.checked)}
            />
          </label>

          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span>Low-Bandwidth Mode</span>
            <input type="checkbox" checked={lowBandwidthMode} onChange={(e) => setLowBandwidthMode(e.target.checked)} />
          </label>

          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span>Opt-in Sensitive Offline Cache (Finance/Journal/Medical)</span>
            <input
              type="checkbox"
              checked={sensitiveOfflineCache}
              onChange={(e) => setSensitiveOfflineCache(e.target.checked)}
            />
          </label>
        </div>
      </div>

      <div className="m360-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-headline text-sm font-semibold">M360 Brand Identity & Monogram System</h3>
            <p className="text-xs text-[var(--m360-text-muted)]">
              Original geometric M+360 monogram concepts. Concept 1 (Orbital Precision) is the active system baseline.
            </p>
          </div>
          <M360Logo variant="full" size="md" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { file: '/brand/concept-1.svg', title: 'Concept 1 · Orbital Precision (Active)', desc: '360° open architectural ring enclosing geometric M monogram.' },
            { file: '/brand/concept-2.svg', title: 'Concept 2 · Segmented Horizon', desc: 'Three-arc 360° compass ring framing a bold monoline M.' },
            { file: '/brand/concept-3.svg', title: 'Concept 3 · Compass Aperture', desc: 'Precision cardinal ticks with interlocking architectural M.' },
          ].map((c, idx) => (
            <div
              key={c.file}
              className={`p-3 rounded-lg border flex items-center gap-3 ${
                idx === 0 ? 'border-[var(--m360-primary)] bg-[var(--m360-surface-secondary)]' : 'border-[var(--m360-border)]'
              }`}
            >
              <img src={c.file} alt={c.title} className="w-11 h-11 rounded-lg shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">{c.title}</div>
                <div className="text-[11px] text-[var(--m360-text-muted)] line-clamp-2">{c.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="m360-card p-5 space-y-3">
        <h3 className="font-headline text-sm font-semibold">25 Shared Application Engines</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
          {SHARED_ENGINES_25.map((e) => (
            <div key={e.id} className="p-2.5 rounded border border-[var(--m360-border-subtle)]">
              <div className="font-medium">
                <span className="font-mono text-[10px] text-[var(--m360-text-muted)] mr-1.5">#{e.id}</span>
                {e.name}
              </div>
              <div className="text-[11px] text-[var(--m360-text-muted)]">{e.responsibility}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
