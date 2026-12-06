import { cn } from '../../lib/utils.js';
import { toneClasses } from '../../lib/constants.js';
import { Icon } from '../../lib/icons.jsx';

export default function StatCard({ label, value, hint, icon = 'Activity', tone = 'brand', trend, trendUp, onClick, className, suffix }) {
  const colors = toneClasses[tone] || toneClasses.brand;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'card card-pad group relative overflow-hidden text-left transition-all duration-300',
        onClick && 'hover:-translate-y-0.5 hover:shadow-lift',
        className
      )}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-500/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-ink-400">{label}</p>
          <p className="mt-2 bg-gradient-to-br from-ink-900 via-ink-800 to-ink-500 bg-clip-text font-display text-[26px] font-bold tracking-tight text-transparent dark:from-white dark:via-white dark:to-ink-300">
            {value}
            {suffix && <span className="ml-1 text-sm font-medium text-ink-400">{suffix}</span>}
          </p>
        </div>
        <span className={cn('icon-tile !h-11 !w-11 shadow-[0_10px_24px_-12px_rgb(var(--brand-500)/0.5)] transition-transform duration-300 group-hover:scale-105', colors.bg, colors.text)}>
          <Icon name={icon} size={20} />
        </span>
      </div>
      <div className="mt-3 flex items-center gap-2">
        {trend !== undefined && (
          <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold', trendUp === false ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300')}>
            <Icon name={trendUp === false ? 'TrendingDown' : 'TrendingUp'} size={11} />
            {trend}
          </span>
        )}
        {hint && <p className="truncate text-[11px] font-medium text-ink-400 dark:text-ink-500">{hint}</p>}
      </div>
      <span className={cn('pointer-events-none absolute -bottom-8 -right-8 h-24 w-24 rounded-full opacity-[0.07] blur-2xl transition-opacity group-hover:opacity-[0.14]', colors.solid)} />
    </button>
  );
}
