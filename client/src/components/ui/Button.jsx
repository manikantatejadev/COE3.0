import { cn } from '../../lib/utils.js';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  outline: 'btn-outline',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
  success: 'btn-success',
  link: 'px-0 py-0 text-brand-600 hover:text-brand-700 dark:text-brand-300',
};

const sizes = {
  xs: 'px-2.5 py-1.5 text-xs rounded-lg gap-1.5',
  sm: 'px-3 py-2 text-xs rounded-lg gap-1.5',
  md: '',
  lg: 'px-5 py-3 text-sm rounded-xl',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  loading = false,
  icon: IconComponent,
  iconRight: IconRight,
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn('btn', variants[variant], sizes[size], className)}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : IconComponent ? <IconComponent size={16} /> : null}
      {children}
      {IconRight ? <IconRight size={16} /> : null}
    </button>
  );
}
