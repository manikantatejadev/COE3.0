import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/hooks.js';
import { Icon } from '../../lib/icons.jsx';
import { relativeTime } from '../../lib/format.js';
import { cn } from '../../lib/utils.js';

const typeStyle = {
  approval: { icon: 'CheckSquare', tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300' },
  info: { icon: 'Info', tone: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300' },
  mention: { icon: 'AtSign', tone: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300' },
  system: { icon: 'Settings2', tone: 'bg-ink-100 text-ink-500 dark:bg-white/10 dark:text-ink-300' },
  celebration: { icon: 'PartyPopper', tone: 'bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-300' },
};

export default function NotificationsPanel({ onChanged }) {
  const { data, loading, refresh } = useApi('/notifications');
  const navigate = useNavigate();
  const notifications = data?.notifications || [];

  const markAll = async () => {
    await api.post('/notifications/read-all');
    await refresh();
    onChanged?.();
  };

  const open = async (item) => {
    if (!item.read) {
      try {
        await api.post(`/notifications/${item.id}/read`);
        await refresh();
        onChanged?.();
      } catch {
        /* ignore */
      }
    }
    if (item.href) navigate(item.href);
  };

  return (
    <div>
      <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3 dark:border-white/[0.07]">
        <div>
          <p className="text-sm font-bold text-ink-900 dark:text-white">Notifications</p>
          <p className="text-[11px] text-ink-400">{data?.unread || 0} unread</p>
        </div>
        <button onClick={markAll} className="text-[11px] font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-300">
          Mark all read
        </button>
      </div>
      <div className="scrollbar-thin max-h-[380px] overflow-y-auto">
        {loading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <div className="skeleton h-9 w-9 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-3 w-3/4" />
                  <div className="skeleton h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-ink-400">You are all caught up.</div>
        ) : (
          notifications.map((item) => {
            const style = typeStyle[item.type] || typeStyle.info;
            return (
              <button
                key={item.id}
                onClick={() => open(item)}
                className={cn(
                  'flex w-full items-start gap-3 border-b border-ink-100 px-4 py-3 text-left transition last:border-0 hover:bg-ink-50/70 dark:border-white/[0.05] dark:hover:bg-white/[0.03]',
                  !item.read && 'bg-brand-50/40 dark:bg-brand-500/[0.06]'
                )}
              >
                <span className={cn('icon-tile h-9 w-9', style.tone)}>
                  <Icon name={style.icon} size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-xs font-semibold text-ink-900 dark:text-white">{item.title}</span>
                    {!item.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-500 dark:text-ink-400">{item.message}</span>
                  <span className="mt-1 block text-[10px] font-medium text-ink-400">{relativeTime(item.at)}</span>
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
