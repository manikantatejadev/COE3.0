import { useMemo, useState } from 'react';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress, { CircularProgress } from '../components/ui/Progress.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Input, Select } from '../components/ui/Input.jsx';
import { DataState, StatGrid, StatusBadge } from '../components/common.jsx';

const levelTone = { Beginner: 'success', Intermediate: 'info', Advanced: 'violet' };

function CourseCard({ course, onEnroll, onProgress, busy }) {
  const inProgress = course.status === 'In progress';
  const completed = course.status === 'Completed';
  return (
    <div className="card card-hover overflow-hidden">
      <div className="relative h-24 p-4" style={{ background: `linear-gradient(135deg, ${course.color} 0%, ${course.color}bb 100%)` }}>
        <div className="flex items-start justify-between">
          <span className="rounded-lg bg-white/20 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur">{course.category}</span>
          <span className="rounded-lg bg-white/20 px-2 py-1 text-[10px] font-bold text-white backdrop-blur">{course.level}</span>
        </div>
        <Icon name="GraduationCap" size={38} className="absolute -bottom-3 right-3 text-white/25" />
      </div>
      <div className="p-4">
        <p className="line-clamp-2 font-display text-sm font-bold text-ink-900 dark:text-white">{course.title}</p>
        <p className="mt-0.5 text-[11px] text-ink-400">{course.instructor} · {course.duration} · {course.lessons} lessons</p>
        <div className="mt-3 flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1 font-semibold text-amber-500"><Icon name="Star" size={11} /> {course.rating}</span>
          <span className="text-ink-400">{course.enrolled} enrolled</span>
        </div>
        {(inProgress || completed) && (
          <div className="mt-3"><Progress value={course.progress} tone={completed ? 'emerald' : 'brand'} showLabel label={completed ? 'Completed' : 'Progress'} /></div>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {course.status === 'Not started' && <Button size="xs" className="w-full" loading={busy === course.id} onClick={() => onEnroll(course)}><Icon name="Play" size={12} /> Enroll</Button>}
          {inProgress && <Button size="xs" variant="outline" className="w-full" loading={busy === course.id} onClick={() => onProgress(course, Math.min(100, course.progress + 15))}><Icon name="Play" size={12} /> Continue learning</Button>}
          {completed && <Button size="xs" variant="success" className="w-full" disabled><Icon name="BadgeCheck" size={12} /> Completed</Button>}
        </div>
      </div>
    </div>
  );
}

export default function Learning() {
  const { data, loading, error, refresh } = useApi('/learning');
  const toast = useToast();
  const [tab, setTab] = useState('my');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(null);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.toLowerCase();
    return data.courses.filter((course) =>
      (!category || course.category === category) &&
      (!q || [course.title, course.category, course.instructor, ...(course.tags || [])].join(' ').toLowerCase().includes(q))
    );
  }, [data, category, search]);

  const enroll = async (course) => {
    setBusy(course.id);
    try {
      const result = await api.post(`/learning/courses/${course.id}/enroll`);
      toast.success(result.message || 'Enrolled in course.');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not enroll.');
    } finally {
      setBusy(null);
    }
  };

  const updateProgress = async (course, progress) => {
    setBusy(course.id);
    try {
      const result = await api.post(`/learning/courses/${course.id}/progress`, { progress });
      toast.success(result.message || 'Progress saved.');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not save progress.');
    } finally {
      setBusy(null);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Talent" title="Learning" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const activeCourses = data.courses.filter((c) => c.status === 'In progress');
  const completedCourses = data.courses.filter((c) => c.status === 'Completed');
  const notStarted = data.courses.filter((c) => c.status === 'Not started');

  const tabs = [
    { id: 'my', label: 'My learning', icon: 'BookOpen', count: activeCourses.length + completedCourses.length },
    { id: 'catalog', label: 'Catalog', icon: 'Library', count: data.courses.length },
    { id: 'paths', label: 'Learning paths', icon: 'Route', count: data.paths.length },
    { id: 'certificates', label: 'Certificates', icon: 'Award', count: data.certificates.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Talent"
        title="Learning"
        subtitle="Build skills with curated courses, paths and certifications."
        actions={<Button size="sm" onClick={() => setTab('catalog')}><Icon name="Compass" size={15} /> Explore catalog</Button>}
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'In progress', value: data.stats.inProgress, hint: `${data.stats.enrolled} enrolled`, icon: 'BookOpen', tone: 'brand' },
            { label: 'Completed', value: data.stats.completed, hint: 'Courses finished', icon: 'BadgeCheck', tone: 'emerald' },
            { label: 'Hours this month', value: `${data.stats.hoursThisMonth}h`, hint: `${data.stats.streakDays}-day streak`, icon: 'Clock', tone: 'sky' },
            { label: 'Mandatory pending', value: data.stats.mandatoryPending, hint: 'Compliance training', icon: 'ShieldAlert', tone: 'amber' },
          ]}
        />

        <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

        {tab === 'my' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <SectionCard title="Continue learning" subtitle="Pick up where you left off" icon="PlayCircle">
                {activeCourses.length === 0 ? (
                  <EmptyState icon="BookOpen" title="Nothing in progress" description="Enroll in a course to start building new skills." action={<Button size="sm" onClick={() => setTab('catalog')}>Browse catalog</Button>} />
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {activeCourses.map((course) => <CourseCard key={course.id} course={course} onEnroll={enroll} onProgress={updateProgress} busy={busy} />)}
                  </div>
                )}
              </SectionCard>

              <SectionCard title="Recommended for you" subtitle="Based on your role and goals" icon="Sparkles">
                <div className="grid gap-4 sm:grid-cols-2">
                  {notStarted.slice(0, 2).map((course) => <CourseCard key={course.id} course={course} onEnroll={enroll} onProgress={updateProgress} busy={busy} />)}
                </div>
              </SectionCard>
            </div>

            <div className="space-y-6">
              <SectionCard title="This month" icon="Flame">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Learning streak</p>
                    <p className="font-display text-3xl font-bold text-ink-900 dark:text-white">{data.stats.streakDays} <span className="text-sm font-medium text-ink-400">days</span></p>
                  </div>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-300"><Icon name="Flame" size={22} /></span>
                </div>
                <div className="mt-4 grid grid-cols-7 gap-1">
                  {Array.from({ length: 28 }).map((_, index) => (
                    <span key={index} className={cn('aspect-square rounded-md', index < 20 ? (index % 3 === 0 ? 'bg-brand-500' : 'bg-brand-200 dark:bg-brand-500/30') : 'bg-ink-100 dark:bg-white/[0.06]')} />
                  ))}
                </div>
                <p className="mt-3 text-[11px] text-ink-400">{data.stats.hoursThisMonth} hours logged this month.</p>
              </SectionCard>

              <SectionCard title="Mandatory training" subtitle="Compliance & policy" icon="ShieldCheck">
                {data.stats.mandatoryPending === 0 ? (
                  <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/10">
                    <Icon name="CheckCircle2" size={20} className="text-emerald-500" />
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-200">All mandatory training is complete.</p>
                  </div>
                ) : (
                  <p className="text-sm text-ink-500">{data.stats.mandatoryPending} mandatory course(s) pending.</p>
                )}
              </SectionCard>

              <SectionCard title="Certificates" icon="Award" action={<button onClick={() => setTab('certificates')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">All</button>}>
                <div className="space-y-2">
                  {data.certificates.slice(0, 3).map((cert) => (
                    <div key={cert.id} className="flex items-center gap-3 rounded-xl border border-ink-100 px-3 py-2 dark:border-white/[0.07]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-300"><Icon name="Award" size={15} /></span>
                      <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-ink-900 dark:text-white">{cert.title}</p><p className="text-[10px] text-ink-400">{formatDate(cert.issuedOn)}</p></div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          </div>
        )}

        {tab === 'catalog' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
                <Icon name="Search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses, instructors, tags…" className="pl-9" />
              </div>
              <Select value={category} onChange={(e) => setCategory(e.target.value)} className="w-auto min-w-[170px]">
                <option value="">All categories</option>
                {data.categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </Select>
              <span className="text-xs font-medium text-ink-400">{filtered.length} course(s)</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((course) => <CourseCard key={course.id} course={course} onEnroll={enroll} onProgress={updateProgress} busy={busy} />)}
            </div>
          </div>
        )}

        {tab === 'paths' && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.paths.map((path) => (
              <div key={path.id} className="card card-hover p-5">
                <div className="flex items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${path.color}1a`, color: path.color }}><Icon name="Route" size={20} /></span>
                  <CircularProgress value={path.progress} size={52} label={`${path.progress}%`} />
                </div>
                <p className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">{path.name}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-500 dark:text-ink-400">{path.description}</p>
                <div className="mt-3 flex items-center gap-3 text-[11px] text-ink-400">
                  <span className="inline-flex items-center gap-1"><Icon name="BookOpen" size={12} /> {path.courses} courses</span>
                  <span className="inline-flex items-center gap-1"><Icon name="Clock" size={12} /> {path.hours}h</span>
                </div>
                <div className="mt-3"><Progress value={path.progress} tone={path.progress >= 100 ? 'emerald' : 'brand'} size="sm" /></div>
              </div>
            ))}
          </div>
        )}

        {tab === 'certificates' && (
          <SectionCard title="Your certificates" subtitle="Proof of completed learning" icon="Award" bodyClassName="p-0 sm:p-0">
            {data.certificates.length === 0 ? <EmptyState icon="Award" title="No certificates yet" description="Complete a course to earn your first certificate." /> : (
              <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                {data.certificates.map((cert) => (
                  <div key={cert.id} className="relative overflow-hidden rounded-2xl border border-ink-100 bg-gradient-to-br from-amber-50 to-white p-5 dark:border-white/[0.07] dark:from-amber-500/10 dark:to-transparent">
                    <Icon name="Award" size={70} className="absolute -right-3 -top-3 text-amber-200/70 dark:text-amber-500/20" />
                    <Badge tone="warning">Certificate</Badge>
                    <p className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">{cert.title}</p>
                    <p className="mt-1 font-mono text-[11px] text-ink-500 dark:text-ink-400">{cert.credential}</p>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-ink-400">
                      <span>Issued {formatDate(cert.issuedOn)}</span>
                      {cert.expiresOn && <span>Expires {formatDate(cert.expiresOn)}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}
      </DataState>
    </div>
  );
}
