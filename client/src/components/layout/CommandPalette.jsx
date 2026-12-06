import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../ui/Modal.jsx';
import { Icon } from '../../lib/icons.jsx';
import { cn } from '../../lib/utils.js';
import { api } from '../../lib/api.js';
import { useDebounced } from '../../lib/hooks.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { navGroups, quickCreate } from '../../lib/constants.js';

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const { can } = useAuth();
  const pageActions = useMemo(
    () =>
      navGroups.flatMap((group) =>
        group.items
          .filter((item) => can(item.module))
          .map((item) => ({ id: item.href, title: item.label, subtitle: group.label, href: item.href, icon: item.icon }))
      ),
    [can]
  );
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const debounced = useDebounced(query, 220);

  useEffect(() => {
    if (open) {
      setQuery('');
      setResults(null);
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    if (debounced.trim().length < 2) {
      setResults(null);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    api
      .get(`/search?q=${encodeURIComponent(debounced.trim())}`)
      .then((data) => {
        if (!cancelled) setResults(data);
      })
      .catch(() => {
        if (!cancelled) setResults({ groups: [] });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debounced, open]);

  const staticResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = pageActions.filter((item) => !q || item.title.toLowerCase().includes(q));
    const actions = quickCreate
      .filter((item) => can(item.module, item.action || 'create'))
      .filter((item) => !q || item.label.toLowerCase().includes(q))
      .map((item) => ({
        id: item.href,
        title: item.label,
        subtitle: 'Quick action',
        href: item.href,
        icon: item.icon,
      }));
    const groups = [];
    if (pages.length) groups.push({ group: 'Go to', icon: 'Compass', items: pages.slice(0, 6) });
    if (actions.length) groups.push({ group: 'Quick actions', icon: 'Zap', items: actions });
    return groups;
  }, [query, pageActions, can]);

  const groups = results?.groups?.length ? results.groups : staticResults;
  const flat = groups.flatMap((group) => group.items);

  useEffect(() => {
    setActive(0);
  }, [results, query]);

  const go = (item) => {
    if (!item) return;
    onClose();
    navigate(item.href);
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((current) => (flat.length ? (current + 1) % flat.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((current) => (flat.length ? (current - 1 + flat.length) % flat.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(flat[active]);
    }
  };

  let index = -1;

  return (
    <Modal open={open} onClose={onClose} size="lg" hideClose bodyClassName="p-0">
      <div className="flex items-center gap-3 border-b border-ink-100 px-5 py-4 dark:border-white/[0.07]">
        <Icon name={loading ? 'Loader2' : 'Search'} size={18} className={cn('text-ink-400', loading && 'animate-spin')} />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search people, projects, policies, tickets…"
          className="flex-1 border-0 bg-transparent text-sm text-ink-900 outline-none placeholder:text-ink-400 dark:text-white"
        />
        <span className="rounded-md border border-ink-200 bg-ink-50 px-1.5 py-0.5 font-mono text-[10px] text-ink-400 dark:border-white/10 dark:bg-white/[0.06]">ESC</span>
      </div>

      <div className="scrollbar-thin max-h-[420px] overflow-y-auto p-2">
        {query.trim().length >= 2 && !loading && flat.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <Icon name="SearchX" size={26} className="mx-auto text-ink-300" />
            <p className="mt-3 text-sm font-semibold text-ink-700 dark:text-ink-200">No results for “{query}”</p>
            <p className="mt-1 text-xs text-ink-400">Try a name, project, policy or ticket ID.</p>
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.group} className="mb-1">
              <p className="flex items-center gap-1.5 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                <Icon name={group.icon} size={12} /> {group.group}
              </p>
              {group.items.map((item) => {
                index += 1;
                const current = index === active;
                return (
                  <button
                    key={`${group.group}-${item.id}`}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => go(item)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition',
                      current ? 'bg-brand-50 dark:bg-brand-500/15' : 'hover:bg-ink-50 dark:hover:bg-white/[0.05]'
                    )}
                  >
                    <span className={cn('icon-tile h-8 w-8', current ? 'bg-brand-500 text-white' : 'bg-ink-100 text-ink-500 dark:bg-white/10 dark:text-ink-300')}>
                      <Icon name={item.icon || 'FileText'} size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink-900 dark:text-white">{item.title}</span>
                      <span className="block truncate text-[11px] text-ink-500 dark:text-ink-400">{item.subtitle}</span>
                    </span>
                    {item.badge && <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-semibold text-ink-500 dark:bg-white/10 dark:text-ink-300">{item.badge}</span>}
                    {current && <Icon name="CornerDownLeft" size={14} className="text-brand-500" />}
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-ink-100 bg-ink-50/60 px-5 py-2.5 text-[10px] font-medium text-ink-400 dark:border-white/[0.07] dark:bg-white/[0.02]">
        <span className="flex items-center gap-1"><kbd className="rounded border border-ink-200 bg-white px-1 font-mono dark:border-white/10 dark:bg-white/[0.06]">↑</kbd><kbd className="rounded border border-ink-200 bg-white px-1 font-mono dark:border-white/10 dark:bg-white/[0.06]">↓</kbd> navigate</span>
        <span className="flex items-center gap-1"><kbd className="rounded border border-ink-200 bg-white px-1 font-mono dark:border-white/10 dark:bg-white/[0.06]">↵</kbd> open</span>
        <span className="ml-auto">COE3.0 universal search</span>
      </div>
    </Modal>
  );
}
