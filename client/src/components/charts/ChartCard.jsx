import { cn } from '../../lib/utils.js';
import { Icon } from '../../lib/icons.jsx';

export default function ChartCard({ title, subtitle, action, children, height = 280, className, icon, footer }) {
  return (
    <div className={cn('card overflow-hidden', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
        <div className="flex items-start gap-3">
          {icon && (
            <span className="icon-tile h-9 w-9 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
              <Icon name={icon} size={17} />
            </span>
          )}
          <div>
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-white">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      <div className="px-2 pb-4 pt-4 sm:px-4" style={{ height }}>
        {children}
      </div>
      {footer && <div className="border-t border-ink-100 px-5 py-3 dark:border-white/[0.07]">{footer}</div>}
    </div>
  );
}

export function ChartTooltip({ active, payload, label, formatter, labelFormatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-ink-200/80 bg-white px-3.5 py-2.5 shadow-lift dark:border-white/10 dark:bg-[#111a2c]">
      <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-400">
        {labelFormatter ? labelFormatter(label) : label}
      </p>
      <div className="space-y-1">
        {payload.map((item) => (
          <div key={item.dataKey || item.name} className="flex items-center gap-2 text-xs">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color || item.fill }} />
            <span className="capitalize text-ink-500 dark:text-ink-400">{item.name}</span>
            <span className="ml-auto font-semibold text-ink-900 dark:text-white">
              {formatter ? formatter(item.value, item) : item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
