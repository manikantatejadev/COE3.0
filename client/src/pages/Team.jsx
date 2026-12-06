import { Link, useNavigate } from 'react-router-dom';
import { useApi } from '../lib/hooks.js';
import { formatDate } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress from '../components/ui/Progress.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { DataState, StatGrid, StatusBadge, PersonLine, ActivityLine } from '../components/common.jsx';

const presenceTone = { Present: 'success', Late: 'warning', WFH: 'info', 'On Leave': 'info', Absent: 'danger' };

export default function Team() {
  const { data, loading, error, refresh } = useApi('/employees/team/overview');
  const { data: roster } = useApi('/employees/team');
  const navigate = useNavigate();

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Workspace" title="My Team" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const hasTeam = data.team.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="My Team"
        subtitle={hasTeam ? 'Presence, approvals and growth — everything about your people in one view.' : 'Your team snapshot, peers and manager at a glance.'}
        actions={<Link to="/inbox"><Button size="sm"><Icon name="Inbox" size={15} /> Open inbox</Button></Link>}
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'Team size', value: data.stats.teamSize, hint: hasTeam ? 'Direct reports' : 'No direct reports yet', icon: 'UsersRound', tone: 'brand' },
            { label: 'Present today', value: data.stats.presentToday, hint: `${data.stats.onLeave} on leave`, icon: 'UserCheck', tone: 'emerald' },
            { label: 'Pending approvals', value: data.stats.pendingApprovals, hint: 'Waiting on you', icon: 'ClipboardCheck', tone: 'amber' },
            { label: 'Avg attendance', value: `${data.stats.avgAttendance}%`, hint: 'This month', icon: 'CalendarCheck2', tone: 'sky' },
          ]}
        />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <SectionCard title="Team directory" subtitle={hasTeam ? 'Your direct reports' : 'People who report to you will appear here'} icon="UsersRound" bodyClassName="p-0 sm:p-0">
              {hasTeam ? (
                <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                  {data.team.map((person) => {
                    const leave = person.leave || [];
                    const available = leave.reduce((sum, item) => sum + Number(item.available || 0), 0);
                    return (
                      <div key={person.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
                        <Avatar name={person.name} size="md" status={person.today?.status === 'On Leave' ? 'leave' : person.today ? 'online' : 'offline'} />
                        <div className="min-w-0 flex-1">
                          <Link to={`/people/${person.id}`} className="text-sm font-semibold text-ink-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-300">{person.name}</Link>
                          <p className="text-[11px] text-ink-400">{person.designation} · {person.department}</p>
                        </div>
                        <div className="hidden text-right sm:block">
                          <p className="text-[10px] font-semibold uppercase text-ink-400">Today</p>
                          {person.today ? <StatusBadge status={person.today.status} /> : <span className="text-[11px] text-ink-400">No punch</span>}
                        </div>
                        <div className="hidden w-24 text-right md:block">
                          <p className="text-[10px] font-semibold uppercase text-ink-400">Leave left</p>
                          <p className="text-xs font-bold text-ink-900 dark:text-white">{available} days</p>
                        </div>
                        <Link to={`/people/${person.id}`} className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-50 hover:text-brand-600 dark:hover:bg-white/[0.06]"><Icon name="ChevronRight" size={16} /></Link>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <EmptyState icon="UsersRound" title="No direct reports" description="When people join your team, their presence and requests will show up here." />
              )}
            </SectionCard>

            {hasTeam && (
              <SectionCard title="Goals at risk" subtitle="Check in before the review cycle closes" icon="Target" bodyClassName="p-0 sm:p-0">
                {data.goalsAtRisk.length === 0 ? (
                  <div className="flex items-center gap-3 p-5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300"><Icon name="CheckCircle2" size={17} /></span>
                    <p className="text-sm text-ink-600 dark:text-ink-300">No goals at risk — the team is on track.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                    {data.goalsAtRisk.map((goal) => (
                      <div key={goal.id} className="px-5 py-4 sm:px-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-ink-900 dark:text-white">{goal.title}</p>
                          <Badge tone="danger">{goal.status}</Badge>
                        </div>
                        <p className="text-[11px] text-ink-400">{goal.owner} · due {formatDate(goal.due)}</p>
                        <Progress value={goal.progress} tone="rose" size="sm" className="mt-2" />
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            )}

            <SectionCard title="Upcoming leave" subtitle="Plan coverage before it happens" icon="Palmtree" bodyClassName="p-0 sm:p-0">
              {data.upcomingLeave.length === 0 ? (
                <div className="p-5 text-sm text-ink-500 dark:text-ink-400">No upcoming leave for your team.</div>
              ) : (
                <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                  {data.upcomingLeave.map((leave) => (
                    <div key={leave.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5 sm:px-6">
                      <Avatar name={leave.employeeName || 'Employee'} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-ink-900 dark:text-white">{leave.employeeName}</p>
                        <p className="text-[10px] text-ink-400">{leave.type} · {formatDate(leave.fromDate)} – {formatDate(leave.toDate)}</p>
                      </div>
                      <span className="text-[11px] font-semibold text-ink-500">{leave.days} day(s)</span>
                      <StatusBadge status={leave.status} />
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>

          <div className="space-y-6">
            <SectionCard title="Your manager" icon="UserRound">
              {data.manager ? (
                <div className="text-center">
                  <Avatar name={data.manager.name} size="xl" className="mx-auto" />
                  <p className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">{data.manager.name}</p>
                  <p className="text-[11px] text-ink-400">{data.manager.designation} · {data.manager.department}</p>
                  <div className="mt-4 flex justify-center gap-2">
                    <Link to={`/people/${data.manager.id}`}><Button size="xs" variant="outline">View profile</Button></Link>
                    <a href={`mailto:${data.manager.email}`}><Button size="xs" variant="ghost"><Icon name="Mail" size={13} /> Email</Button></a>
                  </div>
                </div>
              ) : <p className="text-sm text-ink-500">No manager assigned.</p>}
            </SectionCard>

            <SectionCard title="Pending approvals" subtitle="From your inbox" icon="ClipboardCheck">
              {data.approvals.length === 0 ? (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200"><Icon name="CheckCircle2" size={15} /> All caught up</div>
              ) : (
                <div className="space-y-2">
                  {data.approvals.map((item) => (
                    <Link key={item.id} to={item.href || '/inbox'} className="block rounded-xl border border-ink-100 p-3 transition hover:border-brand-200 dark:border-white/[0.07] dark:hover:border-brand-500/30">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-ink-900 dark:text-white">{item.title}</p>
                        <StatusBadge status={item.status || 'Pending'} />
                      </div>
                      <p className="mt-0.5 truncate text-[10px] text-ink-400">{item.requester} · {item.module}</p>
                    </Link>
                  ))}
                </div>
              )}
            </SectionCard>

            {roster?.peers?.length > 0 && (
              <SectionCard title="Your peers" icon="Users">
                <div className="space-y-1">
                  {roster.peers.slice(0, 5).map((peer) => (
                    <PersonLine key={peer.id} name={peer.name} subtitle={peer.designation} onClick={() => navigate(`/people/${peer.id}`)} />
                  ))}
                </div>
              </SectionCard>
            )}

            {data.reviews.length > 0 && (
              <SectionCard title="Reviews to close" icon="ClipboardCheck">
                <div className="space-y-2">
                  {data.reviews.map((review) => (
                    <div key={review.id} className="flex items-center justify-between rounded-xl bg-ink-50/70 px-3 py-2 dark:bg-white/[0.03]">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-ink-900 dark:text-white">{review.employee}</p>
                        <p className="text-[10px] text-ink-400">Due {formatDate(review.due)}</p>
                      </div>
                      <StatusBadge status={review.managerStatus} />
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}
          </div>
        </div>
      </DataState>
    </div>
  );
}
