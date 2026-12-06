import { cn } from '../lib/utils.js';
import { statusTone } from '../lib/constants.js';
import { Icon } from '../lib/icons.jsx';
import Badge from './ui/Badge.jsx';
import StatCard from './ui/StatCard.jsx';
import Avatar from './ui/Avatar.jsx';
import { ErrorState, SkeletonPage } from './ui/Skeleton.jsx';
import { formatDateTime, relativeTime } from '../lib/format.js';

export function DataState({ loading, error, retry, children, skeleton }) {
  if (loading) return skeleton || <SkeletonPage />;
  if (error) return <ErrorState message={error.message} onRetry={retry} />;
  return children;
}

export function StatGrid({ stats = [], cols = 'sm:grid-cols-2 xl:grid-cols-4', onSelect }) {
  return (
    <div className={cn('grid gap-4', cols)}>
      {stats.map((stat) => (
        <StatCard
          key={stat.label}
          label={stat.label}
          value={stat.value}
          hint={stat.hint}
          icon={stat.icon}
          tone={stat.tone}
          trend={stat.trend}
          trendUp={stat.trendUp}
          onClick={stat.onClick || (onSelect && stat.href ? () => onSelect(stat.href) : undefined)}
        />
      ))}
    </div>
  );
}

export function StatusBadge({ status, dot = true, className }) {
  if (!status) return null;
  return (
    <Badge tone={statusTone(status)} dot={dot} className={className}>
      {status}
    </Badge>
  );
}

export function InfoRow({ label, value, icon, mono = false, className, children }) {
  return (
    <div className={cn('flex items-start justify-between gap-4 py-2.5', className)}>
      <span className="flex items-center gap-2 text-xs font-medium text-ink-500 dark:text-ink-400">
        {icon && <Icon name={icon} size={14} className="text-ink-400" />}
        {label}
      </span>
      <span className={cn('text-right text-sm font-semibold text-ink-900 dark:text-white', mono && 'font-mono text-xs')}>
        {children || value || '—'}
      </span>
    </div>
  );
}

export function PersonLine({ name, subtitle, right, size = 'md', onClick, className, avatar = true }) {
  const content = (
    <>
      {avatar && <Avatar name={name || '?'} size={size} />}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink-900 dark:text-white">{name}</span>
        {subtitle && <span className="block truncate text-[11px] text-ink-500 dark:text-ink-400">{subtitle}</span>}
      </span>
      {right}
    </>
  );
  if (onClick) {
    return (
      <button onClick={onClick} className={cn('flex w-full items-center gap-3 rounded-xl px-1.5 py-1.5 text-left transition hover:bg-ink-50 dark:hover:bg-white/[0.05]', className)}>
        {content}
      </button>
    );
  }
  return <div className={cn('flex items-center gap-3', className)}>{content}</div>;
}

export function Timeline({ items = [], className }) {
  if (!items.length) return <p className="text-sm text-ink-400">No activity yet.</p>;
  return (
    <ol className={cn('relative space-y-4 border-l border-ink-200 pl-5 dark:border-white/10', className)}>
      {items.map((item, index) => (
        <li key={`${item.action}-${index}`} className="relative">
          <span className={cn('absolute -left-[26px] top-1 h-3 w-3 rounded-full border-2 border-white dark:border-[#0d1424]', index === 0 ? 'bg-brand-500' : 'bg-ink-300 dark:bg-white/25')} />
          <p className="text-sm font-semibold text-ink-900 dark:text-white">{item.action}</p>
          <p className="mt-0.5 text-[11px] text-ink-500 dark:text-ink-400">
            {item.by} · {item.at ? formatDateTime(item.at) : ''}
          </p>
          {item.note && <p className="mt-1 rounded-lg bg-ink-50 px-2.5 py-1.5 text-xs text-ink-600 dark:bg-white/[0.04] dark:text-ink-300">{item.note}</p>}
        </li>
      ))}
    </ol>
  );
}

export function ActivityLine({ icon = 'Activity', title, subtitle, meta, tone = 'brand', onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick} className={cn('flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left transition', onClick && 'hover:bg-ink-50 dark:hover:bg-white/[0.04]')}>
      <span className="icon-tile h-9 w-9 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
        <Icon name={icon} size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink-900 dark:text-white">{title}</span>
        {subtitle && <span className="mt-0.5 block text-xs leading-relaxed text-ink-500 dark:text-ink-400">{subtitle}</span>}
      </span>
      {meta && <span className="shrink-0 text-[11px] font-medium text-ink-400">{meta}</span>}
    </Tag>
  );
}

export function Notice({ icon = 'Info', title, children, tone = 'brand', action, className }) {
  const tones = {
    brand: 'border-brand-200/70 bg-brand-50/70 text-brand-800 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-100',
    warning: 'border-amber-200/70 bg-amber-50/70 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100',
    success: 'border-emerald-200/70 bg-emerald-50/70 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-100',
    danger: 'border-rose-200/70 bg-rose-50/70 text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-100',
  };
  return (
    <div className={cn('flex items-start gap-3 rounded-xl border px-4 py-3', tones[tone], className)}>
      <Icon name={icon} size={17} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        {title && <p className="text-sm font-semibold">{title}</p>}
        <div className="text-xs leading-relaxed opacity-90">{children}</div>
      </div>
      {action}
    </div>
  );
}

export function RelativeTime({ value }) {
  return <span title={formatDateTime(value)}>{relativeTime(value)}</span>;
}

export function FilterBar({ children, className }) {
  return <div className={cn('flex flex-wrap items-center gap-2.5', className)}>{children}</div>;
}
