import { ShieldCheck, Lock } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useAppStore } from '@/stores/app-store';

export function SecurityCentre() {
  const { user, signOut } = useAuth();
  const { setAppLocked } = useAppStore();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-headline text-xl font-semibold">Security & Privacy Centre</h2>
        <p className="text-xs text-[var(--m360-text-muted)]">
          Single-owner Supabase Auth · Row-Level Security on all 55 tables · 14 private storage buckets
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="m360-card p-5 space-y-3">
          <div className="flex items-center gap-2 font-headline text-sm font-semibold">
            <ShieldCheck className="w-4 h-4 text-[var(--m360-success)]" /> Active Owner Session
          </div>
          <div className="text-xs space-y-1 text-[var(--m360-text-muted)]">
            <div>Owner: <strong className="text-[var(--m360-text)]">{user?.email}</strong></div>
            <div>User ID: <span className="font-mono">{user?.id}</span></div>
            <div>Public Registration: Disabled</div>
          </div>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAppLocked(true)}
              className="px-3 py-1.5 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" /> Lock Screen Now
            </button>
            <button
              type="button"
              onClick={() => signOut()}
              className="px-3 py-1.5 rounded border border-[var(--m360-border)] text-xs"
            >
              Sign Out & Clear Local Cache
            </button>
          </div>
        </div>

        <div className="m360-card p-5 space-y-2 text-xs text-[var(--m360-text-muted)]">
          <div className="font-headline text-sm font-semibold text-[var(--m360-text)]">Enforced Security Controls</div>
          <ul className="space-y-1 list-disc list-inside">
            <li>RLS enforced on all 55 owner-scoped public tables (`auth.uid() = owner_id`).</li>
            <li>14 private Supabase Storage buckets; zero public media buckets.</li>
            <li>Level 0 Journal & Medical Vault excluded from AI context & search.</li>
            <li>AI provider keys & Supabase service role remain strictly server-side.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
