import { useEffect, useMemo, useState } from 'react';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { addDaysISO, dayName, dayNumber, formatDate, startOfWeekISO, todayISO } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Modal from '../components/ui/Modal.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress, { CircularProgress } from '../components/ui/Progress.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Field, Input, Select, Textarea } from '../components/ui/Input.jsx';
import { Table, Th, Td, Tr } from '../components/ui/Table.jsx';
import { DataState, StatGrid, StatusBadge, PersonLine, InfoRow } from '../components/common.jsx';
import Can from '../components/Can.jsx';

export default function Timesheets() {
  const [weekStart, setWeekStart] = useState(startOfWeekISO());
  const { data, loading, error, refresh } = useApi(`/timesheets?weekStart=${weekStart}`);
  const approvalsApi = useApi('/timesheets/approvals');
  const toast = useToast();
  const [entryOpen, setEntryOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(null);
  const [form, setForm] = useState({ id: null, date: todayISO(), projectId: '', taskId: '', hours: 4, description: '' });

  const projects = data?.projects || [];
  const activeProject = projects.find((project) => project.id === form.projectId);

  useEffect(() => {
    if (!data) return;
    if (!form.projectId && projects.length) {
      setForm((current) => ({ ...current, projectId: projects[0].id, taskId: projects[0].tasks?.[0]?.id || '' }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const openNew = (date) => {
    const project = projects[0];
    setForm({
      id: null,
      date: date || (weekStart <= todayISO() && todayISO() <= addDaysISO(weekStart, 6) ? todayISO() : weekStart),
      projectId: project?.id || '',
      taskId: project?.tasks?.[0]?.id || '',
      hours: 4,
      description: '',
    });
    setEntryOpen(true);
  };

  const openEdit = (entry) => {
    setForm({ id: entry.id, date: entry.date, projectId: entry.projectId, taskId: entry.taskId || '', hours: entry.hours, description: entry.description || '' });
    setEntryOpen(true);
  };

  const saveEntry = async () => {
    setSaving(true);
    try {
      const result = await api.post('/timesheets/entries', form);
      toast.success(result.message || 'Timesheet saved.');
      setEntryOpen(false);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not save this entry.');
    } finally {
      setSaving(false);
    }
  };

  const removeEntry = async (entry) => {
    setBusy(entry.id);
    try {
      await api.delete(`/timesheets/entries/${entry.id}`);
      toast.success('Draft entry removed.');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not remove this entry.');
    } finally {
      setBusy(null);
    }
  };

  const submitWeek = async () => {
    setBusy('submit');
    try {
      const result = await api.post('/timesheets/submit', { weekStart });
      toast.success(result.message || 'Timesheet submitted.');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not submit the timesheet.');
    } finally {
      setBusy(null);
    }
  };

  const decideTeam = async (approval, decision) => {
    setBusy(`${approval.employeeId}-${decision}`);
    try {
      const result = await api.post(`/timesheets/approvals/${approval.employeeId}/decision`, { decision });
      toast.success(result.message || 'Timesheet updated.');
      await approvalsApi.refresh();
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not update the timesheet.');
    } finally {
      setBusy(null);
    }
  };

  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDaysISO(weekStart, i)), [weekStart]);

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Time & Work" title="Timesheets" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const summary = data.summary;
  const teamApprovals = approvalsApi.data?.approvals || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Time & Work"
        title="Timesheets"
        subtitle="Log your week, keep projects healthy and submit for approval."
        actions={
          <Can module="Timesheets" action="create">
            <>
              <Button variant="outline" size="sm" disabled={!projects.length} onClick={() => openNew()}><Icon name="Plus" size={15} /> Add entry</Button>
              <Button size="sm" loading={busy === 'submit'} disabled={data.status !== 'Draft'} onClick={submitWeek}>
                <Icon name="Send" size={15} /> Submit week
              </Button>
            </>
          </Can>
        }
      />

      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setWeekStart(addDaysISO(weekStart, -7))}><Icon name="ChevronLeft" size={15} /></Button>
          <div className="px-2 text-center">
            <p className="font-display text-sm font-bold text-ink-900 dark:text-white">{formatDate(weekStart)} – {formatDate(data.weekEnd)}</p>
            <p className="text-[10px] text-ink-400">Week starting Monday</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setWeekStart(addDaysISO(weekStart, 7))}><Icon name="ChevronRight" size={15} /></Button>
          <Button variant="ghost" size="sm" onClick={() => setWeekStart(startOfWeekISO())}>This week</Button>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={data.status} />
          {data.submittedAt && <span className="text-[11px] text-ink-400">Submitted {formatDate(data.submittedAt)}</span>}
        </div>
      </div>

      <StatGrid
        stats={[
          { label: 'Total hours', value: `${summary.totalHours}h`, hint: `Target ${summary.targetHours}h`, icon: 'Timer', tone: 'brand' },
          { label: 'Billable', value: `${summary.billableHours}h`, hint: `${summary.billablePercent}% of total`, icon: 'CircleDollarSign', tone: 'emerald' },
          { label: 'Remaining', value: `${Math.max(0, summary.remaining)}h`, hint: 'To hit 40h', icon: 'Hourglass', tone: 'amber' },
          { label: 'Days logged', value: `${summary.daysLogged}/5`, hint: 'Working days', icon: 'CalendarCheck2', tone: 'sky' },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4 dark:border-white/[0.06]">
              <div><h3 className="font-display text-base font-semibold text-ink-900 dark:text-white">Weekly grid</h3><p className="text-xs text-ink-500 dark:text-ink-400">Click a day to add hours</p></div>
              <Badge tone="neutral">{summary.totalHours}h / 40h</Badge>
            </div>
            <div className="divide-y divide-ink-100 dark:divide-white/[0.05]">
              {weekDays.map((date) => {
                const entries = data.byDay[date] || [];
                const total = entries.reduce((sum, entry) => sum + entry.hours, 0);
                const weekend = [0, 6].includes(new Date(date).getDay());
                return (
                  <div key={date} className={cn('flex gap-3 px-4 py-3.5', weekend && 'bg-ink-50/40 dark:bg-white/[0.015]')}>
                    <div className="w-14 shrink-0 text-center">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{dayName(date)}</p>
                      <p className={cn('mt-0.5 font-display text-xl font-bold', date === todayISO() ? 'text-brand-600 dark:text-brand-300' : 'text-ink-900 dark:text-white')}>{dayNumber(date)}</p>
                      <p className="mt-0.5 text-[10px] font-semibold text-ink-400">{total ? `${total}h` : '—'}</p>
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      {entries.length === 0 ? (
                        <button onClick={() => openNew(date)} className="flex w-full items-center gap-2 rounded-xl border border-dashed border-ink-200 px-3 py-3 text-xs font-medium text-ink-400 transition hover:border-brand-300 hover:text-brand-600 dark:border-white/10 dark:hover:border-brand-500/40">
                          <Icon name="Plus" size={14} /> {weekend ? 'Log weekend work' : 'Add hours'}
                        </button>
                      ) : (
                        entries.map((entry) => (
                          <div key={entry.id} className="group flex items-center gap-2.5 rounded-xl border border-ink-100 bg-white px-3 py-2.5 transition hover:border-brand-200 dark:border-white/[0.07] dark:bg-white/[0.02]">
                            <span className="h-8 w-1 rounded-full" style={{ backgroundColor: entry.projectColor }} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-ink-900 dark:text-white">{entry.projectName}</p>
                              <p className="truncate text-[10px] text-ink-400">{entry.taskName} · {entry.description || 'No notes'}</p>
                            </div>
                            <span className="font-mono text-xs font-bold text-ink-900 dark:text-white">{entry.hours}h</span>
                            <Badge tone={entry.billable ? 'success' : 'neutral'}>{entry.billable ? 'Billable' : 'Internal'}</Badge>
                            {entry.status === 'Draft' && (
                              <div className="flex opacity-0 transition group-hover:opacity-100">
                                <button onClick={() => openEdit(entry)} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10"><Icon name="Pencil" size={13} /></button>
                                <button onClick={() => removeEntry(entry)} disabled={busy === entry.id} className="rounded-lg p-1.5 text-ink-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"><Icon name="Trash2" size={13} /></button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                      {entries.length > 0 && (
                        <button onClick={() => openNew(date)} className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-300"><Icon name="Plus" size={12} /> Add another entry</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {teamApprovals.length > 0 && (
            <SectionCard title="Team timesheets" subtitle="Submitted weeks waiting for your approval" icon="UsersRound">
              <div className="space-y-3">
                {teamApprovals.map((approval) => (
                  <div key={approval.employeeId} className="rounded-xl border border-ink-100 p-3.5 dark:border-white/[0.07]">
                    <div className="flex flex-wrap items-center gap-3">
                      <PersonLine name={approval.employee} subtitle={`${approval.entries.length} entries`} size="sm" className="flex-1" />
                      <span className="font-mono text-sm font-bold text-ink-900 dark:text-white">{approval.totalHours}h</span>
                      <div className="flex gap-1.5">
                        <Can module="Timesheets" action="approve">
                          <>
                            <Button size="xs" variant="success" loading={busy === `${approval.employeeId}-approve`} onClick={() => decideTeam(approval, 'approve')}>Approve</Button>
                            <Button size="xs" variant="outline" loading={busy === `${approval.employeeId}-return`} onClick={() => decideTeam(approval, 'return')}>Return</Button>
                          </>
                        </Can>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {approval.entries.map((entry) => (
                        <span key={entry.id} className="rounded-lg bg-ink-50 px-2 py-1 text-[10px] font-medium text-ink-500 dark:bg-white/[0.05] dark:text-ink-300">{entry.date.slice(5)} · {entry.projectName} · {entry.hours}h</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}
        </div>

        <div className="space-y-6">
          <SectionCard title="Week summary" icon="Gauge">
            <div className="flex items-center justify-between">
              <CircularProgress value={(summary.totalHours / summary.targetHours) * 100} size={86} stroke={8} sublabel="of target" />
              <div className="space-y-2 text-right text-xs">
                <p><span className="font-bold text-ink-900 dark:text-white">{summary.totalHours}h</span> <span className="text-ink-400">logged</span></p>
                <p><span className="font-bold text-emerald-600 dark:text-emerald-300">{summary.billableHours}h</span> <span className="text-ink-400">billable</span></p>
                <p><span className="font-bold text-ink-900 dark:text-white">{summary.nonBillableHours}h</span> <span className="text-ink-400">internal</span></p>
              </div>
            </div>
            <div className="mt-4"><Progress value={summary.billablePercent} tone="emerald" size="sm" showLabel label="Billable ratio" /></div>
          </SectionCard>

          <SectionCard title="By project" icon="FolderKanban">
            {summary.byProject.length === 0 ? <p className="py-2 text-xs text-ink-400">No project hours logged this week.</p> : (
              <div className="space-y-3.5">
                {summary.byProject.map((project) => (
                  <div key={project.projectId}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-semibold text-ink-700 dark:text-ink-200"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: project.color }} />{project.name}</span>
                      <span className="font-mono text-[11px] text-ink-500">{project.hours}h</span>
                    </div>
                    <Progress value={(project.hours / Math.max(1, summary.totalHours)) * 100} tone="brand" size="sm" />
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Timesheet policy" icon="ShieldCheck">
            <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
              <InfoRow label="Cadence" value={data.policies.cadence} />
              <InfoRow label="Deadline" value={data.policies.submissionDeadline} />
              <InfoRow label="Minimum" value={`${data.policies.minimumHours}h`} />
              <InfoRow label="Maximum" value={`${data.policies.maximumHours}h`} />
              <InfoRow label="Lock period" value={`${data.policies.lockPeriodDays} days`} />
              <InfoRow label="Approval" value={data.policies.approval} />
            </div>
          </SectionCard>

          <SectionCard title="Recent weeks" icon="History" bodyClassName="p-0 sm:p-0">
            <div className="divide-y divide-ink-100 dark:divide-white/[0.05]">
              {data.weeks.map((week) => (
                <button key={week.weekStart} onClick={() => setWeekStart(week.weekStart)} className="flex w-full items-center justify-between px-5 py-3 text-left transition hover:bg-ink-50/60 dark:hover:bg-white/[0.02]">
                  <div><p className="text-xs font-semibold text-ink-900 dark:text-white">Week of {formatDate(week.weekStart)}</p><p className="text-[10px] text-ink-400">{week.totalHours || 0}h</p></div>
                  <StatusBadge status={week.status} />
                </button>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>

      <Modal
        open={entryOpen}
        onClose={() => setEntryOpen(false)}
        title={form.id ? 'Edit timesheet entry' : 'Add timesheet entry'}
        subtitle="Log time against a project and task."
        footer={<><Button variant="outline" onClick={() => setEntryOpen(false)}>Cancel</Button><Button loading={saving} onClick={saveEntry}>{form.id ? 'Save changes' : 'Add entry'}</Button></>}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date" required><Input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></Field>
          <Field label="Hours" required><Input type="number" min="0.5" max="12" step="0.5" value={form.hours} onChange={(event) => setForm({ ...form, hours: event.target.value })} /></Field>
          <Field label="Project" required className="sm:col-span-2">
            <Select value={form.projectId} onChange={(event) => {
              const project = projects.find((item) => item.id === event.target.value);
              setForm({ ...form, projectId: event.target.value, taskId: project?.tasks?.[0]?.id || '' });
            }}>
              {projects.map((project) => <option key={project.id} value={project.id}>{project.name} · {project.client}</option>)}
            </Select>
          </Field>
          <Field label="Task" className="sm:col-span-2">
            <Select value={form.taskId} onChange={(event) => setForm({ ...form, taskId: event.target.value })}>
              <option value="">General / no task</option>
              {(activeProject?.tasks || []).map((task) => <option key={task.id} value={task.id}>{task.name} {task.billable ? '· billable' : ''}</option>)}
            </Select>
          </Field>
          <Field label="Notes" className="sm:col-span-2"><Textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What did you work on?" /></Field>
        </div>
      </Modal>
    </div>
  );
}
