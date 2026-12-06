import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../../lib/icons.jsx';
import { cn } from '../../lib/utils.js';
import { navGroups, quickCreate, roleLabels } from '../../lib/constants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import Avatar from '../ui/Avatar.jsx';
import Popover from '../ui/Popover.jsx';
import RoleSwitcher from './RoleSwitcher.jsx';
import NotificationsPanel from './NotificationsPanel.jsx';

const labelFor = (pathname) => {
  const flat = navGroups.flatMap((group) => group.items);
  const exact = flat.find((item) => item.href === pathname);
  if (exact) return exact.label;
  if (pathname.startsWith('/people/')) return 'Employee profile';
  if (pathname === '/profile') return 'My profile';
  if (pathname === '/settings') return 'Settings & Admin';
  if (pathname === '/appearance') return 'Appearance';
  const prefix = flat.find((item) => item.href !== '/' && pathname.startsWith(item.href));
  return prefix?.label || 'Workspace';
};

export default function Topbar({ onMenu, onSearch, unread = 0, onCountsChanged }) {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-30 border-b border-transparent transition-all duration-300',
        scrolled ? 'border-ink-200/60 bg-white/70 shadow-[0_10px_40px_-24px_rgba(16,24,40,0.5)] backdrop-blur-2xl dark:border-white/[0.07] dark:bg-[#05070f]/70' : 'bg-transparent'
      )}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-brand-500 via-brand-400 to-brand-600" aria-hidden="true" />
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          onClick={onMenu}
          className="rounded-xl p-2 text-ink-500 transition hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
          aria-label="Open navigation"
        >
          <Icon name="Menu" size={20} />
        </button>

        <div className="hidden min-w-0 sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-500 dark:text-brand-300">COE3.0 Workspace</p>
          <p className="truncate font-display text-sm font-bold text-ink-900 dark:text-white">{labelFor(location.pathname)}</p>
        </div>

        <button
          onClick={onSearch}
          className="ml-auto flex items-center gap-2 rounded-full border border-ink-200/70 bg-white/70 px-3.5 py-2 text-sm text-ink-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-md transition hover:border-brand-300 hover:text-ink-600 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-brand-500/40 dark:hover:text-ink-200 sm:w-64"
        >
          <Icon name="Search" size={16} />
          <span className="hidden flex-1 text-left sm:block">Search people, policies…</span>
          <span className="hidden rounded-md border border-ink-200 bg-ink-50 px-1.5 py-0.5 font-mono text-[10px] dark:border-white/10 dark:bg-white/[0.06] sm:block">⌘K</span>
        </button>

        <Popover
          width="w-64"
          trigger={({ toggle: openCreate }) => (
            <button
              onClick={openCreate}
              className="btn btn-primary hidden h-10 px-3 sm:inline-flex"
              aria-label="Quick create"
            >
              <Icon name="Plus" size={16} />
              <span className="hidden md:inline">Create</span>
            </button>
          )}
        >
          {({ close }) => (
            <div className="p-2">
              <p className="px-2.5 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">Quick actions</p>
              {quickCreate.map((action) => (
                <button
                  key={action.href}
                  onClick={() => {
                    close();
                    navigate(action.href);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm font-medium text-ink-700 transition hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-white/[0.06]"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-50 dark:bg-white/[0.06]">
                    <Icon name={action.icon} size={15} className={action.color} />
                  </span>
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </Popover>

        <button
          onClick={toggle}
          className="rounded-xl p-2.5 text-ink-500 transition hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-white/10 dark:hover:text-white"
          aria-label="Toggle theme"
        >
          <Icon name={theme === 'dark' ? 'Sun' : 'Moon'} size={18} />
        </button>

        <Popover
          width="w-[360px]"
          trigger={({ toggle: openNotifications }) => (
            <button
              onClick={openNotifications}
              className="relative rounded-xl p-2.5 text-ink-500 transition hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Notifications"
            >
              <Icon name="Bell" size={18} />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>
          )}
        >
          {({ close }) => (
            <NotificationsPanel
              onChanged={onCountsChanged}
            />
          )}
        </Popover>

        <div className="hidden md:block">
          <RoleSwitcher />
        </div>

        <Popover
          width="w-64"
          trigger={({ toggle: openUser }) => (
            <button onClick={openUser} className="flex items-center gap-2 rounded-full transition hover:opacity-90" aria-label="Account menu">
              <Avatar name={user?.name || 'User'} size="sm" ring />
            </button>
          )}
        >
          {({ close }) => (
            <div className="p-2">
              <div className="flex items-center gap-3 rounded-xl bg-ink-50/80 px-3 py-2.5 dark:bg-white/[0.04]">
                <Avatar name={user?.name || 'User'} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink-900 dark:text-white">{user?.name}</p>
                  <p className="truncate text-[11px] text-ink-500 dark:text-ink-400">
                    {roleLabels[user?.roleKey] || 'Employee'} · {user?.department}
                  </p>
                </div>
              </div>
              <div className="mt-1.5 space-y-0.5">
                <button
                  onClick={() => {
                    close();
                    navigate('/profile');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-white/[0.06]"
                >
                  <Icon name="UserRound" size={16} className="text-ink-400" /> My profile
                </button>
                <button
                  onClick={() => {
                    close();
                    navigate('/appearance');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-white/[0.06]"
                >
                  <Icon name="Palette" size={16} className="text-ink-400" /> Appearance
                </button>
                <button
                  onClick={() => {
                    close();
                    navigate('/settings');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-white/[0.06]"
                >
                  <Icon name="Settings2" size={16} className="text-ink-400" /> Settings
                </button>
                <div className="divider my-1" />
                <button
                  onClick={() => {
                    close();
                    logout();
                    navigate('/login');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/10"
                >
                  <Icon name="LogOut" size={16} /> Sign out
                </button>
              </div>
            </div>
          )}
        </Popover>
      </div>
    </header>
  );
}
