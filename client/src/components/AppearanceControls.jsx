import { useTheme } from '../context/ThemeContext.jsx';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';

const THEME_MODES = [
  { id: 'light', label: 'Light', icon: 'Sun' },
  { id: 'dark', label: 'Dark', icon: 'Moon' },
  { id: 'system', label: 'System', icon: 'Monitor' },
];

export default function AppearanceControls() {
  const { theme, setTheme, accent, setAccent, accents, accentHex } = useTheme();

  return (
    <div className="space-y-6">
      {/* Theme mode */}
      <div>
        <p className="label">Theme mode</p>
        <div className="grid grid-cols-3 gap-3">
          {THEME_MODES.map((mode) => {
            const active = theme === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setTheme(mode.id)}
                className={cn(
                  'group flex flex-col items-center gap-2 rounded-xl border p-4 transition',
                  active
                    ? 'border-brand-400 bg-brand-50 dark:border-brand-500/40 dark:bg-brand-500/10'
                    : 'border-ink-200 bg-white hover:border-brand-200 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-brand-500/30'
                )}
              >
                <span
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl transition',
                    active ? 'bg-brand-500 text-white' : 'bg-ink-100 text-ink-500 dark:bg-white/10 dark:text-ink-300'
                  )}
                >
                  <Icon name={mode.icon} size={18} />
                </span>
                <span className={cn('text-xs font-semibold', active ? 'text-brand-700 dark:text-brand-200' : 'text-ink-600 dark:text-ink-300')}>
                  {mode.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent color */}
      <div>
        <div className="flex items-center justify-between">
          <p className="label mb-0">Accent color</p>
          <span className="font-mono text-[11px] uppercase text-ink-400">{accentHex}</span>
        </div>
        <div className="mt-2 grid grid-cols-6 gap-2.5 sm:grid-cols-8 lg:grid-cols-12">
          {accents.map((option) => {
            const active = accent === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setAccent(option.id)}
                title={option.label}
                aria-label={option.label}
                aria-pressed={active}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full transition hover:scale-110',
                  active && 'ring-2 ring-brand-400 ring-offset-2 ring-offset-white dark:ring-offset-[#0d1424]'
                )}
                style={{ backgroundColor: option.hex }}
              >
                {active && <Icon name="Check" size={15} className="text-white" strokeWidth={3} />}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-ink-400">Applied across the app — header, buttons, navigation and highlights.</p>
      </div>

      {/* Live preview */}
      <div className="rounded-xl border border-ink-200 p-3 dark:border-white/10">
        <div className="flex items-center justify-between rounded-lg bg-gradient-to-r from-brand-500 to-brand-600 px-4 py-2.5 text-white">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <Icon name="Sparkles" size={15} /> Live preview
          </span>
          <span className="rounded-md bg-white/20 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide">Header</span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <span className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white">Primary button</span>
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">Badge</span>
          <span className="text-sm font-semibold text-brand-600 dark:text-brand-300">Accent text</span>
          <span className="flex h-1.5 w-16 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10">
            <span className="h-full w-3/4 rounded-full bg-brand-500" />
          </span>
        </div>
      </div>
    </div>
  );
}
