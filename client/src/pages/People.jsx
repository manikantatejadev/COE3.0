import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApi } from '../lib/hooks.js';
import { formatDate } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { Select } from '../components/ui/Input.jsx';
import { Table, Th, Td, Tr } from '../components/ui/Table.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { DataState, StatGrid, StatusBadge } from '../components/common.jsx';

export default function People() {
  const { data, loading, error, refresh } = useApi('/employees');
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('');
  const [view, setView] = useState('grid');

  const employees = data?.employees || [];
  const meta = data?.meta || { departments: [], locations: [], statuses: [] };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      const matches = !q || [emp.name, emp.email, emp.code, emp.designation, emp.department, emp.location, emp.managerName].join(' ').toLowerCase().includes(q);
      return matches && (!department || emp.department === department) && (!location || emp.location === location) && (!status || emp.status === status);
    });
  }, [employees, search, department, location, status]);

  const active = employees.filter((emp) => emp.status === 'Active').length;
  const probation = employees.filter((emp) => emp.status === 'Probation').length;
  const locations = new Set(employees.map((emp) => emp.location)).size;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="People directory"
        subtitle="Find anyone in the company, explore teams and understand the org at a glance."
        actions={
          <Button variant="outline" size="sm" onClick={() => navigate('/org')}>
            <Icon name="Network" size={15} /> Org chart
          </Button>
        }
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'Total people', value: employees.length, hint: 'Across all teams', icon: 'Users', tone: 'brand' },
            { label: 'Active', value: active, hint: `${probation} on probation`, icon: 'UserCheck', tone: 'emerald' },
            { label: 'Departments', value: meta.departments.length, hint: 'Functional teams', icon: 'Building2', tone: 'sky' },
            { label: 'Locations', value: locations, hint: 'Offices & remote', icon: 'MapPin', tone: 'teal' },
          ]}
        />

        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1">
              <Icon name="Search" size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, role, code, manager…" className="input pl-10" />
            </div>
            <Select value={department} onChange={(event) => setDepartment(event.target.value)} className="w-auto min-w-[150px]">
              <option value="">All departments</option>
              {meta.departments.map((dep) => <option key={dep.id} value={dep.name}>{dep.name}</option>)}
            </Select>
            <Select value={location} onChange={(event) => setLocation(event.target.value)} className="w-auto min-w-[130px]">
              <option value="">All locations</option>
              {meta.locations.map((loc) => <option key={loc.id} value={loc.name}>{loc.name}</option>)}
            </Select>
            <Select value={status} onChange={(event) => setStatus(event.target.value)} className="w-auto min-w-[120px]">
              <option value="">Any status</option>
              {meta.statuses.map((value) => <option key={value} value={value}>{value}</option>)}
            </Select>
            <div className="flex rounded-xl border border-ink-200 p-0.5 dark:border-white/10">
              <button onClick={() => setView('grid')} className={cn('rounded-lg p-2 transition', view === 'grid' ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300' : 'text-ink-400 hover:text-ink-700 dark:hover:text-white')} aria-label="Grid view"><Icon name="LayoutGrid" size={16} /></button>
              <button onClick={() => setView('table')} className={cn('rounded-lg p-2 transition', view === 'table' ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300' : 'text-ink-400 hover:text-ink-700 dark:hover:text-white')} aria-label="Table view"><Icon name="List" size={16} /></button>
            </div>
            {(search || department || location || status) && (
              <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setDepartment(''); setLocation(''); setStatus(''); }}>
                Clear
              </Button>
            )}
          </div>
          <p className="mt-3 text-xs font-medium text-ink-400">Showing {filtered.length} of {employees.length} people</p>
        </div>

        {filtered.length === 0 ? (
          <div className="card"><EmptyState icon="Users" title="No people match your filters" description="Try a different search term, department or location." /></div>
        ) : view === 'grid' ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {filtered.map((emp) => (
              <Link key={emp.id} to={`/people/${emp.id}`} className="card card-hover group overflow-hidden p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar name={emp.name} size="lg" status={emp.status === 'Active' ? 'online' : emp.status === 'On Leave' ? 'leave' : 'away'} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink-900 dark:text-white">{emp.name}</p>
                      <p className="truncate text-[11px] font-medium text-ink-500 dark:text-ink-400">{emp.designation}</p>
                    </div>
                  </div>
                  <Icon name="ArrowUpRight" size={16} className="text-ink-300 transition group-hover:text-brand-500" />
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  <Badge tone="brand">{emp.department}</Badge>
                  <StatusBadge status={emp.status} dot={false} />
                </div>
                <div className="mt-4 space-y-1.5 border-t border-ink-100 pt-3 text-[11px] text-ink-500 dark:border-white/[0.06] dark:text-ink-400">
                  <p className="flex items-center gap-1.5"><Icon name="MapPin" size={12} /> {emp.location}</p>
                  <p className="flex items-center gap-1.5"><Icon name="UserRound" size={12} /> Reports to {emp.managerName || '—'}</p>
                  <p className="flex items-center gap-1.5"><Icon name="Mail" size={12} /> {emp.email}</p>
                </div>
                <div className="mt-3 flex items-center justify-between text-[10px] font-medium text-ink-400">
                  <span className="font-mono">{emp.code}</span>
                  <span>Joined {formatDate(emp.joinDate, { year: 'numeric', month: 'short' })}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card overflow-hidden">
            <Table minWidth="min-w-[900px]">
              <thead><tr><Th>Employee</Th><Th>Designation</Th><Th>Department</Th><Th>Location</Th><Th>Manager</Th><Th>Status</Th><Th>Joined</Th></tr></thead>
              <tbody>
                {filtered.map((emp) => (
                  <Tr key={emp.id} className="cursor-pointer" onClick={() => navigate(`/people/${emp.id}`)}>
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={emp.name} size="sm" />
                        <div>
                          <p className="font-semibold text-ink-900 dark:text-white">{emp.name}</p>
                          <p className="text-[10px] font-mono text-ink-400">{emp.code}</p>
                        </div>
                      </div>
                    </Td>
                    <Td>{emp.designation}</Td>
                    <Td>{emp.department}</Td>
                    <Td>{emp.location}</Td>
                    <Td>{emp.managerName || '—'}</Td>
                    <Td><StatusBadge status={emp.status} /></Td>
                    <Td>{formatDate(emp.joinDate)}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {meta.departments.map((dep) => (
            <button key={dep.id} onClick={() => setDepartment(dep.name)} className="card card-hover flex items-center gap-3 p-4 text-left">
              <span className="icon-tile h-11 w-11 text-white" style={{ backgroundColor: dep.color }}>
                <Icon name="Building2" size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink-900 dark:text-white">{dep.name}</p>
                <p className="truncate text-[11px] text-ink-500 dark:text-ink-400">Lead · {dep.headName || '—'}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-ink-900 dark:text-white">{dep.headcount}</p>
                <p className="text-[10px] text-ink-400">people</p>
              </div>
            </button>
          ))}
        </div>
      </DataState>
    </div>
  );
}
