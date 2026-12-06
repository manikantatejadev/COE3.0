import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../lib/hooks.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import { inr } from '../lib/format.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress from '../components/ui/Progress.jsx';
import { DataState } from '../components/common.jsx';

function OrgNode({ node, query }) {
  const hasChildren = node.children?.length > 0;
  const matched = query && node.name.toLowerCase().includes(query.toLowerCase());
  return (
    <div className="flex flex-col items-center">
      <Link
        to={`/people/${node.id}`}
        className={cn(
          'group relative w-52 rounded-2xl border bg-white p-3.5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift dark:bg-[#0d1424]',
          matched ? 'border-brand-400 ring-2 ring-brand-500/25' : 'border-ink-200/80 dark:border-white/10'
        )}
      >
        <div className="flex items-center gap-2.5">
          <Avatar name={node.name} size="md" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-ink-900 dark:text-white">{node.name}</p>
            <p className="truncate text-[10px] text-ink-500 dark:text-ink-400">{node.designation}</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-ink-100 pt-2 dark:border-white/[0.06]">
          <span className="truncate rounded-full bg-brand-50 px-1.5 py-0.5 text-[9px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">{node.department}</span>
          <span className="truncate text-[9px] font-medium text-ink-400">{node.location}</span>
        </div>
        {hasChildren && (
          <span className="absolute -bottom-2.5 left-1/2 z-10 flex h-5 min-w-5 -translate-x-1/2 items-center justify-center rounded-full bg-brand-500 px-1 text-[9px] font-bold text-white shadow">
            {node.children.length}
          </span>
        )}
      </Link>

      {hasChildren && (
        <>
          <span className="h-7 w-px bg-ink-200 dark:bg-white/15" />
          <div className="relative flex flex-wrap justify-center gap-4 border-t border-ink-200 pt-7 dark:border-white/15">
            {node.children.map((child) => (
              <div key={child.id} className="relative flex flex-col items-center">
                <span className="absolute -top-7 h-7 w-px bg-ink-200 dark:bg-white/15" />
                <OrgNode node={child} query={query} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function OrgChart() {
  const { data, loading, error, refresh } = useApi('/employees/org/chart');
  const [tab, setTab] = useState('chart');
  const [query, setQuery] = useState('');

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="People" title="Org chart" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Org chart"
        subtitle="See how COE3.0 is structured, from the CEO to every team."
        actions={
          <Link to="/people"><Button variant="outline" size="sm"><Icon name="Users" size={15} /> Directory</Button></Link>
        }
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card flex items-center gap-3 p-4">
            <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"><Icon name="Network" size={18} /></span>
            <div><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Leadership</p><p className="text-sm font-bold text-ink-900 dark:text-white">{data.tree.name}</p></div>
          </div>
          <div className="card flex items-center gap-3 p-4">
            <span className="icon-tile bg-accent-50 text-accent-600 dark:bg-accent-500/15 dark:text-accent-300"><Icon name="Building2" size={18} /></span>
            <div><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Departments</p><p className="text-sm font-bold text-ink-900 dark:text-white">{data.departments.length} teams</p></div>
          </div>
          <div className="card flex items-center gap-3 p-4">
            <span className="icon-tile bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300"><Icon name="UsersRound" size={18} /></span>
            <div><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Headcount</p><p className="text-sm font-bold text-ink-900 dark:text-white">{data.departments.reduce((sum, dep) => sum + dep.headcount, 0)} people</p></div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-3">
            <Tabs value={tab} onChange={setTab} tabs={[{ id: 'chart', label: 'Org chart', icon: 'Network' }, { id: 'departments', label: 'Departments', icon: 'Building2' }]} />
            {tab === 'chart' && (
              <div className="relative ml-auto min-w-[220px] flex-1 sm:max-w-xs">
                <Icon name="Search" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Highlight a person…" className="input py-2 pl-9 text-xs" />
              </div>
            )}
          </div>
        </div>

        {tab === 'chart' ? (
          <div className="card overflow-hidden">
            <div className="scrollbar-thin overflow-x-auto p-6 sm:p-8">
              <div className="flex min-w-max justify-center pb-4">
                <OrgNode node={data.tree} query={query} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 border-t border-ink-100 px-5 py-3 text-[11px] text-ink-400 dark:border-white/[0.06]">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-500" /> Leader</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-ink-300 dark:bg-white/25" /> Team member</span>
              <span className="ml-auto">Click any card to open the employee profile.</span>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.departments.map((dep) => (
              <SectionCard key={dep.id} title={dep.name} subtitle={`Led by ${dep.headName || '—'}`} icon="Building2">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="font-display text-3xl font-bold text-ink-900 dark:text-white">{dep.headcount}</p>
                    <p className="text-[11px] text-ink-400">people</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-ink-700 dark:text-ink-200">{inr(dep.budget, true)}</p>
                    <p className="text-[10px] text-ink-400">annual budget</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Progress value={(dep.headcount / Math.max(...data.departments.map((d) => d.headcount))) * 100} tone="brand" size="sm" showLabel label="Team size" />
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: dep.color }} />
                  <Badge tone="neutral">{dep.headName || 'Unassigned'}</Badge>
                </div>
              </SectionCard>
            ))}
          </div>
        )}
      </DataState>
    </div>
  );
}
