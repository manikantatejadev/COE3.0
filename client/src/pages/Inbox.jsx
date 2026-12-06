import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import { relativeTime } from '../lib/format.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Drawer from '../components/ui/Drawer.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { Select, Textarea } from '../components/ui/Input.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Can from '../components/Can.jsx';
import { DataState, StatGrid, StatusBadge } from '../components/common.jsx';

const moduleIcon = {
  Leave: 'Palmtree',
  Attendance: 'CalendarCheck2',
  Expenses: 'ReceiptText',
  Timesheets: 'Timer',
  Hiring: 'Briefcase',
  Performance: 'Target',
  Assets: 'Laptop',
  Helpdesk: 'LifeBuoy',
  Documents: 'FileText',
  Onboarding: 'UserPlus',
};

const kindTone = { approval: 'warning', task: 'info', review: 'violet' };

export default function Inbox() {
  const { data, loading, error, refresh } = useApi('/inbox');
  const toast = useToast();
  const navigate = useNavigate();
  const { refreshCounts } = useOutletContext() || {};
  const [tab, setTab] = useState('all');
  const [moduleFilter, setModuleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(null);

  const items = data?.items || [];
  const counts = data?.counts || { total: 0, approvals: 0, tasks: 0, reviews: 0, byModule: {} };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const kindMatch = tab === 'all' || item.kind === tab;
      const moduleMatch = !moduleFilter || item.module === moduleFilter;
      const searchMatch = !q || [item.title, item.subtitle, item.requester, item.module].join(' ').toLowerCase().includes(q);
      return kindMatch && moduleMatch && searchMatch;
    });
  }, [items, tab, moduleFilter, search]);

  const decide = async (item, decision) => {
    setBusy(`${item.id}-${decision}`);
    try {
      await api.post(`/inbox/${item.id}/decision`, { decision, note });
      toast.success(`${item.module} item ${decision === 'approve' ? 'approved' : decision === 'reject' ? 'rejected' : 'returned'}.`, 'Decision saved');
      setSelected(null);
      setNote('');
      await refresh();
      refreshCounts?.();
    } catch (err) {
      toast.error(err.message || 'Could not save this decision.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="My inbox"
        subtitle="Every approval, task and review across COE3.0 — in one calm queue."
        actions={
          <Button variant="outline" size="sm" onClick={refresh}>
            <Icon name="RefreshCw" size={15} /> Refresh
          </Button>
        }
      />

      <StatGrid
        stats={[
          { label: 'Everything', value: counts.total, hint: 'Open items', icon: 'Inbox', tone: 'brand' },
          { label: 'Approvals', value: counts.approvals, hint: 'Waiting on you', icon: 'CheckSquare', tone: 'amber' },
          { label: 'Tasks', value: counts.tasks, hint: 'To complete', icon: 'ListChecks', tone: 'sky' },
          { label: 'Reviews', value: counts.reviews, hint: 'Performance cycle', icon: 'Target', tone: 'violet' },
        ]}
        cols="sm:grid-cols-2 xl:grid-cols-4"
      />

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-4 py-3 dark:border-white/[0.06]">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'all', label: 'All', count: counts.total },
              { id: 'approval', label: 'Approvals', count: counts.approvals, icon: 'CheckSquare' },
              { id: 'task', label: 'Tasks', count: counts.tasks, icon: 'ListChecks' },
              { id: 'review', label: 'Reviews', count: counts.reviews, icon: 'Target' },
            ]}
          />
          <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
            <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
              <Icon name="Search" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search inbox…"
                className="input py-2 pl-9 text-xs"
              />
            </div>
            <Select value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)} className="w-auto py-2 text-xs">
              <option value="">All modules</option>
              {Object.keys(counts.byModule || {}).map((module) => (
                <option key={module} value={module}>{module} ({counts.byModule[module]})</option>
              ))}
            </Select>
          </div>
        </div>

        <DataState loading={loading} error={error} retry={refresh} skeleton={<div className="p-6"><div className="skeleton h-40 w-full" /></div>}>
          {filtered.length === 0 ? (
            <EmptyState
              icon="Inbox"
              title={items.length === 0 ? 'Your inbox is clear' : 'No items match these filters'}
              description={items.length === 0 ? 'Approvals, tasks and reviews will appear here as your team gets to work.' : 'Try a different module or clear the search.'}
            />
          ) : (
            <div className="divide-y divide-ink-100 dark:divide-white/[0.05]">
              {filtered.map((item) => (
                <div key={item.id} className="group flex flex-wrap items-start gap-3 px-4 py-4 transition hover:bg-ink-50/60 dark:hover:bg-white/[0.02] sm:flex-nowrap">
                  <span className="icon-tile h-10 w-10 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                    <Icon name={moduleIcon[item.module] || 'Inbox'} size={18} />
                  </span>
                  <button onClick={() => { setSelected(item); setNote(''); }} className="min-w-0 flex-1 text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink-900 dark:text-white">{item.title}</p>
                      <Badge tone={kindTone[item.kind] || 'neutral'}>{item.kind}</Badge>
                      {item.priority === 'high' && <Badge tone="danger" dot>High</Badge>}
                    </div>
                    <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{item.subtitle}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] font-medium text-ink-400">
                      <span className="rounded-full bg-ink-100 px-2 py-0.5 dark:bg-white/[0.07]">{item.module}</span>
                      {item.requester && <span>· {item.requester}</span>}
                      {item.meta && <span>· {item.meta}</span>}
                      <span>· {relativeTime(item.createdAt)}</span>
                    </div>
                  </button>
                  <div className="flex shrink-0 items-center gap-1.5 self-center">
                    {item.kind === 'approval' ? (
                      <Can
                        module={item.module}
                        action="approve"
                        fallback={<Button size="xs" variant="ghost" onClick={() => { setSelected(item); setNote(''); }}>Open</Button>}
                      >
                        <>
                          <Button size="xs" variant="success" loading={busy === `${item.id}-approve`} onClick={() => decide(item, 'approve')}>Approve</Button>
                          <Button size="xs" variant="outline" loading={busy === `${item.id}-reject`} onClick={() => decide(item, 'reject')}>Reject</Button>
                          <Button size="xs" variant="ghost" onClick={() => { setSelected(item); setNote(''); }}>Open</Button>
                        </>
                      </Can>
                    ) : (
                      <Button size="xs" variant="outline" onClick={() => navigate(item.href || '/')}>
                        Open <Icon name="ArrowRight" size={13} />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </DataState>
      </div>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title}
        subtitle={selected ? `${selected.module} · ${selected.kind}` : ''}
        size="md"
        footer={
          selected?.kind === 'approval' ? (
            <Can
              module={selected.module}
              action="approve"
              fallback={<Button onClick={() => navigate(selected?.href || '/')}>Open module</Button>}
            >
              <>
                <Button variant="outline" loading={busy === `${selected.id}-return`} onClick={() => decide(selected, 'return')}>Return</Button>
                <Button variant="danger" loading={busy === `${selected.id}-reject`} onClick={() => decide(selected, 'reject')}>Reject</Button>
                <Button variant="success" loading={busy === `${selected.id}-approve`} onClick={() => decide(selected, 'approve')}>Approve</Button>
              </>
            </Can>
          ) : (
            <Button onClick={() => navigate(selected?.href || '/')}>Open module</Button>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-2xl bg-ink-50/80 p-4 dark:bg-white/[0.04]">
              {selected.requester ? <Avatar name={selected.requester} size="lg" /> : <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-500/15"><Icon name="Inbox" /></span>}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-ink-900 dark:text-white">{selected.requester || 'COE3.0'}</p>
                <p className="text-xs text-ink-500 dark:text-ink-400">{selected.subtitle}</p>
              </div>
              <Badge tone={kindTone[selected.kind] || 'neutral'}>{selected.kind}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="surface p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Module</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{selected.module}</p></div>
              <div className="surface p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Status</p><div className="mt-1"><StatusBadge status={selected.status} /></div></div>
              <div className="surface p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Priority</p><p className="mt-1 text-sm font-bold capitalize text-ink-900 dark:text-white">{selected.priority}</p></div>
              <div className="surface p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Meta</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{selected.meta || '—'}</p></div>
            </div>

            <div>
              <p className="label">Request details</p>
              <p className="rounded-xl border border-ink-100 bg-white p-3.5 text-sm leading-relaxed text-ink-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-ink-300">
                {selected.subtitle}
              </p>
            </div>

            {selected.kind === 'approval' && (
              <div>
                <p className="label">Add a note (optional)</p>
                <Textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Share context with the requester…" />
              </div>
            )}

            <div className="rounded-xl border border-dashed border-ink-200 px-3.5 py-3 text-[11px] text-ink-400 dark:border-white/10">
              <Icon name="ShieldCheck" size={13} className="mr-1 inline" />
              Decisions are applied instantly to the demo dataset and reflected across every module.
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
