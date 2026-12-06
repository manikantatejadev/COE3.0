import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDateTime, relativeTime } from '../lib/format.js';
import { chartColors } from '../lib/constants.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Drawer from '../components/ui/Drawer.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import ChartCard, { ChartTooltip } from '../components/charts/ChartCard.jsx';
import Progress from '../components/ui/Progress.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Field, Input, Select, Textarea } from '../components/ui/Input.jsx';
import { DataState, StatGrid, StatusBadge, InfoRow } from '../components/common.jsx';

const priorityTone = { Urgent: 'danger', High: 'warning', Medium: 'info', Low: 'neutral' };

function TicketDrawer({ ticket, open, onClose, canManage, agents, onReply, onUpdate, onRate, busy }) {
  const [message, setMessage] = useState('');
  const [internal, setInternal] = useState(false);
  const [rating, setRating] = useState(5);
  if (!ticket) return null;

  const send = async () => {
    if (!message.trim()) return;
    await onReply(ticket, { message, internal });
    setMessage('');
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={ticket.subject}
      subtitle={`${ticket.id} · ${ticket.categoryName}`}
      size="xl"
      footer={<Button variant="outline" size="sm" onClick={onClose}>Close</Button>}
    >
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={ticket.status} />
        <Badge tone={priorityTone[ticket.priority] || 'neutral'}>{ticket.priority} priority</Badge>
        <Badge tone={ticket.slaStatus === 'Breached' ? 'danger' : 'success'}>SLA {ticket.slaStatus}</Badge>
        <span className="text-[11px] text-ink-400">Opened {relativeTime(ticket.createdAt)}</span>
      </div>

      <div className="mt-4 rounded-xl bg-ink-50 p-4 text-sm leading-relaxed text-ink-700 dark:bg-white/[0.04] dark:text-ink-200">{ticket.description}</div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[
          ['Requester', ticket.requester, 'UserRound'],
          ['Assignee', ticket.assignee || 'Unassigned', 'Headset'],
          ['Group', ticket.group, 'Users'],
          ['SLA due', formatDateTime(ticket.slaDue), 'Timer'],
        ].map(([label, value, icon]) => (
          <div key={label} className="surface flex items-start gap-3 p-3">
            <span className="icon-tile h-8 w-8 bg-white text-brand-500 dark:bg-white/10 dark:text-brand-300"><Icon name={icon} size={15} /></span>
            <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{label}</p><p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{value}</p></div>
          </div>
        ))}
      </div>

      {canManage && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Status">
            <Select value={ticket.status} onChange={(e) => onUpdate(ticket, { status: e.target.value })}>
              {['New', 'Assigned', 'In progress', 'Waiting on requester', 'Resolved', 'Closed'].map((status) => <option key={status}>{status}</option>)}
            </Select>
          </Field>
          <Field label="Assignee">
            <Select value={ticket.assigneeId || ''} onChange={(e) => onUpdate(ticket, { assigneeId: e.target.value })}>
              <option value="">Unassigned</option>
              {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
            </Select>
          </Field>
        </div>
      )}

      <div className="mt-6">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-wide text-ink-400">Conversation</p>
        {ticket.comments?.length === 0 ? (
          <p className="rounded-xl border border-dashed border-ink-200 py-6 text-center text-xs text-ink-400 dark:border-white/10">No replies yet. Start the conversation below.</p>
        ) : (
          <div className="space-y-3">
            {ticket.comments.map((comment) => (
              <div key={comment.id} className={cn('rounded-xl border p-3', comment.internal ? 'border-amber-200/70 bg-amber-50/60 dark:border-amber-500/20 dark:bg-amber-500/10' : 'border-ink-100 dark:border-white/[0.07]')}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-ink-900 dark:text-white">{comment.author} {comment.internal && <Badge tone="warning" className="ml-1">Internal</Badge>}</p>
                  <span className="text-[10px] text-ink-400">{relativeTime(comment.at)}</span>
                </div>
                <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{comment.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 rounded-xl border border-ink-100 p-3 dark:border-white/[0.07]">
        <Textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write a reply…" />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          {canManage ? (
            <label className="flex items-center gap-2 text-[11px] text-ink-500 dark:text-ink-400">
              <input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} className="h-3.5 w-3.5 rounded accent-brand-600" /> Internal note
            </label>
          ) : <span />}
          <Button size="sm" loading={busy === ticket.id} onClick={send} disabled={!message.trim()}><Icon name="Send" size={13} /> Send reply</Button>
        </div>
      </div>

      {ticket.status === 'Resolved' && !ticket.satisfaction && (
        <div className="mt-4 rounded-xl bg-emerald-50/70 p-4 dark:bg-emerald-500/10">
          <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">How did we do?</p>
          <div className="mt-2 flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button key={value} onClick={() => setRating(value)} className={cn('flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-bold', rating === value ? 'border-emerald-400 bg-white text-emerald-600 dark:bg-emerald-500/20' : 'border-emerald-200 text-emerald-500 dark:border-emerald-500/30')}>{value}</button>
            ))}
            <Button size="xs" variant="success" onClick={() => onRate(ticket, rating)}>Submit</Button>
          </div>
        </div>
      )}
    </Drawer>
  );
}

export default function Helpdesk() {
  const { data, loading, error, refresh } = useApi('/helpdesk');
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState(null);
  const [newOpen, setNewOpen] = useState(false);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(null);
  const [form, setForm] = useState({ subject: '', description: '', category: '', priority: 'Medium' });

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setNewOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('action');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (data?.categories?.length && !form.category) setForm((current) => ({ ...current, category: data.categories[0].id }));
  }, [data, form.category]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.toLowerCase();
    const source = tab === 'mine' ? data.myTickets : data.tickets;
    return source.filter((ticket) =>
      (!status || ticket.status === status) &&
      (!priority || ticket.priority === priority) &&
      (!q || [ticket.subject, ticket.requester, ticket.assignee, ticket.categoryName, ticket.id].join(' ').toLowerCase().includes(q))
    );
  }, [data, tab, status, priority, search]);

  const createTicket = async () => {
    setSaving(true);
    try {
      const result = await api.post('/helpdesk/tickets', form);
      toast.success(result.message || 'Ticket created.');
      setNewOpen(false);
      setForm({ subject: '', description: '', category: data.categories[0]?.id || '', priority: 'Medium' });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not create the ticket.');
    } finally {
      setSaving(false);
    }
  };

  const reply = async (ticket, payload) => {
    setBusy(ticket.id);
    try {
      const result = await api.post(`/helpdesk/tickets/${ticket.id}/comments`, payload);
      toast.success(result.message || 'Reply added.');
      setSelected(result.ticket);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not add the reply.');
    } finally {
      setBusy(null);
    }
  };

  const update = async (ticket, payload) => {
    setBusy(ticket.id);
    try {
      const result = await api.patch(`/helpdesk/tickets/${ticket.id}`, payload);
      toast.success(result.message || 'Ticket updated.');
      setSelected(result.ticket);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not update the ticket.');
    } finally {
      setBusy(null);
    }
  };

  const rate = async (ticket, rating) => {
    setBusy(ticket.id);
    try {
      const result = await api.post(`/helpdesk/tickets/${ticket.id}/satisfaction`, { rating });
      toast.success(result.message || 'Thanks for the feedback.');
      setSelected({ ...ticket, satisfaction: rating });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not submit feedback.');
    } finally {
      setBusy(null);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Operations" title="Helpdesk" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const tabs = [
    ...(data.canSeeAll ? [{ id: 'all', label: 'All tickets', icon: 'Tickets', count: data.allTickets.length }] : []),
    { id: 'mine', label: 'My tickets', icon: 'UserRound', count: data.myTickets.length },
    { id: 'knowledge', label: 'Knowledge base', icon: 'BookOpen', count: data.knowledge.length },
    ...(data.canSeeAll ? [{ id: 'analytics', label: 'Insights', icon: 'BarChart3' }] : []),
  ];
  const activeTab = tabs.find((t) => t.id === tab) ? tab : tabs[0].id;

  const ticketList = (list, title) => (
    <SectionCard title={title} subtitle="Track status, priority and SLA at a glance" icon="Tickets" bodyClassName="p-0 sm:p-0">
      {list.length === 0 ? (
        <EmptyState icon="LifeBuoy" title="No tickets found" description="Try a different filter or raise a new ticket." action={<Button size="sm" onClick={() => setNewOpen(true)}>Raise a ticket</Button>} />
      ) : (
        <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
          {list.map((ticket) => (
            <button key={ticket.id} onClick={() => setSelected(ticket)} className="flex w-full flex-wrap items-center gap-3 px-5 py-4 text-left transition hover:bg-ink-50/70 dark:hover:bg-white/[0.03] sm:px-6">
              <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', ticket.priority === 'Urgent' ? 'bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-300' : 'bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-300')}>
                <Icon name={ticket.priority === 'Urgent' ? 'Zap' : 'LifeBuoy'} size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{ticket.subject}</p>
                <p className="text-[11px] text-ink-400">{ticket.id} · {ticket.requester} · {ticket.categoryName}</p>
              </div>
              <Badge tone={priorityTone[ticket.priority] || 'neutral'}>{ticket.priority}</Badge>
              <StatusBadge status={ticket.status} />
              <span className="hidden text-[11px] text-ink-400 sm:inline">{relativeTime(ticket.createdAt)}</span>
              <Icon name="ChevronRight" size={15} className="text-ink-300" />
            </button>
          ))}
        </div>
      )}
    </SectionCard>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Helpdesk"
        subtitle="Raise requests, resolve issues and keep every SLA on track."
        actions={<Button size="sm" onClick={() => setNewOpen(true)}><Icon name="Plus" size={15} /> Raise a ticket</Button>}
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'Open tickets', value: data.stats.open, hint: `${data.stats.unassigned} unassigned`, icon: 'LifeBuoy', tone: 'brand' },
            { label: 'At risk', value: data.stats.atRisk, hint: 'SLA nearing breach', icon: 'TriangleAlert', tone: 'amber' },
            { label: 'Resolved this week', value: data.stats.resolvedThisWeek, hint: `Avg ${data.stats.avgResolutionHours}h`, icon: 'CheckCircle2', tone: 'emerald' },
            { label: 'CSAT', value: `${data.stats.csat} / 5`, hint: `${data.stats.slaCompliance}% SLA compliance`, icon: 'Smile', tone: 'sky' },
          ]}
        />

        <Tabs value={activeTab} onChange={setTab} tabs={tabs} variant="underline" />

        {(activeTab === 'all' || activeTab === 'mine') && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
                <Icon name="Search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tickets…" className="pl-9" />
              </div>
              <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto min-w-[150px]">
                <option value="">All statuses</option>
                {['New', 'Assigned', 'In progress', 'Waiting on requester', 'Resolved', 'Closed'].map((s) => <option key={s}>{s}</option>)}
              </Select>
              <Select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-auto min-w-[140px]">
                <option value="">All priorities</option>
                {['Urgent', 'High', 'Medium', 'Low'].map((p) => <option key={p}>{p}</option>)}
              </Select>
              <span className="text-xs font-medium text-ink-400">{filtered.length} ticket(s)</span>
            </div>
            {ticketList(filtered, activeTab === 'mine' ? 'My tickets' : 'All tickets')}
          </div>
        )}

        {activeTab === 'knowledge' && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.knowledge.map((article) => (
              <div key={article.id} className="card card-hover p-5">
                <div className="flex items-start justify-between">
                  <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"><Icon name="BookOpen" size={18} /></span>
                  <Badge tone="neutral">{article.category}</Badge>
                </div>
                <p className="mt-3 font-display text-sm font-bold text-ink-900 dark:text-white">{article.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-500 dark:text-ink-400">{article.excerpt}</p>
                <div className="mt-3 flex items-center justify-between text-[10px] text-ink-400">
                  <span className="inline-flex items-center gap-1"><Icon name="Eye" size={11} /> {article.views} views</span>
                  <span className="inline-flex items-center gap-1"><Icon name="ThumbsUp" size={11} /> {article.helpful}% helpful</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <ChartCard title="Ticket volume" subtitle="Created vs resolved this week" icon="Activity" height={280} className="lg:col-span-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.stats.volumeTrend} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" vertical={false} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="created" name="Created" fill={chartColors.brand} radius={[5, 5, 0, 0]} maxBarSize={22} />
                  <Bar dataKey="resolved" name="Resolved" fill={chartColors.teal} radius={[5, 5, 0, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <SectionCard title="By category" subtitle="Open tickets" icon="Tags">
              <div className="space-y-3">
                {data.stats.byCategory.map((item) => {
                  const total = data.stats.byCategory.reduce((sum, c) => sum + c.count, 0) || 1;
                  return (
                    <div key={item.category}>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-ink-600 dark:text-ink-300">{item.category}</span>
                        <span className="font-semibold text-ink-900 dark:text-white">{item.count}</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10">
                        <div className="h-full rounded-full" style={{ width: `${Math.round((item.count / total) * 100)}%`, backgroundColor: item.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </SectionCard>

            <SectionCard title="Service health" icon="Gauge" className="lg:col-span-3">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  ['SLA compliance', `${data.stats.slaCompliance}%`, 'Target 95%', 'ShieldCheck', 'emerald'],
                  ['Avg resolution', `${data.stats.avgResolutionHours}h`, 'First response < 2h', 'Timer', 'brand'],
                  ['CSAT', `${data.stats.csat} / 5`, 'Rolling 30 days', 'Smile', 'sky'],
                  ['Resolved this week', data.stats.resolvedThisWeek, 'Across all agents', 'CheckCircle2', 'violet'],
                ].map(([label, value, hint, icon, tone]) => (
                  <div key={label} className="surface p-4">
                    <div className="flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{label}</p><Icon name={icon} size={15} className="text-ink-400" /></div>
                    <p className="mt-2 font-display text-xl font-bold text-ink-900 dark:text-white">{value}</p>
                    <p className="text-[11px] text-ink-400">{hint}</p>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        )}
      </DataState>

      <TicketDrawer
        ticket={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        canManage={data.canSeeAll}
        agents={data.agents}
        onReply={reply}
        onUpdate={update}
        onRate={rate}
        busy={busy}
      />

      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="Raise a ticket"
        subtitle="Tell us what you need and we'll route it to the right team."
        footer={<><Button variant="outline" onClick={() => setNewOpen(false)}>Cancel</Button><Button loading={saving} onClick={createTicket} disabled={!form.subject || !form.description}>Create ticket</Button></>}
      >
        <div className="space-y-4">
          <Field label="Subject" required><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Short summary of the issue" /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {data.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </Select>
            </Field>
            <Field label="Priority">
              <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {['Low', 'Medium', 'High', 'Urgent'].map((p) => <option key={p}>{p}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Description" required><Textarea rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Add details, steps to reproduce, links…" /></Field>
        </div>
      </Modal>
    </div>
  );
}
