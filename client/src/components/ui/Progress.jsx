import { cn } from '../../lib/utils.js';

const tones = {
  brand: 'bg-brand-500',
  teal: 'bg-accent-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  sky: 'bg-sky-500',
  rose: 'bg-rose-500',
  violet: 'bg-violet-500',
};

export default function Progress({ value = 0, tone = 'brand', size = 'md', className, showLabel = false, label }) {
  const width = Math.min(100, Math.max(0, Number(value) || 0));
  const height = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';
  return (
    <div className={cn('w-full', className)}>
      <div className={cn('w-full overflow-hidden rounded-full bg-ink-100 dark:bg-white/10', height)}>
        <div
          className={cn('h-full rounded-full transition-all duration-700 ease-out', tones[tone] || tones.brand)}
          style={{ width: `${width}%` }}
        />
      </div>
      {showLabel && (
        <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-ink-500 dark:text-ink-400">
          <span>{label}</span>
          <span>{width}%</span>
        </div>
      )}
    </div>
  );
}

export function CircularProgress({ value = 0, size = 72, stroke = 7, tone = '#7c5cfc', label, sublabel }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} className="fill-none stroke-ink-100 dark:stroke-white/10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          stroke={tone}
          strokeLinecap="round"
          className="fill-none transition-all duration-700"
          style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-bold text-ink-900 dark:text-white">{label ?? `${Math.round(value)}%`}</span>
        {sublabel && <span className="text-[9px] font-medium uppercase tracking-wide text-ink-400">{sublabel}</span>}
      </div>
    </div>
  );
}
