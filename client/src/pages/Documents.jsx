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
import Drawer from '../components/ui/Drawer.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress from '../components/ui/Progress.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Field, Input, Select } from '../components/ui/Input.jsx';
import { DataState, StatGrid, StatusBadge, InfoRow } from '../components/common.jsx';

const docIcon = (type) => (type === 'PDF' ? 'FileText' : type === 'Image' ? 'Image' : type === 'Spreadsheet' ? 'Sheet' : 'File');

export default function Documents() {
  const { data, loading, error, refresh } = useApi('/documents');
  const toast = useToast();
  const [tab, setTab] = useState('policies');
  const [policy, setPolicy] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [form, setForm] = useState({ name: '', category: 'Offer & contract' });

  const policies = useMemo(() => {
    const q = search.toLowerCase();
    return (data?.policies || []).filter((item) =>
      (!category || item.category === category) &&
      (!q || [item.name, item.category, item.owner].join(' ').toLowerCase().includes(q))
    );
  }, [data, search, category]);

  const docs = useMemo(() => {
    const q = search.toLowerCase();
    return (data?.myDocuments || []).filter((item) => !q || [item.name, item.category, item.type].join(' ').toLowerCase().includes(q));
  }, [data, search]);

  const acknowledge = async (item) => {
    setBusy(item.id);
    try {
      const result = await api.post(`/documents/policies/${item.id}/acknowledge`);
      toast.success(result.message || 'Policy acknowledged.');
      setPolicy(result.policy);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not acknowledge the policy.');
    } finally {
      setBusy(null);
    }
  };

  const upload = async () => {
    setSaving(true);
    try {
      const result = await api.post('/documents/upload', form);
      toast.success(result.message || 'Document uploaded.');
      setUploadOpen(false);
      setForm({ name: '', category: 'Offer & contract' });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not upload the document.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="People" title="Documents & Policies" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const tabs = [
    { id: 'policies', label: 'Policies', icon: 'ShieldCheck', count: data.policies.length },
    { id: 'documents', label: 'My documents', icon: 'FolderOpen', count: data.myDocuments.length },
    { id: 'letters', label: 'Letters', icon: 'Mail', count: data.letters.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Documents & Policies"
        subtitle="Everything you need to read, sign and keep — securely stored."
        actions={<Button size="sm" onClick={() => setUploadOpen(true)}><Icon name="Upload" size={15} /> Upload document</Button>}
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'Published policies', value: data.stats.policiesPublished, hint: 'Company-wide', icon: 'ShieldCheck', tone: 'brand' },
            { label: 'Acknowledgement rate', value: `${data.stats.acknowledgementRate}%`, hint: 'Across employees', icon: 'BadgeCheck', tone: 'emerald' },
            { label: 'My documents', value: data.stats.myDocuments, hint: `${data.stats.pendingVerification} pending verification`, icon: 'FolderOpen', tone: 'sky' },
            { label: 'Expiring soon', value: data.stats.expiringSoon, hint: 'Renew before expiry', icon: 'CalendarClock', tone: 'amber' },
          ]}
        />

        <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

        {tab === 'policies' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
                <Icon name="Search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search policies…" className="pl-9" />
              </div>
              <Select value={category} onChange={(e) => setCategory(e.target.value)} className="w-auto min-w-[160px]">
                <option value="">All categories</option>
                {data.categories.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {policies.map((item) => {
                const ackPct = Math.round((item.acknowledged / Math.max(1, item.total)) * 100);
                const mine = (item.acknowledgedBy || []).includes('emp-003');
                return (
                  <button key={item.id} onClick={() => setPolicy(item)} className="card card-hover flex flex-col p-5 text-left">
                    <div className="flex items-start justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${item.color}1a`, color: item.color }}><Icon name="ShieldCheck" size={20} /></span>
                      <div className="flex flex-col items-end gap-1">
                        <Badge tone="neutral">{item.version}</Badge>
                        {item.required && <Badge tone="warning">Required</Badge>}
                      </div>
                    </div>
                    <p className="mt-3 font-display text-sm font-bold text-ink-900 dark:text-white">{item.name}</p>
                    <p className="mt-1 text-[11px] text-ink-400">{item.category} · {item.audience}</p>
                    <p className="mt-2 flex-1 text-[11px] leading-relaxed text-ink-500 dark:text-ink-400">{item.description}</p>
                    <div className="mt-3 w-full">
                      <Progress value={ackPct} tone={ackPct >= 90 ? 'emerald' : 'brand'} size="sm" />
                      <p className="mt-1 text-[10px] text-ink-400">{item.acknowledged}/{item.total} acknowledged</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'documents' && (
          <SectionCard
            title="My documents"
            subtitle="Contracts, proofs and certificates"
            icon="FolderOpen"
            action={<div className="relative w-52"><Icon name="Search" size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="h-9 pl-8 text-xs" /></div>}
            bodyClassName="p-0 sm:p-0"
          >
            {docs.length === 0 ? <EmptyState icon="FolderOpen" title="No documents" description="Upload your first document to get started." action={<Button size="sm" onClick={() => setUploadOpen(true)}>Upload document</Button>} /> : (
              <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                {docs.map((doc) => (
                  <div key={doc.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"><Icon name={docIcon(doc.type)} size={18} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{doc.name}</p>
                      <p className="text-[11px] text-ink-400">{doc.category} · {doc.type} · {doc.size} · uploaded {formatDate(doc.uploadedOn)}</p>
                    </div>
                    {doc.expiry && <Badge tone={new Date(doc.expiry) < new Date() ? 'danger' : 'warning'}>Expires {formatDate(doc.expiry)}</Badge>}
                    <Badge tone={doc.verified ? 'success' : 'warning'}>{doc.verified ? 'Verified' : 'Pending'}</Badge>
                    <Button size="xs" variant="outline" onClick={() => toast.info(`Preview for ${doc.name} is a demo.`)}><Icon name="Eye" size={13} /> View</Button>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {tab === 'letters' && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.letters.map((letter) => (
              <div key={letter.id} className="card card-hover p-5">
                <div className="flex items-start justify-between">
                  <span className="icon-tile bg-accent-50 text-accent-600 dark:bg-accent-500/15 dark:text-accent-300"><Icon name="FileSignature" size={18} /></span>
                  <StatusBadge status={letter.status} />
                </div>
                <p className="mt-3 font-display text-sm font-bold text-ink-900 dark:text-white">{letter.name}</p>
                <p className="text-[11px] text-ink-400">{letter.type} · issued {formatDate(letter.issuedOn)}</p>
                <Button size="sm" variant="outline" className="mt-4 w-full" onClick={() => toast.info('Letter download is simulated in this demo.')}><Icon name="Download" size={14} /> Download PDF</Button>
              </div>
            ))}
          </div>
        )}
      </DataState>

      <Drawer
        open={Boolean(policy)}
        onClose={() => setPolicy(null)}
        title={policy?.name}
        subtitle={policy ? `${policy.category} · ${policy.version}` : ''}
        footer={policy ? (
          <>
            <Button variant="outline" size="sm" onClick={() => setPolicy(null)}>Close</Button>
            <Button size="sm" loading={busy === policy.id} onClick={() => acknowledge(policy)} disabled={(policy.acknowledgedBy || []).includes('emp-003')}>
              <Icon name="Check" size={14} /> {(policy.acknowledgedBy || []).includes('emp-003') ? 'Acknowledged' : 'Acknowledge'}
            </Button>
          </>
        ) : null}
      >
        {policy && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">{policy.version}</Badge>
              {policy.required && <Badge tone="warning">Required reading</Badge>}
              <Badge tone="neutral">{policy.audience}</Badge>
            </div>
            <div className="rounded-xl bg-ink-50 p-4 text-sm leading-relaxed text-ink-700 dark:bg-white/[0.04] dark:text-ink-200">
              {policy.description} This policy applies to {policy.audience.toLowerCase()} and is reviewed regularly by {policy.owner}. Please read it carefully and acknowledge that you understand your responsibilities.
            </div>
            <div className="divide-y divide-ink-100 rounded-xl border border-ink-100 px-4 dark:divide-white/[0.06] dark:border-white/[0.07]">
              <InfoRow label="Owner" value={policy.owner} />
              <InfoRow label="Effective date" value={formatDate(policy.effectiveDate)} />
              <InfoRow label="Next review" value={formatDate(policy.reviewDate)} />
              <InfoRow label="Acknowledgements" value={`${policy.acknowledged} of ${policy.total}`} />
            </div>
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Acknowledgement progress</p>
              <Progress value={Math.round((policy.acknowledged / Math.max(1, policy.total)) * 100)} tone="emerald" showLabel label="Company-wide" />
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload a document"
        subtitle="Documents are reviewed by People Ops before they are verified."
        footer={<><Button variant="outline" onClick={() => setUploadOpen(false)}>Cancel</Button><Button loading={saving} onClick={upload} disabled={!form.name}>Upload</Button></>}
      >
        <div className="space-y-4">
          <Field label="Document name" required><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Passport copy" /></Field>
          <Field label="Category">
            <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {['Offer & contract', 'Identity', 'Education', 'Banking', 'Medical', 'Other'].map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <div className="rounded-xl border border-dashed border-ink-200 p-6 text-center dark:border-white/10">
            <Icon name="UploadCloud" size={26} className="mx-auto text-ink-300" />
            <p className="mt-2 text-xs font-semibold text-ink-500 dark:text-ink-300">Drop a file here or click to browse</p>
            <p className="mt-1 text-[10px] text-ink-400">PDF, JPG or PNG up to 10 MB (demo)</p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
