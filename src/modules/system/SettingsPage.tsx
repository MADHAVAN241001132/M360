import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Palette,
  Sparkles,
  Accessibility,
  Shield,
  Database,
  Cpu,
  ArrowUpRight,
} from 'lucide-react';
import {
  useAppStore,
  type ThemeMode,
  type FontScale,
  type CardDensity,
  type RadiusStyle,
} from '@/stores/app-store';
import { SHARED_ENGINES_25 } from '@/engines/engine-registry';
import { M360Logo } from '@/components/brand/M360Logo';

const ACCENT_PRESETS = [
  { name: 'Royal Violet', hex: '#8B5CF6' },
  { name: 'Ocean Blue', hex: '#2563EB' },
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Sunset Amber', hex: '#F59E0B' },
  { name: 'Rose Pink', hex: '#EC4899' },
  { name: 'Cyan', hex: '#06B6D4' },
  { name: 'Monochrome', hex: '#737373' },
];

type SettingsTab = 'appearance' | 'branding' | 'accessibility' | 'privacy' | 'data' | 'engines';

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

  const [tab, setTab] = useState<SettingsTab>('appearance');

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="m360-card p-5 sm:p-6 bg-gradient-to-r from-[var(--m360-surface)] via-[var(--m360-surface-secondary)]/80 to-[var(--m360-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--m360-text-muted)]">
            Settings & Customization
          </div>
          <h2 className="font-display text-2xl font-bold mt-0.5">Make M360 Yours.</h2>
          <p className="text-xs text-[var(--m360-text-muted)] mt-1">
            Personalize your appearance, branding, accessibility, privacy boundaries & PWA behavior.
          </p>
        </div>
        <M360Logo variant="full" size="md" />
      </div>

      {/* Categorized Tab Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto m360-scroll-hidden pb-1">
        {(
          [
            { id: 'appearance', label: 'Appearance', icon: Palette },
            { id: 'branding', label: 'Branding', icon: Sparkles },
            { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
            { id: 'privacy', label: 'AI & Privacy', icon: Shield },
            { id: 'data', label: 'Backup, Sync & Integrations', icon: Database },
            { id: 'engines', label: 'Shared Engines (25)', icon: Cpu },
          ] as Array<{ id: SettingsTab; label: string; icon: typeof Palette }>
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                tab === t.id
                  ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                  : 'border-[var(--m360-border)] bg-[var(--m360-surface)] text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'appearance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="m360-card p-5 space-y-4 lg:col-span-7">
            <h3 className="font-headline text-sm font-semibold">Appearance & Theme (7 Modes)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: 'midnight', label: 'Midnight Navy (#080D1B)' },
                  { id: 'oled', label: 'OLED Monochrome (#000)' },
                  { id: 'sage', label: 'Sage Balance' },
                  { id: 'cosmic', label: 'Cosmic Violet' },
                  { id: 'light', label: 'Premium Light' },
                  { id: 'soft-dark', label: 'Soft Graphite' },
                  { id: 'system', label: 'System Auto' },
                ] as Array<{ id: ThemeMode; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeMode(t.id)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium border text-left transition-colors ${
                    themeMode === t.id
                      ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                      : 'border-[var(--m360-border)] hover:bg-[var(--m360-surface-secondary)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 pt-2">
              <div className="text-xs font-medium text-[var(--m360-text-muted)]">Accent Colour</div>
              <div className="flex flex-wrap gap-2">
                {ACCENT_PRESETS.map((a) => (
                  <button
                    key={a.hex}
                    type="button"
                    onClick={() => setAccentColor(a.hex)}
                    className={`px-3 py-1.5 rounded-xl text-xs border flex items-center gap-1.5 ${
                      accentColor === a.hex ? 'border-[var(--m360-primary)] font-semibold bg-[var(--m360-surface-secondary)]' : 'border-[var(--m360-border)]'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: a.hex }} />
                    {a.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <div className="text-[11px] font-medium text-[var(--m360-text-muted)] mb-1">Card Density</div>
                <div className="flex gap-1.5">
                  {(['comfortable', 'compact'] as CardDensity[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setCardDensity(d)}
                      className={`flex-1 px-2.5 py-1.5 rounded-lg text-xs capitalize border ${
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
                      className={`flex-1 px-2 py-1.5 rounded-lg text-xs capitalize border ${
                        radiusStyle === r ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)]' : 'border-[var(--m360-border)]'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Live Preview Panel */}
          <div className="m360-card p-5 space-y-4 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-sm font-semibold">Live Preview</h3>
              <span className="font-mono text-[10px] uppercase text-[var(--m360-text-muted)]">{themeMode}</span>
            </div>
            <div className="p-4 rounded-xl border border-[var(--m360-border)] bg-[var(--m360-bg)] space-y-3">
              <M360Logo variant="wordmark" size="xs" />
              <div className="p-3 rounded-xl border border-[var(--m360-border)] bg-[var(--m360-surface)] space-y-2">
                <div className="text-xs font-semibold">Dashboard Card Preview</div>
                <div className="h-2 rounded-full bg-[var(--m360-surface-secondary)] overflow-hidden">
                  <div className="h-full w-3/4 rounded-full" style={{ backgroundColor: accentColor }} />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-[var(--m360-text-muted)]">
                  <span>Accent: {accentColor}</span>
                  <span>Density: {cardDensity}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'branding' && (
        <div className="m360-card p-5 space-y-4">
          <h3 className="font-headline text-sm font-semibold">M360 Brand Identity & Monogram Concepts</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { file: '/brand/concept-1.svg', title: 'Concept 1 · Orbital Precision (Active)', desc: '360° open architectural ring enclosing geometric M monogram.' },
              { file: '/brand/concept-2.svg', title: 'Concept 2 · Segmented Horizon', desc: 'Three-arc 360° compass ring framing a bold monoline M.' },
              { file: '/brand/concept-3.svg', title: 'Concept 3 · Compass Aperture', desc: 'Precision cardinal ticks with interlocking architectural M.' },
            ].map((c, idx) => (
              <div
                key={c.file}
                className={`p-4 rounded-xl border flex items-center gap-3 ${
                  idx === 0 ? 'border-[var(--m360-primary)] bg-[var(--m360-surface-secondary)]' : 'border-[var(--m360-border)]'
                }`}
              >
                <img src={c.file} alt={c.title} className="w-12 h-12 rounded-xl shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{c.title}</div>
                  <div className="text-[11px] text-[var(--m360-text-muted)] line-clamp-2">{c.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'accessibility' && (
        <div className="m360-card p-5 space-y-4 max-w-2xl">
          <h3 className="font-headline text-sm font-semibold">Accessibility & Comfort Controls</h3>
          <div className="flex items-center justify-between text-xs">
            <span>Text Size</span>
            <div className="flex gap-1.5">
              {(['sm', 'md', 'lg'] as FontScale[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFontScale(s)}
                  className={`px-3 py-1.5 rounded-lg border uppercase font-mono ${
                    fontScale === s ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)]' : 'border-[var(--m360-border)]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between text-xs cursor-pointer py-1">
            <span>Reduced Motion</span>
            <input type="checkbox" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked)} />
          </label>

          <label className="flex items-center justify-between text-xs cursor-pointer py-1">
            <span>Always Show Subtle Scrollbars</span>
            <input type="checkbox" checked={accessibleScrollbars} onChange={(e) => setAccessibleScrollbars(e.target.checked)} />
          </label>

          <label className="flex items-center justify-between text-xs cursor-pointer py-1">
            <span>Low-Bandwidth Mode</span>
            <input type="checkbox" checked={lowBandwidthMode} onChange={(e) => setLowBandwidthMode(e.target.checked)} />
          </label>
        </div>
      )}

      {tab === 'privacy' && (
        <div className="m360-card p-5 space-y-4 max-w-2xl">
          <h3 className="font-headline text-sm font-semibold">AI Privacy & Security Controls</h3>
          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span>Opt-in Sensitive Offline Cache (Finance / Journal / Medical)</span>
            <input
              type="checkbox"
              checked={sensitiveOfflineCache}
              onChange={(e) => setSensitiveOfflineCache(e.target.checked)}
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <Link to="/ai/privacy" className="p-3 rounded-xl border border-[var(--m360-border)] flex items-center justify-between text-xs hover:bg-[var(--m360-surface-secondary)]">
              <span>AI Privacy Matrix (Levels 0–4)</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link to="/ai/providers" className="p-3 rounded-xl border border-[var(--m360-border)] flex items-center justify-between text-xs hover:bg-[var(--m360-surface-secondary)]">
              <span>AI Providers & Diagnostics</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link to="/system/security" className="p-3 rounded-xl border border-[var(--m360-border)] flex items-center justify-between text-xs hover:bg-[var(--m360-surface-secondary)]">
              <span>Security & Audit Centre</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {tab === 'data' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { title: 'Integration Centre (67)', desc: 'Authorized platform & API status', to: '/system/integrations' },
            { title: 'Reports & Export Studio', desc: 'PDF, Excel, CSV & JSON exports', to: '/system/reports' },
            { title: 'Data, Backup & Recovery', desc: 'Full workspace backup & restore', to: '/system/data' },
            { title: 'Offline & Sync Centre', desc: 'Dexie queue & sync diagnostics', to: '/system/sync' },
            { title: 'Document & Media Centre', desc: 'Private Storage & signed URLs', to: '/system/documents' },
            { title: 'Automation Studio', desc: 'Deterministic cross-module rules', to: '/system/automation' },
          ].map((item) => (
            <Link key={item.to} to={item.to} className="m360-card p-4 flex items-center justify-between gap-3 hover:border-[var(--m360-primary)]/40">
              <div>
                <div className="text-sm font-semibold">{item.title}</div>
                <div className="text-xs text-[var(--m360-text-muted)]">{item.desc}</div>
              </div>
              <ArrowUpRight className="w-4 h-4 shrink-0 text-[var(--m360-text-muted)]" />
            </Link>
          ))}
        </div>
      )}

      {tab === 'engines' && (
        <div className="m360-card p-5 space-y-3">
          <h3 className="font-headline text-sm font-semibold">25 Shared Application Engines</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
            {SHARED_ENGINES_25.map((e) => (
              <div key={e.id} className="p-2.5 rounded-xl border border-[var(--m360-border-subtle)]">
                <div className="font-medium">
                  <span className="font-mono text-[10px] text-[var(--m360-text-muted)] mr-1.5">#{e.id}</span>
                  {e.name}
                </div>
                <div className="text-[11px] text-[var(--m360-text-muted)]">{e.responsibility}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
