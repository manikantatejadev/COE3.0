import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../lib/api.js';
import { Icon, LogoMark } from '../lib/icons.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Button from '../components/ui/Button.jsx';
import { Field, Input } from '../components/ui/Input.jsx';
import { cn } from '../lib/utils.js';

const features = [
  { icon: 'Sparkles', title: 'One connected workspace', text: 'Attendance, leave, payroll, hiring and performance — together at last.' },
  { icon: 'ShieldCheck', title: 'Role-aware by design', text: 'Every persona sees exactly what they need, nothing they do not.' },
  { icon: 'Zap', title: 'Built for real teams', text: 'Approvals, timesheets and people ops that feel effortless.' },
];

export default function Login() {
  const { login, loginAs, isAuthenticated, booting } = useAuth();
  const { theme, toggle } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('aarav.sharma@coe3.com');
  const [password, setPassword] = useState('demo123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [accounts, setAccounts] = useState([]);
  const [switching, setSwitching] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/auth/demo-accounts')
      .then((data) => {
        if (!cancelled) setAccounts(data.accounts || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!booting && isAuthenticated) {
    return <Navigate to={location.state?.from || '/'} replace />;
  }

  const go = () => navigate(location.state?.from || '/', { replace: true });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`, 'Signed in');
      go();
    } catch (err) {
      setError(err.message || 'Could not sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (account) => {
    setError('');
    setSwitching(account.employeeId);
    try {
      const user = await loginAs(account.employeeId);
      toast.success(`Exploring as ${user.name} · ${account.role}`, 'Demo role loaded');
      go();
    } catch (err) {
      setError(err.message || 'Could not load this demo account.');
    } finally {
      setSwitching(null);
    }
  };

  return (
    <div className="relative min-h-screen bg-ink-50 dark:bg-[#070b14] lg:grid lg:grid-cols-[1.05fr_1fr]">
      <button
        onClick={toggle}
        className="absolute right-4 top-4 z-20 rounded-xl border border-white/20 bg-white/10 p-2.5 text-white backdrop-blur-xl transition hover:bg-white/20 lg:right-6 lg:top-6"
        aria-label="Toggle theme"
      >
        <Icon name={theme === 'dark' ? 'Sun' : 'Moon'} size={18} />
      </button>

      {/* Brand panel */}
      <section className="relative hidden overflow-hidden bg-[#0b0f1c] p-12 text-white lg:flex lg:flex-col">
        <div className="mesh-panel absolute inset-0 opacity-70" />
        <div className="grid-lines absolute inset-0 opacity-40" />
        <div className="absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-brand-500/30 blur-[100px]" />
        <div className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-accent-500/20 blur-[100px]" />

        <div className="relative z-10 flex items-center gap-3">
          <LogoMark size={44} />
          <div>
            <p className="font-display text-2xl font-extrabold tracking-tight">
              COE<span className="bg-gradient-to-r from-brand-300 to-accent-300 bg-clip-text text-transparent">3.0</span>
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">People Operations</p>
          </div>
        </div>

        <div className="relative z-10 mt-auto max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white/80 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-400" /> The modern HR operating system
          </span>
          <h1 className="mt-6 font-display text-[42px] font-extrabold leading-[1.08] tracking-tight text-balance">
            Every people operation. <span className="bg-gradient-to-r from-brand-300 via-brand-200 to-accent-300 bg-clip-text text-transparent">One calm workspace.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/65">
            COE3.0 brings attendance, leave, payroll, hiring, performance and everything in between into a single,
            beautifully simple experience your whole company will actually enjoy using.
          </p>

          <div className="mt-8 space-y-3">
            {features.map((feature) => (
              <div key={feature.title} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 backdrop-blur-sm">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent-300">
                  <Icon name={feature.icon} size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold">{feature.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-white/55">{feature.text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center gap-8 border-t border-white/10 pt-6">
            <div>
              <p className="font-display text-2xl font-bold">31</p>
              <p className="text-[11px] font-medium uppercase tracking-wide text-white/45">Employees</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold">22</p>
              <p className="text-[11px] font-medium uppercase tracking-wide text-white/45">Modules</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold">99.98%</p>
              <p className="text-[11px] font-medium uppercase tracking-wide text-white/45">Uptime</p>
            </div>
            <div className="ml-auto flex -space-x-2">
              {['Aarav Sharma', 'Priya Menon', 'Rahul Verma', 'Sneha Iyer'].map((name) => (
                <Avatar key={name} name={name} size="sm" ring />
              ))}
            </div>
          </div>
        </div>

        <p className="relative z-10 mt-10 text-[11px] text-white/35">
          Demo environment · in-memory data · no database required. Prisma schema ready for production.
        </p>
      </section>

      {/* Form panel */}
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:min-h-0 lg:py-12">
        <div className="w-full max-w-md animate-fadeUp">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <LogoMark size={42} />
            <div>
              <p className="font-display text-xl font-extrabold tracking-tight text-ink-900 dark:text-white">
                COE<span className="gradient-text">3.0</span>
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-400">People Operations</p>
            </div>
          </div>

          <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink-900 dark:text-white">Welcome back</h2>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
            Sign in to your COE3.0 workspace. Use any demo account below to explore instantly.
          </p>

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-200">
              <Icon name="CircleAlert" size={17} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field label="Work email">
              <div className="relative">
                <Icon name="Mail" size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@coe3.com"
                  className="pl-10"
                  autoComplete="email"
                  required
                />
              </div>
            </Field>
            <Field label="Password" hint="Demo password: demo123">
              <div className="relative">
                <Icon name="Lock" size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="demo123"
                  className="pl-10 pr-11"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-ink-600 dark:hover:bg-white/10"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPassword ? 'EyeOff' : 'Eye'} size={16} />
                </button>
              </div>
            </Field>
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 font-medium text-ink-500 dark:text-ink-400">
                <input type="checkbox" defaultChecked className="h-3.5 w-3.5 rounded border-ink-300 accent-brand-600" />
                Keep me signed in
              </label>
              <span className="font-semibold text-brand-600 dark:text-brand-300">Forgot password?</span>
            </div>
            <Button type="submit" loading={loading} className="w-full" size="lg">
              <Icon name="LogIn" size={16} />
              Sign in to COE3.0
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-ink-200 dark:bg-white/10" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-400">Or explore a demo role</span>
            <span className="h-px flex-1 bg-ink-200 dark:bg-white/10" />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {accounts.map((account) => (
              <button
                key={account.employeeId}
                onClick={() => quickLogin(account)}
                disabled={Boolean(switching)}
                className={cn(
                  'group flex items-center gap-2.5 rounded-xl border border-ink-200/80 bg-white p-2.5 text-left transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-brand-500/40',
                  switching === account.employeeId && 'border-brand-400 ring-2 ring-brand-500/20'
                )}
              >
                <Avatar name={account.employee?.name || account.email} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-ink-900 dark:text-white">{account.employee?.name}</span>
                  <span className="block truncate text-[10px] font-medium text-ink-500 dark:text-ink-400">{account.role}</span>
                </span>
                {switching === account.employeeId ? (
                  <Icon name="Loader2" size={14} className="animate-spin text-brand-500" />
                ) : (
                  <Icon name="ArrowUpRight" size={14} className="text-ink-300 transition group-hover:text-brand-500" />
                )}
              </button>
            ))}
          </div>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-ink-400">
            By signing in you agree to the COE3.0 demo terms. This environment uses synthetic data only.
            <br />
            <span className="font-semibold text-ink-500 dark:text-ink-400">COE3.0 · v1.0 · Built with React, Node & Prisma</span>
          </p>
        </div>
      </section>
    </div>
  );
}
