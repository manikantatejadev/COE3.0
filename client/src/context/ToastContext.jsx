import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

const styles = {
  success: { icon: CheckCircle2, ring: 'ring-emerald-500/30', iconClass: 'text-emerald-500', bar: 'bg-emerald-500' },
  error: { icon: XCircle, ring: 'ring-rose-500/30', iconClass: 'text-rose-500', bar: 'bg-rose-500' },
  warning: { icon: TriangleAlert, ring: 'ring-amber-500/30', iconClass: 'text-amber-500', bar: 'bg-amber-500' },
  info: { icon: Info, ring: 'ring-sky-500/30', iconClass: 'text-sky-500', bar: 'bg-sky-500' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const add = useCallback(
    (message, type = 'success', title) => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((current) => [...current, { id, message, type, title }]);
      setTimeout(() => remove(id), 4200);
      return id;
    },
    [remove]
  );

  const toast = {
    show: add,
    success: (message, title) => add(message, 'success', title),
    error: (message, title) => add(message, 'error', title),
    warning: (message, title) => add(message, 'warning', title),
    info: (message, title) => add(message, 'info', title),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-3">
        {toasts.map((item) => {
          const style = styles[item.type] || styles.info;
          const ToastIcon = style.icon;
          return (
            <div
              key={item.id}
              className={`pointer-events-auto relative overflow-hidden rounded-2xl border border-ink-200/70 bg-white p-4 shadow-lift ring-1 dark:border-white/10 dark:bg-[#111a2c] ${style.ring} animate-fadeUp`}
            >
              <div className="flex items-start gap-3">
                <ToastIcon size={20} className={`mt-0.5 shrink-0 ${style.iconClass}`} />
                <div className="min-w-0 flex-1">
                  {item.title && <p className="text-sm font-semibold text-ink-900 dark:text-white">{item.title}</p>}
                  <p className="text-sm leading-relaxed text-ink-600 dark:text-ink-300">{item.message}</p>
                </div>
                <button onClick={() => remove(item.id)} className="rounded-lg p-1 text-ink-400 transition hover:bg-ink-100 dark:hover:bg-white/10">
                  <X size={15} />
                </button>
              </div>
              <span className={`absolute inset-x-0 bottom-0 h-0.5 ${style.bar} opacity-70`} />
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
