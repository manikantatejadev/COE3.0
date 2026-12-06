import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { daysBetween, formatDate, todayISO } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Drawer from '../components/ui/Drawer.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress from '../components/ui/Progress.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Can from '../components/Can.jsx';
import { Field, Input, Select, Textarea, Checkbox } from '../components/ui/Input.jsx';
import { DataState, StatGrid, StatusBadge, Timeline, InfoRow, PersonLine } from '../components/common.jsx';

export default function Leave() {
  const { data, loading, error, refresh } = useApi('/leave');
  const toast = useToast();
  const { can } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState('requests');
  const [applyOpen, setApplyOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(null);
  const [form, setForm] = useState({ typeId: '', fromDate: todayISO(), toDate: todayISO(), halfDay: false, reason: '' });

  useEffect(() => {
    if (searchParams.get('action') === 'apply') {
      setApplyOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('action');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (data?.types?.length && !form.typeId) setForm((current) => ({ ...current, typeId: data.types[0].id }));
  }, [data, form.typeId]);

  const submit = async () => {
    setSaving(true);
    try {
      const result = await api.post('/leave/requests', form);
      toast.success(result.message || 'Leave request submitted.');
      setApplyOpen(false);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not submit the leave request.');
    } finally {
      setSaving(false);
    }
  };

  const decide = async (request, decision) => {
    setBusy(`${request.id}-${decision}`);
    try {
      const result = await api.post(`/leave/requests/${request.id}/decision`, { decision });
      toast.success(result.message || 'Leave request updated.');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not update the request.');
    } finally {
      setBusy(null);
    }
  };

  const cancel = async (request) => {
    setBusy(`${request.id}-cancel`);
    try {
      const result = await api.post(`/leave/requests/${request.id}/cancel`);
      toast.success(result.message || 'Leave request cancelled.');
      setSelected(null);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not cancel the request.');
    } finally {
      setBusy(null);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Time & Work" title="Leave" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const days = form.halfDay ? 0.5 : daysBetween(form.fromDate, form.toDate);
  const selectedType = data.types.find((type) => type.id === form.typeId);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Time & Work"
        title="Leave"
        subtitle="Plan time off, track balances and approve your team's requests."
        actions={<Can module="Leave" action="create"><Button size="sm" onClick={() => setApplyOpen(true)}><Icon name="Plus" size={15} /> Apply for leave</Button></Can>}
      />

      <StatGrid
        stats={[
          { label: 'Available', value: `${data.stats.available} days`, hint: 'Across all types', icon: 'Palmtree', tone: 'brand' },
          { label: 'Used this year', value: `${data.stats.used} days`, hint: 'Approved leave', icon: 'CalendarCheck2', tone: 'emerald' },
          { label: 'Pending', value: `${data.stats.pending} days`, hint: 'Awaiting approval', icon: 'Hourglass', tone: 'amber' },
          { label: 'Team on leave', value: data.stats.teamOnLeave, hint: 'In your team', icon: 'UsersRound', tone: 'violet' },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {data.balances.map((balance) => (
          <button key={balance.typeId} onClick={() => can('Leave', 'create') && (setForm((current) => ({ ...current, typeId: balance.typeId })), setApplyOpen(true))} className="card card-hover p-4 text-left">
            <div className="flex items-center justify-between">
              <span className="h-8 w-8 rounded-lg" style={{ backgroundColor: `${balance.color}1f`, color: balance.color }}><span className="flex h-full w-full items-center justify-center"><Icon name="Palmtree" size={15} /></span></span>
              <span className="text-[10px] font-bold uppercase text-ink-400">{balance.code}</span>
            </div>
            <p className="mt-3 text-xs font-semibold text-ink-700 dark:text-ink-200">{balance.type}</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">{balance.available}<span className="ml-1 text-[11px] font-medium text-ink-400">days left</span></p>
            <div className="mt-2"><Progress value={(balance.available / balance.total) * 100} tone="brand" size="sm" /></div>
          </button>
        ))}
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'requests', label: 'My requests', count: data.requests.length, icon: 'FileText' },
          { id: 'approvals', label: 'Approvals', count: data.approvals.length, icon: 'CheckSquare' },
          { id: 'calendar', label: 'Team calendar', count: data.calendar.length, icon: 'CalendarDays' },
          { id: 'policy', label: 'Policy & holidays', icon: 'ShieldCheck' },
        ]}
      />

      {tab === 'requests' && (
        <SectionCard title="My leave requests" subtitle="Your applications and their status" icon="Palmtree" bodyClassName="p-0 sm:p-0">
          {data.requests.length === 0 ? (
            <EmptyState icon="Palmtree" title="No leave requests yet" description="When you apply for time off, it will appear here." action={<Button size="sm" onClick={() => setApplyOpen(true)}>Apply for leave</Button>} />
          ) : (
            <div className="divide-y divide-ink-100 dark:divide-white/[0.05]">
              {data.requests.map((request) => (
                <button key={request.id} onClick={() => setSelected(request)} className="flex w-full flex-wrap items-center gap-3 px-4 py-4 text-left transition hover:bg-ink-50/60 dark:hover:bg-white/[0.02]">
                  <span className="h-10 w-1 rounded-full" style={{ backgroundColor: data.types.find((type) => type.id === request.typeId)?.color || '#7c5cfc' }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink-900 dark:text-white">{request.type} · {request.days} day{request.days > 1 ? 's' : ''}</p>
                    <p className="text-xs text-ink-500 dark:text-ink-400">{formatDate(request.fromDate)} → {formatDate(request.toDate)}</p>
                    <p className="mt-0.5 text-[10px] text-ink-400">Applied {formatDate(request.appliedOn)} · Approver {request.approverName}</p>
                  </div>
                  <StatusBadge status={request.status} />
                  <Icon name="ChevronRight" size={16} className="text-ink-300" />
                </button>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {tab === 'approvals' && (
        <SectionCard title="Team approvals" subtitle="Leave requests waiting on you" icon="CheckSquare" bodyClassName="p-0 sm:p-0">
          {data.approvals.length === 0 ? (
            <EmptyState icon="CheckCheck" title="No pending approvals" description="Your team's leave requests are all handled." />
          ) : (
            <div className="divide-y divide-ink-100 dark:divide-white/[0.05]">
              {data.approvals.map((request) => (
                <div key={request.id} className="flex flex-wrap items-center gap-3 px-4 py-4">
                  <PersonLine name={request.employeeName} subtitle={`${request.type} · ${request.days} day${request.days > 1 ? 's' : ''}`} className="min-w-[220px] flex-1" />
                  <div className="text-xs text-ink-500 dark:text-ink-400">{formatDate(request.fromDate)} → {formatDate(request.toDate)}</div>
                  <div className="flex items-center gap-1.5">
                    <Can module="Leave" action="approve">
                      <>
                        <Button size="xs" variant="success" loading={busy === `${request.id}-approve`} onClick={() => decide(request, 'approve')}>Approve</Button>
                        <Button size="xs" variant="outline" loading={busy === `${request.id}-reject`} onClick={() => decide(request, 'reject')}>Reject</Button>
                      </>
                    </Can>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {tab === 'calendar' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <SectionCard title="Team leave calendar" subtitle="Approved and pending time off" icon="CalendarDays" bodyClassName="p-0 sm:p-0">
              {data.calendar.length === 0 ? (
                <EmptyState icon="CalendarDays" title="No team leave scheduled" description="Upcoming time off will show here." />
              ) : (
                <div className="divide-y divide-ink-100 dark:divide-white/[0.05]">
                  {data.calendar.map((event) => (
                    <div key={event.id} className="flex items-center gap-3 px-4 py-3">
                      <PersonLine name={event.employeeName} subtitle={event.type} size="sm" className="flex-1" />
                      <div className="text-right text-xs text-ink-500 dark:text-ink-400">
                        <p className="font-semibold text-ink-800 dark:text-ink-100">{formatDate(event.fromDate)}</p>
                        <p className="text-[10px]">to {formatDate(event.toDate)}</p>
                      </div>
                      <StatusBadge status={event.status} />
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>
          <div className="space-y-6">
            <SectionCard title="Holidays" icon="CalendarCheck2">
              <div className="space-y-3">
                {data.holidays.map((holiday) => (
                  <div key={holiday.date} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 flex-col items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
                      <span className="text-[9px] font-bold uppercase">{new Date(holiday.date).toLocaleDateString('en-IN', { month: 'short' })}</span>
                      <span className="text-xs font-bold leading-none">{new Date(holiday.date).getDate()}</span>
                    </span>
                    <div className="min-w-0"><p className="truncate text-xs font-semibold text-ink-900 dark:text-white">{holiday.name}</p><p className="text-[10px] text-ink-400">{holiday.type}</p></div>
                  </div>
                ))}
              </div>
            </SectionCard>
            <SectionCard title="Leave summary" icon="Gauge">
              <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                <InfoRow label="Requests this year" value={data.stats.requestsThisYear} />
                <InfoRow label="Available" value={`${data.stats.available} days`} />
                <InfoRow label="Used" value={`${data.stats.used} days`} />
                <InfoRow label="Pending" value={`${data.stats.pending} days`} />
              </div>
            </SectionCard>
          </div>
        </div>
      )}

      {tab === 'policy' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard title="Leave policy" subtitle={`Policy year ${data.policy.year}`} icon="ShieldCheck">
            <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
              <InfoRow label="Accrual" value={data.policy.accrual} />
              <InfoRow label="Carry forward" value={data.policy.carryForward} />
              <InfoRow label="Notice period" value={data.policy.noticePeriod} />
              <InfoRow label="Document required" value={data.policy.documentRequired} />
              <InfoRow label="Probation" value={data.policy.probation} />
              <InfoRow label="Blackout dates" value={data.policy.blackoutDates.join(', ')} />
            </div>
          </SectionCard>
          <SectionCard title="Leave types" icon="List" bodyClassName="p-0 sm:p-0">
            <div className="divide-y divide-ink-100 dark:divide-white/[0.05]">
              {data.types.map((type) => (
                <div key={type.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="h-9 w-9 rounded-lg" style={{ backgroundColor: `${type.color}1f`, color: type.color }}><span className="flex h-full w-full items-center justify-center"><Icon name="Palmtree" size={16} /></span></span>
                  <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-ink-900 dark:text-white">{type.name}</p><p className="text-[11px] text-ink-400">{type.annual} days/year · {type.noticeDays}d notice</p></div>
                  <div className="flex gap-1.5">
                    {type.carryForward && <Badge tone="info">Carry forward</Badge>}
                    {type.requiresDocument && <Badge tone="warning">Document</Badge>}
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title="Apply for leave"
        subtitle="Submit a request to your reporting manager."
        footer={<><Button variant="outline" onClick={() => setApplyOpen(false)}>Cancel</Button><Button loading={saving} onClick={submit}>Submit request</Button></>}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Leave type" required className="sm:col-span-2">
            <Select value={form.typeId} onChange={(event) => setForm({ ...form, typeId: event.target.value })}>
              {data.types.map((type) => <option key={type.id} value={type.id}>{type.name} · {type.annual} days/year</option>)}
            </Select>
          </Field>
          <Field label="From" required><Input type="date" value={form.fromDate} onChange={(event) => setForm({ ...form, fromDate: event.target.value })} /></Field>
          <Field label="To" required><Input type="date" value={form.toDate} onChange={(event) => setForm({ ...form, toDate: event.target.value })} /></Field>
          <div className="sm:col-span-2 flex items-center justify-between rounded-xl bg-brand-50/70 px-4 py-3 dark:bg-brand-500/10">
            <div className="flex items-center gap-2 text-sm font-semibold text-brand-800 dark:text-brand-100"><Icon name="CalendarDays" size={16} /> {days} day{days === 1 ? '' : 's'} requested</div>
            <Checkbox label="Half day" checked={form.halfDay} onChange={(event) => setForm({ ...form, halfDay: event.target.checked })} />
          </div>
          <Field label="Reason" className="sm:col-span-2" hint={selectedType?.requiresDocument ? 'Supporting document may be required for this leave type.' : undefined}>
            <Textarea value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} placeholder="Tell your manager a little about the time off…" />
          </Field>
        </div>
      </Modal>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.type} request` : ''}
        subtitle={selected ? `${formatDate(selected.fromDate)} → ${formatDate(selected.toDate)} · ${selected.days} day(s)` : ''}
        footer={
          selected && ['Pending', 'Approved'].includes(selected.status) ? (
            <>
              <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
              <Button variant="danger" loading={busy === `${selected.id}-cancel`} onClick={() => cancel(selected)}>Cancel request</Button>
            </>
          ) : <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-2xl bg-ink-50/80 p-4 dark:bg-white/[0.04]">
              <div><p className="text-sm font-bold text-ink-900 dark:text-white">{selected.type}</p><p className="text-xs text-ink-500 dark:text-ink-400">{selected.reason || 'No reason provided'}</p></div>
              <StatusBadge status={selected.status} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">From</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{formatDate(selected.fromDate)}</p></div>
              <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">To</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{formatDate(selected.toDate)}</p></div>
              <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Days</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{selected.days}</p></div>
              <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Approver</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{selected.approverName}</p></div>
            </div>
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-wide text-ink-400">Approval timeline</p>
              <Timeline items={selected.timeline || []} />
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
