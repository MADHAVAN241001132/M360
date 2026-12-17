import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  ShieldCheck,
  AlertCircle,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  GraduationCap,
  Briefcase,
  Sparkles,
  CalendarDays,
  Code2,
  Dumbbell,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { envConfig } from '@/lib/env';
import { M360Logo, M360Mark } from '@/components/brand/M360Logo';

const PREVIEW_DIMENSIONS = [
  { label: 'RM Tuition', icon: GraduationCap, accent: 'from-violet-500/20 to-indigo-500/10 border-violet-500/30' },
  { label: 'ZENTRO', icon: Briefcase, accent: 'from-sky-500/20 to-blue-500/10 border-sky-500/30' },
  { label: 'EduSpark', icon: Sparkles, accent: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30' },
  { label: 'Daily Planner', icon: CalendarDays, accent: 'from-purple-500/25 to-violet-500/15 border-purple-400/40' },
  { label: 'Placement', icon: Code2, accent: 'from-amber-500/20 to-orange-500/10 border-amber-500/30' },
  { label: 'Health', icon: Dumbbell, accent: 'from-rose-500/20 to-pink-500/10 border-rose-500/30' },
];

export function LoginPage() {
  const { user, loading, signIn, sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('madhavanraja01@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[#080d1b] text-slate-300">
        <div className="flex flex-col items-center gap-3">
          <M360Mark className="w-12 h-12 animate-pulse" />
          <span className="font-mono text-xs text-slate-400">Verifying M360 session...</span>
        </div>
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
    <div className="min-h-[100dvh] bg-[#080d1b] text-slate-100 relative overflow-hidden flex items-center justify-center p-4 sm:p-8">
      {/* Subtle Cosmic Ambient Glow */}
      <div
        className="pointer-events-none absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-40 -right-40 w-[520px] h-[520px] rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #38bdf8 0%, transparent 70%)' }}
      />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Universe Showcase (Desktop) */}
        <div className="hidden lg:flex lg:col-span-7 flex-col items-center text-center space-y-6 pr-4">
          <div className="relative w-56 h-56 rounded-full border border-violet-400/30 bg-gradient-to-b from-violet-500/20 via-[#0e1629] to-[#080d1b] flex flex-col items-center justify-center shadow-[0_0_80px_rgba(139,92,246,0.25)]">
            <M360Mark className="w-16 h-16 mb-2" />
            <div className="font-display text-2xl font-bold tracking-tight text-white">M360</div>
            <div className="text-[11px] text-violet-200/80">Your Life. In Every Dimension.</div>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-200">One space. Every ambition. Endless possibilities.</p>
            <p className="text-xs text-slate-400">19 interconnected life operating dimensions · Private single-owner PWA</p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 w-full max-w-xl">
            {PREVIEW_DIMENSIONS.map((d) => {
              const Icon = d.icon;
              return (
                <div
                  key={d.label}
                  className={`p-3 rounded-xl border bg-gradient-to-b ${d.accent} backdrop-blur-sm flex flex-col items-center gap-1.5`}
                >
                  <Icon className="w-4 h-4 text-white/90" />
                  <span className="text-[11px] font-medium text-slate-200">{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Sign-In Card */}
        <div className="lg:col-span-5 w-full max-w-md mx-auto rounded-2xl border border-violet-500/25 bg-[#0e1629]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <M360Logo variant="full" size="lg" />
          </div>

          <div className="text-center space-y-1">
            <h1 className="font-display text-2xl font-bold tracking-tight">
              Welcome back, <span className="text-violet-400">Madhavan.</span>
            </h1>
            <p className="text-xs text-slate-400">Your world awaits. Sign in to continue.</p>
          </div>

          {!envConfig.isValid && (
            <div className="p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-xs text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{envConfig.error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Email address</label>
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#15203b]/80 focus-within:border-violet-500">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#15203b]/80 focus-within:border-violet-500">
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-slate-400 hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Owner session</span>
              <button type="button" onClick={handleReset} className="text-violet-400 hover:underline">
                Forgot password?
              </button>
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}
            {info && <p className="text-xs text-emerald-400">{info}</p>}

            <button
              type="submit"
              disabled={submitting || !envConfig.isValid}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-lg shadow-violet-900/40 disabled:opacity-50 transition-all"
            >
              {submitting ? 'Entering Universe...' : 'Enter My Universe'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Private workspace · Owner-only access</span>
          </div>
        </div>
      </div>
    </div>
  );
}
