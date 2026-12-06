import { NavLink } from 'react-router-dom';
import { cn } from '../../lib/utils.js';
import { navGroups, roleLabels } from '../../lib/constants.js';
import { Icon, LogoMark } from '../../lib/icons.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import Avatar from '../ui/Avatar.jsx';

const settingsItem = { label: 'Settings & Admin', href: '/settings', icon: 'Settings2', module: 'Settings' };

export default function Sidebar({ open, onClose, inboxCount = 0, onSearch }) {
  const { user, can } = useAuth();

  const renderItem = (item) => {
    const count = item.badgeKey === 'inbox' ? inboxCount : 0;
    return (
      <NavLink
        key={item.href}
        to={item.href}
        end={item.href === '/'}
        onClick={onClose}
        className={({ isActive }) => cn('sidebar-link group relative', isActive && 'sidebar-link-active')}
      >
        {({ isActive }) => (
          <>
            <Icon
              name={item.icon}
              size={18}
              className={cn('shrink-0 transition', isActive ? 'text-brand-600 dark:text-brand-300' : 'text-ink-400 group-hover:text-ink-600 dark:group-hover:text-ink-200')}
            />
            <span className="truncate">{item.label}</span>
            {count > 0 && (
              <span className="ml-auto rounded-full bg-brand-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                {count > 99 ? '99+' : count}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-ink-950/45 backdrop-blur-sm transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-ink-200/60 bg-white/75 backdrop-blur-2xl transition-transform duration-300 dark:border-white/[0.07] dark:bg-[#070b14]/80 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-500/60 to-transparent" aria-hidden="true" />
        <div className="flex h-[68px] items-center gap-3 border-b border-ink-100/80 px-5 dark:border-white/[0.06]">
          <LogoMark size={38} />
          <div className="min-w-0">
            <p className="font-display text-lg font-extrabold leading-none tracking-tight text-ink-900 dark:text-white">
              COE<span className="gradient-text">3.0</span>
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">People Operations</p>
          </div>
        </div>

        <div className="px-4 pt-4">
          <button
            onClick={onSearch}
            className="flex w-full items-center gap-2.5 rounded-xl border border-ink-200/80 bg-ink-50/70 px-3 py-2.5 text-left text-sm text-ink-400 transition hover:border-brand-200 hover:bg-white hover:text-ink-600 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-brand-500/30 dark:hover:text-ink-200"
          >
            <Icon name="Search" size={16} />
            <span className="flex-1">Search anything…</span>
            <span className="rounded-md border border-ink-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-ink-400 dark:border-white/10 dark:bg-white/[0.06]">⌘K</span>
          </button>
        </div>

        <nav className="scrollbar-thin mt-4 flex-1 space-y-6 overflow-y-auto px-3 pb-4">
          {navGroups.map((group) => {
            const items = group.items.filter((item) => can(item.module));
            if (!items.length) return null;
            return (
              <div key={group.label}>
                <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400/80">{group.label}</p>
                <div className="space-y-0.5">{items.map(renderItem)}</div>
              </div>
            );
          })}
          {can('Settings') && (
            <div>
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400/80">Admin</p>
              <div className="space-y-0.5">{renderItem(settingsItem)}</div>
            </div>
          )}
        </nav>

        <div className="border-t border-ink-100 p-3 dark:border-white/[0.06]">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500/15 via-brand-500/5 to-accent-500/15 p-3 ring-1 ring-brand-300/40 dark:ring-brand-500/25">
            <span className="pointer-events-none absolute -right-6 -top-6 h-16 w-16 rounded-full bg-brand-500/40 blur-2xl" aria-hidden="true" />
            <div className="flex items-center gap-2.5">
              <Avatar name={user?.name || 'User'} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{user?.name}</p>
                <p className="truncate text-[11px] font-medium text-ink-500 dark:text-ink-400">
                  {roleLabels[user?.roleKey] || user?.roleLabel || 'Employee'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-brand-600 dark:bg-white/10 dark:text-brand-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Demo
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
