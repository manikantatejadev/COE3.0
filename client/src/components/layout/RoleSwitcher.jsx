import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Avatar from '../ui/Avatar.jsx';
import Popover from '../ui/Popover.jsx';
import { Icon } from '../../lib/icons.jsx';
import { cn } from '../../lib/utils.js';
import { roleLabels } from '../../lib/constants.js';

export default function RoleSwitcher({ compact = false }) {
  const { user, loginAs } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [switching, setSwitching] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/auth/demo-accounts')
      .then((data) => {
        if (!cancelled) setAccounts(data.accounts || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const switchTo = async (account) => {
    if (account.employeeId === user?.id) return;
    setSwitching(account.employeeId);
    try {
      const next = await loginAs(account.employeeId);
      toast.success(`Now exploring as ${next.name} · ${roleLabels[next.roleKey] || next.roleLabel}`, 'Role switched');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Could not switch role.');
    } finally {
      setSwitching(null);
    }
  };

  return (
    <Popover
      width="w-[340px]"
      trigger={({ toggle }) => (
        <button
          onClick={toggle}
          className={cn(
            'flex items-center gap-2 rounded-xl border border-ink-200/80 bg-white px-2 py-1.5 text-left transition hover:border-brand-200 hover:shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-brand-500/30',
            compact && 'border-transparent bg-transparent dark:bg-transparent'
          )}
        >
          <Avatar name={user?.name || 'User'} size="xs" />
          {!compact && (
            <span className="hidden min-w-0 sm:block">
              <span className="block max-w-[120px] truncate text-xs font-semibold text-ink-800 dark:text-white">{user?.name}</span>
              <span className="block max-w-[120px] truncate text-[10px] font-medium text-ink-400">{roleLabels[user?.roleKey] || 'Employee'}</span>
            </span>
          )}
          <Icon name="ChevronsUpDown" size={14} className="text-ink-400" />
        </button>
      )}
    >
      {({ close }) => (
        <div>
          <div className="border-b border-ink-100 px-4 py-3 dark:border-white/[0.07]">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-400">Switch demo role</p>
            <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">Explore COE3.0 as any persona. Data updates instantly.</p>
          </div>
          <div className="scrollbar-thin max-h-[360px] overflow-y-auto p-2">
            {accounts.map((account) => {
              const active = account.employeeId === user?.id;
              return (
                <button
                  key={account.employeeId}
                  onClick={() => {
                    close();
                    switchTo(account);
                  }}
                  disabled={Boolean(switching)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-ink-50 dark:hover:bg-white/[0.05]',
                    active && 'bg-brand-50 dark:bg-brand-500/10'
                  )}
                >
                  <Avatar name={account.employee?.name || account.email} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink-900 dark:text-white">{account.employee?.name || account.label}</span>
                    <span className="block truncate text-[11px] text-ink-500 dark:text-ink-400">{account.role} · {account.employee?.department}</span>
                  </span>
                  {switching === account.employeeId ? (
                    <Icon name="Loader2" size={15} className="animate-spin text-brand-500" />
                  ) : active ? (
                    <Icon name="Check" size={15} className="text-brand-500" />
                  ) : (
                    <Icon name="ArrowRightLeft" size={14} className="text-ink-300" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Popover>
  );
}
