import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils.js';

const sizes = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export default function Drawer({ open, onClose, title, subtitle, children, footer, size = 'lg', className }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[90] flex justify-end">
      <div className="absolute inset-0 bg-ink-950/45 backdrop-blur-sm animate-fadeIn" onClick={onClose} />
      <aside
        className={cn(
          'relative flex h-full w-full flex-col border-l border-ink-200/70 bg-white shadow-lift animate-[slideIn_0.28s_cubic-bezier(0.22,1,0.36,1)] dark:border-white/10 dark:bg-[#0d1424]',
          sizes[size],
          className
        )}
        style={{ animation: 'slideIn 0.28s cubic-bezier(0.22, 1, 0.36, 1)' }}
      >
        <style>{`@keyframes slideIn { from { transform: translateX(100%); opacity: .6 } to { transform: translateX(0); opacity: 1 } }`}</style>
        <div className="flex items-start justify-between gap-4 border-b border-ink-100 px-6 py-5 dark:border-white/[0.07]">
          <div>
            {title && <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-sm text-ink-500 dark:text-ink-400">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Close drawer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="scrollbar-thin flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-ink-100 bg-ink-50/60 px-6 py-4 dark:border-white/[0.07] dark:bg-white/[0.02]">
            {footer}
          </div>
        )}
      </aside>
    </div>,
    document.body
  );
}
