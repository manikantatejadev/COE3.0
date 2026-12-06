import { cn } from '../../lib/utils.js';
import { Icon } from '../../lib/icons.jsx';

export function Tabs({ tabs = [], value, onChange, variant = 'pills', className, size = 'md' }) {
  if (variant === 'underline') {
    return (
      <div className={cn('scrollbar-thin flex gap-1 overflow-x-auto border-b border-ink-100 dark:border-white/[0.07]', className)}>
        {tabs.map((tab) => {
          const active = value === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChange?.(tab.id)}
              className={cn(
                'relative flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-semibold transition',
                active ? 'text-brand-600 dark:text-brand-300' : 'text-ink-500 hover:text-ink-800 dark:text-ink-400 dark:hover:text-white'
              )}
            >
              {tab.icon && <Icon name={tab.icon} size={16} />}
              {tab.label}
              {tab.count !== undefined && (
                <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-bold', active ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200' : 'bg-ink-100 text-ink-500 dark:bg-white/10 dark:text-ink-400')}>
                  {tab.count}
                </span>
              )}
              {active && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-500" />}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn('scrollbar-thin inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-ink-100/80 p-1 dark:bg-white/[0.05]', className)}>
      {tabs.map((tab) => {
        const active = value === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange?.(tab.id)}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-lg font-semibold transition',
              size === 'sm' ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs',
              active
                ? 'bg-white text-ink-900 shadow-sm dark:bg-[#1a2438] dark:text-white'
                : 'text-ink-500 hover:text-ink-800 dark:text-ink-400 dark:hover:text-white'
            )}
          >
            {tab.icon && <Icon name={tab.icon} size={14} />}
            {tab.label}
            {tab.count !== undefined && (
              <span className={cn('rounded-full px-1.5 text-[10px] font-bold', active ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200' : 'bg-ink-200/70 text-ink-500 dark:bg-white/10')}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
