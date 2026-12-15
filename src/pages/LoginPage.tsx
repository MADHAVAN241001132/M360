import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Lock, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { envConfig } from '@/lib/env';
import { M360Logo } from '@/components/brand/M360Logo';

export function LoginPage() {
  const { user, loading, signIn, sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('madhavanraja01@gmail.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--m360-bg)] text-[var(--m360-text)]">
        <span className="font-mono text-xs text-[var(--m360-text-muted)]">Verifying M360 session...</span>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    const res = await signIn(email.trim(), password);
    setSubmitting(false);
    if (res.error) setError(res.error);
  };

  const handleReset = async () => {
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError('Enter your owner email first.');
      return;
    }
    const res = await sendPasswordReset(email.trim());
    if (res.error) setError(res.error);
    else setInfo('Password reset link sent to your email.');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--m360-bg)] text-[var(--m360-text)]">
      <div className="m360-card w-full max-w-md p-6 sm:p-8 space-y-6">
        <M360Logo variant="full" size="lg" />

        <div className="p-3 rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-[var(--m360-success)]" />
          <p className="text-xs text-[var(--m360-text-muted)]">
            Private single-owner operating system for <strong className="text-[var(--m360-text)]">Madhavan</strong>. Public registration is disabled.
          </p>
        </div>

        {!envConfig.isValid && (
          <div className="p-3 rounded-lg border border-[var(--m360-error)] text-xs text-[var(--m360-error)] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{envConfig.error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">
              Owner Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter owner password"
              className="w-full px-3 py-2.5 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] outline-none"
            />
          </div>

          {error && <p className="text-xs text-[var(--m360-error)]">{error}</p>}
          {info && <p className="text-xs text-[var(--m360-success)]">{info}</p>}

          <button
            type="submit"
            disabled={submitting || !envConfig.isValid}
            className="w-full py-2.5 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Lock className="w-4 h-4" />
            {submitting ? 'Authenticating...' : 'Sign In to M360'}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-[var(--m360-text-muted)] pt-2 border-t border-[var(--m360-border)]">
          <button type="button" onClick={handleReset} className="hover:underline">
            Reset password
          </button>
          <span className="font-mono text-[11px]">Supabase RLS Active</span>
        </div>
      </div>
    </div>
  );
}
