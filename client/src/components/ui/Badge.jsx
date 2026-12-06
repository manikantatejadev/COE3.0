import { cn } from '../../lib/utils.js';

const tones = {
  brand: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200/60 dark:bg-brand-500/15 dark:text-brand-200 dark:ring-brand-500/20',
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60 dark:bg-emerald-500/15 dark:text-emerald-200 dark:ring-emerald-500/20',
  warning: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/60 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-500/20',
  danger: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/60 dark:bg-rose-500/15 dark:text-rose-200 dark:ring-rose-500/20',
  info: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/60 dark:bg-sky-500/15 dark:text-sky-200 dark:ring-sky-500/20',
  neutral: 'bg-ink-100 text-ink-600 ring-1 ring-ink-200/60 dark:bg-white/[0.07] dark:text-ink-300 dark:ring-white/10',
  violet: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200/60 dark:bg-violet-500/15 dark:text-violet-200 dark:ring-violet-500/20',
};

const dots = {
  brand: 'bg-brand-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  info: 'bg-sky-500',
  neutral: 'bg-ink-400',
  violet: 'bg-violet-500',
};

export default function Badge({ tone = 'neutral', dot = false, className, children, pulse = false }) {
  return (
    <span className={cn('badge', tones[tone] || tones.neutral, className)}>
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dots[tone] || dots.neutral, pulse && 'animate-pulseSoft')} />}
      {children}
    </span>
  );
}
