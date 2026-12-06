import { useMemo, useState } from 'react';
import { useApi } from '../lib/hooks.js';
import { formatDate, inr, percent } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar, { AvatarGroup } from '../components/ui/Avatar.jsx';
import Drawer from '../components/ui/Drawer.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress from '../components/ui/Progress.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Table, Th, Td, Tr } from '../components/ui/Table.jsx';
import { DataState, StatGrid, StatusBadge, InfoRow } from '../components/common.jsx';

export default function Projects() {
  const { data, loading, error, refresh } = useApi('/timesheets/projects');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const detail = useApi(selectedId ? `/timesheets/projects/${selectedId}` : null);

  const projects = data?.projects || [];
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((project) => (status === 'all' || project.status === status) && (!q || [project.name, project.client, project.code, project.manager].join(' ').toLowerCase().includes(q)));
  }, [projects, status, search]);

  const statuses = ['all', ...new Set(projects.map((project) => project.status))];

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Time & Work" title="Projects" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Time & Work"
        title="Projects"
        subtitle="Track delivery, budgets and utilization across every engagement."
        actions={<Button variant="outline" size="sm" onClick={refresh}><Icon name="RefreshCw" size={15} /> Refresh</Button>}
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'Active projects', value: data.stats.active, hint: `${projects.length} total`, icon: 'FolderKanban', tone: 'brand' },
            { label: 'Total budget', value: inr(data.stats.totalBudget, true), hint: 'Across portfolio', icon: 'Wallet', tone: 'sky' },
            { label: 'Spent to date', value: inr(data.stats.totalSpent, true), hint: percent((data.stats.totalSpent / data.stats.totalBudget) * 100), icon: 'TrendingUp', tone: 'amber' },
            { label: 'Billable utilization', value: `${data.stats.billableUtilization}%`, hint: `${data.stats.teamMembers} people staffed`, icon: 'Gauge', tone: 'emerald' },
          ]}
        />

        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-3">
            <Tabs value={status} onChange={setStatus} tabs={statuses.map((value) => ({ id: value, label: value === 'all' ? 'All projects' : value, count: value === 'all' ? projects.length : projects.filter((project) => project.status === value).length }))} />
            <div className="relative ml-auto min-w-[200px] flex-1 sm:max-w-xs">
              <Icon name="Search" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search projects or clients…" className="input py-2 pl-9 text-xs" />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="card"><EmptyState icon="FolderKanban" title="No projects found" description="Try a different status or search term." /></div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {filtered.map((project) => (
              <button key={project.id} onClick={() => setSelectedId(project.id)} className="card card-hover overflow-hidden text-left">
                <div className="h-1.5 w-full" style={{ backgroundColor: project.color }} />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="icon-tile h-10 w-10 text-white" style={{ backgroundColor: project.color }}><Icon name="FolderKanban" size={18} /></span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink-900 dark:text-white">{project.name}</p>
                        <p className="truncate text-[11px] text-ink-500 dark:text-ink-400">{project.client} · {project.code}</p>
                      </div>
                    </div>
                    <StatusBadge status={project.status} dot={false} />
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="surface px-2 py-2"><p className="text-[9px] font-semibold uppercase text-ink-400">Budget</p><p className="mt-0.5 text-xs font-bold text-ink-900 dark:text-white">{inr(project.budget, true)}</p></div>
                    <div className="surface px-2 py-2"><p className="text-[9px] font-semibold uppercase text-ink-400">Spent</p><p className="mt-0.5 text-xs font-bold text-ink-900 dark:text-white">{inr(project.spent, true)}</p></div>
                    <div className="surface px-2 py-2"><p className="text-[9px] font-semibold uppercase text-ink-400">Tasks</p><p className="mt-0.5 text-xs font-bold text-ink-900 dark:text-white">{project.taskCount}</p></div>
                  </div>

                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-[10px] font-medium"><span className="text-ink-400">Budget utilization</span><span className="font-semibold text-ink-700 dark:text-ink-200">{project.utilization}%</span></div>
                    <Progress value={project.utilization} size="sm" tone={project.utilization > 85 ? 'rose' : project.utilization > 65 ? 'amber' : 'emerald'} />
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 dark:border-white/[0.06]">
                    <AvatarGroup people={project.memberDetails} max={4} size="xs" />
                    <div className="text-right">
                      <p className="text-[10px] text-ink-400">Manager</p>
                      <p className="text-[11px] font-semibold text-ink-800 dark:text-ink-100">{project.manager}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-ink-400">
                    <span>{formatDate(project.startDate)} → {formatDate(project.endDate)}</span>
                    <span className={cn('font-semibold', project.billable ? 'text-emerald-600 dark:text-emerald-300' : 'text-ink-400')}>{project.billable ? 'Billable' : 'Internal'}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </DataState>

      <Drawer
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        title={detail.data?.project?.name || 'Project'}
        subtitle={detail.data?.project ? `${detail.data.project.client} · ${detail.data.project.code}` : ''}
        size="xl"
      >
        {detail.loading ? (
          <div className="space-y-3"><div className="skeleton h-24 w-full" /><div className="skeleton h-40 w-full" /></div>
        ) : detail.data ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={detail.data.project.status} />
              <Badge tone={detail.data.project.billable ? 'success' : 'neutral'}>{detail.data.project.billable ? 'Billable' : 'Internal'}</Badge>
              <Badge tone="neutral">{detail.data.project.type || 'Fixed scope'}</Badge>
            </div>
            <p className="text-sm leading-relaxed text-ink-600 dark:text-ink-300">{detail.data.project.description}</p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Budget</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{inr(detail.data.project.budget, true)}</p></div>
              <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Spent</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{inr(detail.data.project.spent, true)}</p></div>
              <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Logged</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{detail.data.stats.loggedHours}h</p></div>
              <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Billable</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{detail.data.stats.billableHours}h</p></div>
            </div>

            <div><Progress value={detail.data.stats.utilization} showLabel label="Budget utilization" tone={detail.data.stats.utilization > 85 ? 'rose' : 'brand'} /></div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-ink-100 p-4 dark:border-white/[0.07]">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-wide text-ink-400">Project details</p>
                <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                  <InfoRow label="Manager" value={detail.data.project.manager} />
                  <InfoRow label="Start" value={formatDate(detail.data.project.startDate)} />
                  <InfoRow label="End" value={formatDate(detail.data.project.endDate)} />
                  <InfoRow label="Rate" value={detail.data.project.rate ? inr(detail.data.project.rate) : '—'} />
                </div>
              </div>
              <div className="rounded-xl border border-ink-100 p-4 dark:border-white/[0.07]">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-wide text-ink-400">Team</p>
                <div className="space-y-2">
                  {detail.data.project.memberDetails.map((member) => (
                    <div key={member.id} className="flex items-center gap-2.5">
                      <Avatar name={member.name} size="sm" />
                      <div className="min-w-0"><p className="truncate text-xs font-semibold text-ink-900 dark:text-white">{member.name}</p><p className="truncate text-[10px] text-ink-400">{member.designation}</p></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Tasks</p>
              <div className="space-y-2">
                {detail.data.tasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between rounded-xl border border-ink-100 px-3 py-2.5 dark:border-white/[0.07]">
                    <div className="flex items-center gap-2"><Icon name="CircleDot" size={14} className="text-brand-500" /><span className="text-xs font-semibold text-ink-800 dark:text-ink-100">{task.name}</span></div>
                    <div className="flex items-center gap-2"><Badge tone={task.billable ? 'success' : 'neutral'}>{task.billable ? 'Billable' : 'Internal'}</Badge><span className="text-[10px] text-ink-400">{task.estimate}h est.</span></div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Recent time entries</p>
              {detail.data.entries.length === 0 ? <p className="text-xs text-ink-400">No time logged yet.</p> : (
                <Table>
                  <thead><tr><Th>Date</Th><Th>Task</Th><Th>Description</Th><Th>Hours</Th></tr></thead>
                  <tbody>{detail.data.entries.slice(0, 8).map((entry) => <Tr key={entry.id}><Td>{formatDate(entry.date)}</Td><Td>{entry.taskName}</Td><Td className="max-w-[220px] truncate">{entry.description || '—'}</Td><Td className="font-mono text-xs font-bold">{entry.hours}h</Td></Tr>)}</tbody>
                </Table>
              )}
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
