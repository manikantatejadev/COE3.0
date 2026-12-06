import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils.js';

export default function Popover({ trigger, children, align = 'right', width = 'w-72', className, panelClassName }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={cn('relative', className)} ref={ref}>
      {trigger({ open, toggle: () => setOpen((v) => !v), close: () => setOpen(false) })}
      {open && (
        <div
          className={cn(
            'absolute z-50 mt-2 overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-lift animate-scaleIn dark:border-white/10 dark:bg-[#0d1424]',
            align === 'right' ? 'right-0' : 'left-0',
            width,
            panelClassName
          )}
        >
          {typeof children === 'function' ? children({ close: () => setOpen(false) }) : children}
        </div>
      )}
    </div>
  );
}
