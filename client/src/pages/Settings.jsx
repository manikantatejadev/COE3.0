import { useEffect, useMemo, useState } from 'react';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDateTime, relativeTime } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Field, Input, Select } from '../components/ui/Input.jsx';
import { DataState, StatGrid, StatusBadge, Notice, InfoRow } from '../components/common.jsx';
import Can from '../components/Can.jsx';
import AppearanceControls from '../components/AppearanceControls.jsx';

const severityTone = { info: 'info', warning: 'warning', error: 'danger' };

export default function Settings() {
  const { data, loading, error, refresh } = useApi('/admin');
  const toast = useToast();
  const [tab, setTab] = useState('company');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(null);
  const [auditModule, setAuditModule] = useState('');
  const [auditSearch, setAuditSearch] = useState('');

  useEffect(() => {
    if (data?.company) setForm(data.company);
  }, [data]);

  const auditLogs = useMemo(() => {
    if (!data) return [];
    const q = auditSearch.toLowerCase();
    return data.auditLogs.filter((log) =>
      (!auditModule || log.module === auditModule) &&
      (!q || [log.actor, log.action, log.entity, log.module].join(' ').toLowerCase().includes(q))
    );
  }, [data, auditModule, auditSearch]);

  const saveCompany = async () => {
    setSaving(true);
    try {
      const result = await api.patch('/admin', form);
      toast.success(result.message || 'Company settings saved.');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  const toggleIntegration = async (integration) => {
    setBusy(integration.id);
    try {
      const result = await api.post(`/admin/integrations/${integration.id}/toggle`);
      toast.success(result.message || 'Integration updated.');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not update the integration.');
    } finally {
      setBusy(null);
    }
  };

  if (error?.status === 403) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Admin" title="Settings & Admin" subtitle="Company configuration and governance." />
        <Notice icon="Lock" tone="warning" title="Restricted area">
          Settings are available to HR Admins, Super Admins and Executives. You can still manage your own profile and preferences from the account menu.
        </Notice>
        <SectionCard title="What lives here" icon="Settings2">
          <div className="grid gap-3 sm:grid-cols-2">
            {['Company profile and branding', 'Roles and permission matrix', 'Approval workflows', 'Integrations and SSO', 'Audit trail', 'Background jobs'].map((item) => (
              <div key={item} className="flex items-center gap-2 rounded-xl bg-ink-50 px-3 py-2 text-sm text-ink-600 dark:bg-white/[0.04] dark:text-ink-300"><Icon name="Check" size={14} className="text-brand-500" /> {item}</div>
            ))}
          </div>
        </SectionCard>
      </div>
    );
  }

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Admin" title="Settings & Admin" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const tabs = [
    { id: 'company', label: 'Company', icon: 'Building2' },
    { id: 'roles', label: 'Roles & permissions', icon: 'ShieldCheck', count: data.roles.length },
    { id: 'workflows', label: 'Workflows', icon: 'GitBranch', count: data.workflows.length },
    { id: 'integrations', label: 'Integrations', icon: 'Plug', count: data.integrations.length },
    { id: 'audit', label: 'Audit log', icon: 'ScrollText', count: data.auditLogs.length },
    { id: 'jobs', label: 'Jobs', icon: 'RefreshCw', count: data.jobQueue.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Settings & Admin"
        subtitle="Configure COE3.0 for your organisation — roles, workflows and governance."
        actions={tab === 'company' ? <Can module="Settings" action="administer"><Button size="sm" loading={saving} onClick={saveCompany}><Icon name="Save" size={15} /> Save changes</Button></Can> : null}
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'Users', value: data.stats.users, hint: `${data.stats.roles} roles`, icon: 'UsersRound', tone: 'brand' },
            { label: 'Integrations', value: data.stats.integrationsConnected, hint: `${data.stats.integrationsAvailable} available`, icon: 'Plug', tone: 'sky' },
            { label: 'Audit events', value: data.stats.auditEvents, hint: `${data.stats.failedJobs} failed jobs`, icon: 'ScrollText', tone: 'violet' },
            { label: 'Uptime', value: data.stats.uptime, hint: `${data.stats.storageUsed} of ${data.stats.storageLimit} used`, icon: 'Activity', tone: 'emerald' },
          ]}
        />

        <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

        {tab === 'company' && form && (
          <div className="grid gap-6 lg:grid-cols-3">
            <SectionCard title="Company profile" subtitle="Legal and contact details" icon="Building2" className="lg:col-span-2">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Brand name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
                <Field label="Legal name"><Input value={form.legalName} onChange={(e) => setForm({ ...form, legalName: e.target.value })} /></Field>
                <Field label="Domain"><Input value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} /></Field>
                <Field label="Industry"><Input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} /></Field>
                <Field label="Timezone"><Input value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} /></Field>
                <Field label="Currency"><Input value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} /></Field>
                <Field label="Fiscal year"><Input value={form.fiscalYear} onChange={(e) => setForm({ ...form, fiscalYear: e.target.value })} /></Field>
                <Field label="Workweek"><Input value={form.workweek} onChange={(e) => setForm({ ...form, workweek: e.target.value })} /></Field>
                <Field label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
                <Field label="Support email"><Input value={form.supportEmail} onChange={(e) => setForm({ ...form, supportEmail: e.target.value })} /></Field>
                <Field label="GSTIN"><Input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} /></Field>
                <Field label="CIN"><Input value={form.cin} onChange={(e) => setForm({ ...form, cin: e.target.value })} /></Field>
                <Field label="Registered address" className="sm:col-span-2"><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
              </div>
              <div className="mt-4 flex justify-end"><Can module="Settings" action="administer"><Button loading={saving} onClick={saveCompany}><Icon name="Save" size={15} /> Save changes</Button></Can></div>
            </SectionCard>

            <div className="space-y-6">
              <SectionCard title="Appearance" icon="Palette" subtitle="Personal theme & accent color">
                <AppearanceControls />
              </SectionCard>

              <SectionCard title="Localisation" icon="Globe2">
                <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                  <InfoRow label="Locale" value={form.locale} />
                  <InfoRow label="Date format" value={form.dateFormat} />
                  <InfoRow label="Fiscal year" value={form.fiscalYear} />
                  <InfoRow label="Workweek" value={form.workweek} />
                </div>
              </SectionCard>
            </div>
          </div>
        )}

        {tab === 'roles' && (
          <div className="space-y-4">
            <SectionCard title="Permission matrix" subtitle="What each role can view, create, approve and administer" icon="ShieldCheck" bodyClassName="p-0 sm:p-0">
              <div className="scrollbar-thin overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse">
                  <thead>
                    <tr>
                      <th className="th sticky left-0 bg-white dark:bg-[#0d1424]">Role</th>
                      <th className="th">Scope</th>
                      <th className="th">Members</th>
                      <th className="th">Modules</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.roles.map((role) => {
                      const perms = role.permissions || {};
                      return (
                        <tr key={role.id} className="table-row">
                          <td className="td sticky left-0 bg-white dark:bg-[#0d1424]">
                            <p className="font-semibold text-ink-900 dark:text-white">{role.name}</p>
                            <p className="text-[10px] text-ink-400">{role.description}</p>
                          </td>
                          <td className="td"><Badge tone="neutral">{role.scope}</Badge></td>
                          <td className="td font-mono text-xs">{role.members}</td>
                          <td className="td">
                            <div className="flex flex-wrap gap-1">
                              {(perms.view || []).slice(0, 8).map((mod) => <Badge key={mod} tone="brand" className="text-[9px]">{mod}</Badge>)}
                              {(perms.view || []).length > 8 && <Badge tone="neutral" className="text-[9px]">+{perms.view.length - 8}</Badge>}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </SectionCard>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {data.roles.slice(0, 6).map((role) => (
                <div key={role.id} className="card p-5">
                  <div className="flex items-center justify-between">
                    <p className="font-display text-sm font-bold text-ink-900 dark:text-white">{role.name}</p>
                    <Badge tone="brand">{role.members} members</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-400">{role.description}</p>
                  <div className="mt-3 space-y-1.5 text-[11px]">
                    {['view', 'create', 'approve', 'administer'].map((action) => (
                      <div key={action} className="flex items-center justify-between rounded-lg bg-ink-50 px-2.5 py-1.5 dark:bg-white/[0.03]">
                        <span className="capitalize text-ink-500 dark:text-ink-400">{action}</span>
                        <span className="font-semibold text-ink-900 dark:text-white">{(role.permissions?.[action] || []).length}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'workflows' && (
          <div className="grid gap-4 lg:grid-cols-2">
            {data.workflows.map((workflow) => (
              <div key={workflow.id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-base font-bold text-ink-900 dark:text-white">{workflow.name}</p>
                    <p className="text-[11px] text-ink-400">{workflow.module} · {workflow.version}</p>
                  </div>
                  <Badge tone={workflow.status === 'Active' ? 'success' : 'neutral'}>{workflow.status}</Badge>
                </div>
                <p className="mt-2 text-[11px] text-ink-500 dark:text-ink-400">{workflow.description}</p>
                <div className="mt-4 space-y-3">
                  {workflow.steps.map((step) => (
                    <div key={step.order} className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">{step.order}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-ink-900 dark:text-white">{step.approver}</p>
                        <p className="text-[10px] text-ink-400">When {step.condition} · SLA {step.sla}</p>
                      </div>
                      <Icon name="ChevronDown" size={13} className="mt-1 text-ink-300" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'integrations' && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.integrations.map((integration) => (
              <div key={integration.id} className="card p-5">
                <div className="flex items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${integration.color}1a`, color: integration.color }}><Icon name={integration.icon || 'Plug'} size={20} /></span>
                  <StatusBadge status={integration.status} />
                </div>
                <p className="mt-3 font-display text-sm font-bold text-ink-900 dark:text-white">{integration.name}</p>
                <p className="text-[11px] text-ink-400">{integration.category}</p>
                <p className="mt-2 text-[11px] leading-relaxed text-ink-500 dark:text-ink-400">{integration.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-[10px] text-ink-400">{integration.lastSync ? `Synced ${integration.lastSync}` : 'Not connected'}</span>
                  <Can module="Settings" action="administer">
                    <Button size="xs" variant={integration.status === 'Connected' ? 'outline' : 'primary'} loading={busy === integration.id} onClick={() => toggleIntegration(integration)}>
                      {integration.status === 'Connected' ? 'Disconnect' : 'Connect'}
                    </Button>
                  </Can>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'audit' && (
          <SectionCard title="Audit log" subtitle="Every important change, captured" icon="ScrollText" action={
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-44"><Icon name="Search" size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" /><Input value={auditSearch} onChange={(e) => setAuditSearch(e.target.value)} placeholder="Search…" className="h-9 pl-7 text-xs" /></div>
              <Select value={auditModule} onChange={(e) => setAuditModule(e.target.value)} className="h-9 w-auto min-w-[130px] text-xs">
                <option value="">All modules</option>
                {[...new Set(data.auditLogs.map((l) => l.module))].map((mod) => <option key={mod}>{mod}</option>)}
              </Select>
            </div>
          } bodyClassName="p-0 sm:p-0">
            {auditLogs.length === 0 ? <EmptyState icon="ScrollText" title="No matching events" /> : (
              <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                {auditLogs.map((log) => (
                  <div key={log.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5 sm:px-6">
                    <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                      log.severity === 'error' ? 'bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-300' : log.severity === 'warning' ? 'bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-300' : 'bg-sky-50 text-sky-500 dark:bg-sky-500/15 dark:text-sky-300')}>
                      <Icon name={log.severity === 'error' ? 'AlertOctagon' : log.severity === 'warning' ? 'AlertTriangle' : 'Info'} size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-ink-900 dark:text-white">{log.actor} <span className="font-normal text-ink-500">{log.action.toLowerCase()}</span> {log.entity}</p>
                      <p className="text-[10px] text-ink-400">{log.module} · {log.ip} · {relativeTime(log.at)}</p>
                    </div>
                    <Badge tone={severityTone[log.severity] || 'neutral'}>{log.severity}</Badge>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {tab === 'jobs' && (
          <SectionCard title="Background jobs" subtitle="Imports, payroll validation and syncs" icon="RefreshCw" bodyClassName="p-0 sm:p-0">
            <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
              {data.jobQueue.map((job) => (
                <div key={job.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
                  <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', job.status === 'Failed' ? 'bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-300' : job.status === 'Running' ? 'bg-sky-50 text-sky-500 dark:bg-sky-500/15 dark:text-sky-300' : 'bg-emerald-50 text-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300')}>
                    <Icon name={job.status === 'Failed' ? 'XCircle' : job.status === 'Running' ? 'LoaderCircle' : 'CheckCircle2'} size={16} className={job.status === 'Running' ? 'animate-spin' : ''} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink-900 dark:text-white">{job.name}</p>
                    <p className="text-[11px] text-ink-400">{job.items} items · {job.lastRun}</p>
                  </div>
                  <span className="font-mono text-xs text-ink-500">{job.duration}</span>
                  <StatusBadge status={job.status} />
                </div>
              ))}
            </div>
          </SectionCard>
        )}
      </DataState>
    </div>
  );
}
