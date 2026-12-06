import { cn } from '../../lib/utils.js';

export function Field({ label, hint, error, required, children, className }) {
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label className="label">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-rose-500">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-ink-400 dark:text-ink-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }) {
  return <input className={cn('input', className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <select className={cn('select', className)} {...props}>
      {children}
    </select>
  );
}

export function Textarea({ className, ...props }) {
  return <textarea className={cn('textarea', className)} {...props} />;
}

export function Checkbox({ label, className, ...props }) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-2.5 text-sm text-ink-600 dark:text-ink-300', className)}>
      <input
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-ink-300 text-brand-600 accent-brand-600 focus:ring-brand-500"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}

export function Radio({ label, className, ...props }) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-2.5 text-sm text-ink-600 dark:text-ink-300', className)}>
      <input type="radio" className="h-4 w-4 border-ink-300 text-brand-600 accent-brand-600 focus:ring-brand-500" {...props} />
      <span>{label}</span>
    </label>
  );
}
