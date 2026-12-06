import { useState } from 'react';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, todayISO } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Drawer from '../components/ui/Drawer.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress, { CircularProgress } from '../components/ui/Progress.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { Field, Input, Select } from '../components/ui/Input.jsx';
import { DataState, StatGrid, StatusBadge, InfoRow } from '../components/common.jsx';
import Can from '../components/Can.jsx';

const taskTone = (status) => (status === 'Completed' ? 'success' : status === 'In progress' ? 'warning' : 'neutral');

function CaseDrawer({ item, open, onClose, onToggleTask, onConvert, busy }) {
  if (!item) return null;
  const done = item.tasks.filter((t) => t.status === 'Completed').length;
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={item.name}
      subtitle={`${item.role} · ${item.department}`}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
          {item.status !== 'Completed' && <Can module="Onboarding" action="administer"><Button size="sm" loading={busy === `${item.id}-convert`} onClick={() => onConvert(item)}><Icon name="UserCheck" size={14} /> Convert to employee</Button></Can>}
        </>
      }
    >
      <div className="flex items-center gap-4">
        <Avatar name={item.name} size="xl" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold text-ink-900 dark:text-white">{item.name}</p>
          <p className="text-sm text-ink-500 dark:text-ink-400">{item.role}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={item.status} />
            <Badge tone="brand">Starts {formatDate(item.startDate)}</Badge>
            <Badge tone="neutral">{item.template}</Badge>
          </div>
        </div>
        <CircularProgress value={item.progress} size={64} label={`${item.progress}%`} sublabel="Ready" />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[
          ['Manager', item.manager, 'UserRound'],
          ['Buddy', item.buddy, 'HeartHandshake'],
          ['Location', item.location, 'MapPin'],
          ['Work email', item.email, 'Mail'],
          ['Offer status', item.offerStatus, 'FileSignature'],
          ['Template', item.template, 'LayoutTemplate'],
        ].map(([label, value, icon]) => (
          <div key={label} className="surface flex items-start gap-3 p-3">
            <span className="icon-tile h-8 w-8 bg-white text-brand-500 dark:bg-white/10 dark:text-brand-300"><Icon name={icon} size={15} /></span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{label}</p>
              <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Onboarding checklist</p>
          <span className="text-[11px] font-semibold text-ink-500">{done}/{item.tasks.length} done</span>
        </div>
        <div className="space-y-2">
          {item.tasks.map((task) => (
            <button
              key={task.id}
              disabled={Boolean(busy)}
              onClick={() => onToggleTask(item, task)}
              className={cn('flex w-full items-start gap-3 rounded-xl border p-3 text-left transition disabled:opacity-60',
                task.status === 'Completed' ? 'border-emerald-200/70 bg-emerald-50/50 dark:border-emerald-500/20 dark:bg-emerald-500/10' : 'border-ink-100 hover:border-brand-200 dark:border-white/[0.07] dark:hover:border-brand-500/30')}
            >
              <span className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border',
                task.status === 'Completed' ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-ink-300 dark:border-white/20')}>
                {task.status === 'Completed' && <Icon name="Check" size={12} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn('block text-sm font-semibold', task.status === 'Completed' ? 'text-ink-400 line-through dark:text-ink-500' : 'text-ink-900 dark:text-white')}>{task.name}</span>
                <span className="mt-0.5 block text-[11px] text-ink-400">{task.owner} · due {formatDate(task.due)}</span>
              </span>
              <Badge tone={taskTone(task.status)}>{task.status}</Badge>
            </button>
          ))}
        </div>
      </div>
    </Drawer>
  );
}

export default function Onboarding() {
  const { data, loading, error, refresh } = useApi('/onboarding');
  const toast = useToast();
  const [tab, setTab] = useState('cases');
  const [selected, setSelected] = useState(null);
  const [caseOpen, setCaseOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(null);
  const [form, setForm] = useState({ name: '', role: '', department: 'Engineering', location: 'Bengaluru', startDate: todayISO(), manager: 'Priya Menon', buddy: 'Pooja Reddy' });

  const toggleTask = async (item, task) => {
    setBusy(`${item.id}-${task.id}`);
    try {
      const result = await api.patch(`/onboarding/${item.id}/tasks/${task.id}`, {});
      toast.success(result.message || 'Task updated.');
      setSelected(result.case);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not update the task.');
    } finally {
      setBusy(null);
    }
  };

  const convert = async (item) => {
    setBusy(`${item.id}-convert`);
    try {
      const result = await api.post(`/onboarding/${item.id}/convert`);
      toast.success(result.message || 'Employee record created.');
      setSelected(result.case);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not convert the case.');
    } finally {
      setBusy(null);
    }
  };

  const createCase = async () => {
    setSaving(true);
    try {
      const result = await api.post('/onboarding/cases', form);
      toast.success(result.message || 'Onboarding case created.');
      setCaseOpen(false);
      setForm({ name: '', role: '', department: 'Engineering', location: 'Bengaluru', startDate: todayISO(), manager: 'Priya Menon', buddy: 'Pooja Reddy' });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not create the case.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="People" title="Onboarding" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const tabs = [
    { id: 'cases', label: 'Cases', icon: 'UserPlus', count: data.cases.length },
    { id: 'templates', label: 'Templates', icon: 'LayoutTemplate', count: data.templates.length },
    { id: 'probation', label: 'Probation', icon: 'ShieldCheck', count: data.probation.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Onboarding"
        subtitle="Give every new joiner a warm, well-prepared first day."
        actions={<Can module="Onboarding" action="create"><Button size="sm" onClick={() => setCaseOpen(true)}><Icon name="Plus" size={15} /> New onboarding case</Button></Can>}
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'New joiners', value: data.stats.newJoiners, hint: 'Next 30 days', icon: 'UserPlus', tone: 'brand' },
            { label: 'In progress', value: data.stats.inProgress, hint: 'Active onboarding', icon: 'LoaderCircle', tone: 'sky' },
            { label: 'Completed this month', value: data.stats.completedThisMonth, hint: 'Fully onboarded', icon: 'CheckCircle2', tone: 'emerald' },
            { label: 'Overdue tasks', value: data.stats.overdueTasks, hint: `${data.stats.pendingDocuments} documents pending`, icon: 'TriangleAlert', tone: 'amber' },
          ]}
        />

        <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

        {tab === 'cases' && (
          <div className="grid gap-4 lg:grid-cols-2">
            {data.cases.map((item) => {
              const done = item.tasks.filter((t) => t.status === 'Completed').length;
              const overdue = item.tasks.filter((t) => t.status !== 'Completed' && new Date(t.due) < new Date()).length;
              return (
                <button key={item.id} onClick={() => setSelected(item)} className="card card-hover p-5 text-left">
                  <div className="flex items-start gap-4">
                    <Avatar name={item.name} size="lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-base font-bold text-ink-900 dark:text-white">{item.name}</p>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="text-[11px] text-ink-400">{item.role} · {item.department} · starts {formatDate(item.startDate)}</p>
                      <div className="mt-3">
                        <Progress value={item.progress} tone={item.progress >= 100 ? 'emerald' : 'brand'} showLabel label={`${done}/${item.tasks.length} tasks complete`} />
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-ink-500 dark:text-ink-400">
                        <span className="inline-flex items-center gap-1"><Icon name="UserRound" size={12} /> {item.manager}</span>
                        <span className="inline-flex items-center gap-1"><Icon name="HeartHandshake" size={12} /> {item.buddy}</span>
                        {overdue > 0 && <span className="inline-flex items-center gap-1 font-semibold text-rose-500"><Icon name="TriangleAlert" size={12} /> {overdue} overdue</span>}
                      </div>
                    </div>
                    <CircularProgress value={item.progress} size={56} label={`${item.progress}%`} />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {tab === 'templates' && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {data.templates.map((template) => (
              <div key={template.id} className="card card-hover p-5">
                <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"><Icon name="LayoutTemplate" size={18} /></span>
                <p className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">{template.name}</p>
                <p className="text-[11px] text-ink-400">{template.appliesTo}</p>
                <div className="mt-4 space-y-2">
                  <InfoRow label="Tasks" value={`${template.tasks} steps`} />
                  <InfoRow label="Duration" value={template.duration} />
                  <InfoRow label="Owner" value={template.owner} />
                </div>
                <Button variant="outline" size="sm" className="mt-4 w-full" onClick={() => { setForm((current) => ({ ...current, department: template.name })); setCaseOpen(true); }}>
                  Use template
                </Button>
              </div>
            ))}
          </div>
        )}

        {tab === 'probation' && (
          <SectionCard title="Probation tracker" subtitle="Confirm or extend probation before it lapses" icon="ShieldCheck" bodyClassName="p-0 sm:p-0">
            {data.probation.length === 0 ? <EmptyState icon="ShieldCheck" title="No probation cases" /> : (
              <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                {data.probation.map((item) => (
                  <div key={item.employeeId} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
                    <Avatar name={item.employee} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink-900 dark:text-white">{item.employee}</p>
                      <p className="text-[11px] text-ink-400">{item.role} · manager {item.manager}</p>
                    </div>
                    <div className="hidden text-right sm:block">
                      <p className="text-[10px] font-semibold uppercase text-ink-400">Ends</p>
                      <p className="text-xs font-semibold text-ink-900 dark:text-white">{formatDate(item.endDate)}</p>
                    </div>
                    <div className="w-32">
                      <Progress value={item.progress} tone={item.progress >= 100 ? 'emerald' : 'amber'} size="sm" />
                      <p className="mt-1 text-[10px] text-ink-400">{item.progress}% complete</p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}
      </DataState>

      <CaseDrawer item={selected} open={Boolean(selected)} onClose={() => setSelected(null)} onToggleTask={toggleTask} onConvert={convert} busy={busy} />

      <Modal
        open={caseOpen}
        onClose={() => setCaseOpen(false)}
        title="New onboarding case"
        subtitle="Create a checklist and get the whole team ready."
        footer={<><Button variant="outline" onClick={() => setCaseOpen(false)}>Cancel</Button><Button loading={saving} onClick={createCase} disabled={!form.name || !form.role}>Create case</Button></>}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" required><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="New joiner name" /></Field>
          <Field label="Role" required><Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="e.g. Backend Engineer" /></Field>
          <Field label="Department"><Select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>{['Engineering', 'Design', 'Data', 'People', 'Finance', 'Sales', 'Marketing', 'Operations'].map((d) => <option key={d}>{d}</option>)}</Select></Field>
          <Field label="Location"><Select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>{['Bengaluru', 'Mumbai', 'Pune', 'Hyderabad', 'Chennai', 'Remote'].map((l) => <option key={l}>{l}</option>)}</Select></Field>
          <Field label="Start date" required><Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></Field>
          <Field label="Manager"><Input value={form.manager} onChange={(e) => setForm({ ...form, manager: e.target.value })} /></Field>
          <Field label="Buddy"><Input value={form.buddy} onChange={(e) => setForm({ ...form, buddy: e.target.value })} /></Field>
        </div>
      </Modal>
    </div>
  );
}
