import { cn } from '../../lib/utils.js';
import { Icon } from '../../lib/icons.jsx';

export function Card({ className, children, hover = false, ...props }) {
  return (
    <div className={cn('card', hover && 'card-hover', className)} {...props}>
      {children}
    </div>
  );
}

export function SectionCard({ title, subtitle, action, children, className, bodyClassName, icon }) {
  return (
    <Card className={cn('overflow-hidden', className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink-100 px-5 py-4 dark:border-white/[0.06] sm:px-6">
          <div className="flex items-start gap-3">
            {icon && (
              <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                <Icon name={icon} size={18} />
              </span>
            )}
            <div>
              <h3 className="font-display text-base font-semibold text-ink-900 dark:text-white">{title}</h3>
              {subtitle && <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{subtitle}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      <div className={cn('p-5 sm:p-6', bodyClassName)}>{children}</div>
    </Card>
  );
}

export function MiniCard({ label, value, icon, tone = 'brand', className }) {
  return (
    <div className={cn('surface flex items-center gap-3 p-3.5', className)}>
      <span className="icon-tile h-9 w-9 bg-white text-brand-500 shadow-sm dark:bg-white/10 dark:text-brand-300">
        <Icon name={icon} size={17} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-ink-400">{label}</p>
        <p className="truncate text-sm font-bold text-ink-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}
