import { cn } from '../../lib/utils.js';

export default function PageHeader({ eyebrow, title, subtitle, actions, children, className, breadcrumb }) {
  return (
    <div className={cn('mb-6 flex flex-wrap items-start justify-between gap-4 animate-fadeUp', className)}>
      <div className="min-w-0">
        {breadcrumb && <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-ink-400">{breadcrumb}</div>}
        {eyebrow && (
          <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-brand-200/60 bg-brand-50/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-600 backdrop-blur dark:border-brand-500/25 dark:bg-brand-500/10 dark:text-brand-200">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500 shadow-[0_0_8px_rgb(var(--brand-500))]" />
            {eyebrow}
          </span>
        )}
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle max-w-2xl">{subtitle}</p>}
        {children}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
