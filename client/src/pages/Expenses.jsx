import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, inr, todayISO } from '../lib/format.js';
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
import { Field, Input, Select, Textarea } from '../components/ui/Input.jsx';
import { DataState, StatGrid, StatusBadge, InfoRow, Timeline } from '../components/common.jsx';
import Can from '../components/Can.jsx';

const emptyLine = () => ({ date: todayISO(), category: '', description: '', amount: '', receipt: '' });

function ClaimDrawer({ claim, open, onClose, onDecision, busy, canDecide }) {
  if (!claim) return null;
  const total = (claim.lines || []).reduce((sum, line) => sum + Number(line.amount || 0), 0);
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={claim.title}
      subtitle={`${claim.employee} · ${claim.employeeCode || ''}`}
      footer={canDecide && claim.status === 'Pending' ? (
        <>
          <Button variant="outline" size="sm" loading={busy === `${claim.id}-return`} onClick={() => onDecision(claim, 'return')}>Return</Button>
          <Button variant="danger" size="sm" loading={busy === `${claim.id}-reject`} onClick={() => onDecision(claim, 'reject')}>Reject</Button>
          <Button variant="success" size="sm" loading={busy === `${claim.id}-approve`} onClick={() => onDecision(claim, 'approve')}>Approve</Button>
        </>
      ) : <Button variant="outline" size="sm" onClick={onClose}>Close</Button>}
    >
      <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-accent-500 p-5 text-white">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">Claim amount</p>
        <p className="mt-1 font-display text-3xl font-bold">{inr(claim.amount)}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white/80">
          <span className="rounded-lg bg-white/15 px-2 py-1">{claim.category}</span>
          <span className="rounded-lg bg-white/15 px-2 py-1">Submitted {formatDate(claim.submittedOn)}</span>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="surface p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Approver</p>
          <p className="mt-1 text-sm font-semibold text-ink-900 dark:text-white">{claim.approver}</p>
          <p className="text-[11px] text-ink-400">{claim.department}</p>
        </div>
        <div className="surface p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Status</p>
          <div className="mt-1.5"><StatusBadge status={claim.status} /></div>
          <p className="mt-1 text-[11px] text-ink-400">{claim.paidOn ? `Paid ${formatDate(claim.paidOn)}` : 'Reimbursement pending'}</p>
        </div>
      </div>

      <div className="mt-5">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Expense lines</p>
        <div className="overflow-hidden rounded-xl border border-ink-100 dark:border-white/[0.07]">
          {(claim.lines || []).map((line) => (
            <div key={line.id} className="flex items-start justify-between gap-3 border-b border-ink-100 px-4 py-3 last:border-0 dark:border-white/[0.06]">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink-900 dark:text-white">{line.description}</p>
                <p className="text-[11px] text-ink-400">{line.category} · {formatDate(line.date)}{line.receipt ? ` · ${line.receipt}` : ''}</p>
              </div>
              <p className="shrink-0 font-mono text-sm font-bold text-ink-900 dark:text-white">{inr(line.amount)}</p>
            </div>
          ))}
          <div className="flex items-center justify-between bg-ink-50/70 px-4 py-3 dark:bg-white/[0.03]">
            <span className="text-xs font-semibold text-ink-500">Total</span>
            <span className="font-mono text-sm font-bold text-ink-900 dark:text-white">{inr(total)}</span>
          </div>
        </div>
      </div>

      {claim.timeline?.length > 0 && (
        <div className="mt-5">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-wide text-ink-400">Timeline</p>
          <Timeline items={claim.timeline} />
        </div>
      )}
    </Drawer>
  );
}

export default function Expenses() {
  const { data, loading, error, refresh } = useApi('/expenses');
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState('claims');
  const [selected, setSelected] = useState(null);
  const [claimOpen, setClaimOpen] = useState(false);
  const [advanceOpen, setAdvanceOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(null);
  const [form, setForm] = useState({ title: '', categoryId: '', lines: [emptyLine()] });
  const [advanceForm, setAdvanceForm] = useState({ amount: '', purpose: '' });

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setClaimOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('action');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (data?.categories?.length && !form.categoryId) {
      setForm((current) => ({ ...current, categoryId: data.categories[0].id }));
    }
  }, [data, form.categoryId]);

  const submitClaim = async () => {
    setSaving(true);
    try {
      const result = await api.post('/expenses/claims', {
        title: form.title,
        categoryId: form.categoryId,
        lines: form.lines.map((line) => ({ ...line, amount: Number(line.amount) || 0 })),
      });
      toast.success(result.message || 'Expense claim submitted.');
      setClaimOpen(false);
      setForm({ title: '', categoryId: data.categories[0]?.id || '', lines: [emptyLine()] });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not submit the claim.');
    } finally {
      setSaving(false);
    }
  };

  const decide = async (claim, decision) => {
    setBusy(`${claim.id}-${decision}`);
    try {
      const result = await api.post(`/expenses/claims/${claim.id}/decision`, { decision });
      toast.success(result.message || 'Claim updated.');
      setSelected(null);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not update the claim.');
    } finally {
      setBusy(null);
    }
  };

  const submitAdvance = async () => {
    setSaving(true);
    try {
      const result = await api.post('/expenses/advances', advanceForm);
      toast.success(result.message || 'Advance requested.');
      setAdvanceOpen(false);
      setAdvanceForm({ amount: '', purpose: '' });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not request an advance.');
    } finally {
      setSaving(false);
    }
  };

  const updateLine = (index, key, value) => {
    setForm((current) => ({
      ...current,
      lines: current.lines.map((line, i) => (i === index ? { ...line, [key]: value } : line)),
    }));
  };

  const claimTotal = form.lines.reduce((sum, line) => sum + (Number(line.amount) || 0), 0);

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Money" title="Expenses" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const tabs = [
    { id: 'claims', label: 'All claims', icon: 'ReceiptText', count: data.claims.length },
    { id: 'mine', label: 'My claims', icon: 'UserRound', count: data.myClaims.length },
    { id: 'approvals', label: 'Approvals', icon: 'CheckCircle2', count: data.approvals.length },
    { id: 'advances', label: 'Advances', icon: 'Banknote', count: data.advances.length },
    { id: 'policies', label: 'Policy', icon: 'ShieldCheck' },
  ];

  const renderClaims = (list, emptyTitle) => (
    <SectionCard title="Expense claims" subtitle="Track submissions, approvals and reimbursements" icon="ReceiptText" bodyClassName="p-0 sm:p-0">
      {list.length === 0 ? (
        <EmptyState icon="ReceiptText" title={emptyTitle} description="New claims will show up here as soon as they are submitted." action={<Can module="Expenses" action="create"><Button size="sm" onClick={() => setClaimOpen(true)}>File a claim</Button></Can>} />
      ) : (
        <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
          {list.map((claim) => (
            <button key={claim.id} onClick={() => setSelected(claim)} className="flex w-full flex-wrap items-center gap-4 px-5 py-4 text-left transition hover:bg-ink-50/70 dark:hover:bg-white/[0.03] sm:px-6">
              <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                <Icon name={data.categories.find((c) => c.id === claim.categoryId)?.icon || 'Receipt'} size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{claim.title}</p>
                <p className="mt-0.5 text-[11px] text-ink-400">{claim.employee} · {claim.category} · {formatDate(claim.submittedOn)}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-sm font-bold text-ink-900 dark:text-white">{inr(claim.amount)}</p>
                <p className="text-[10px] text-ink-400">{claim.lines?.length || 0} line(s)</p>
              </div>
              <StatusBadge status={claim.status} />
              <Icon name="ChevronRight" size={16} className="text-ink-300" />
            </button>
          ))}
        </div>
      )}
    </SectionCard>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Money"
        title="Expenses"
        subtitle="File claims, track reimbursements and keep every receipt in one place."
        actions={
          <Can module="Expenses" action="create">
            <>
              <Button variant="outline" size="sm" onClick={() => setAdvanceOpen(true)}><Icon name="Banknote" size={15} /> Request advance</Button>
              <Button size="sm" onClick={() => setClaimOpen(true)}><Icon name="Plus" size={15} /> New claim</Button>
            </>
          </Can>
        }
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'Pending amount', value: inr(data.stats.pendingAmount, true), hint: `${data.stats.teamPending} claims awaiting action`, icon: 'Clock', tone: 'amber' },
            { label: 'Reimbursed this month', value: inr(data.stats.reimbursedThisMonth, true), hint: 'Settled claims', icon: 'BadgeCheck', tone: 'emerald' },
            { label: 'Open advances', value: inr(data.advances.reduce((sum, a) => sum + Number(a.outstanding || 0), 0), true), hint: `${data.advances.length} active advance(s)`, icon: 'Banknote', tone: 'sky' },
            { label: 'Avg approval time', value: `${data.stats.avgApprovalDays} days`, hint: 'Across recent claims', icon: 'Timer', tone: 'brand' },
          ]}
        />

        <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

        {tab === 'claims' && renderClaims(data.claims, 'No expense claims yet')}
        {tab === 'mine' && renderClaims(data.myClaims, 'You have no claims')}
        {tab === 'approvals' && renderClaims(data.approvals, 'Nothing waiting on you')}

        {tab === 'advances' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <SectionCard title="Your advances" subtitle="Outstanding amounts are recovered from payroll" icon="Banknote" bodyClassName="p-0 sm:p-0">
                {data.advances.length === 0 ? (
                  <EmptyState icon="Banknote" title="No advances" description="Request a travel or project advance when you need it." action={<Can module="Expenses" action="create"><Button size="sm" onClick={() => setAdvanceOpen(true)}>Request advance</Button></Can>} />
                ) : (
                  <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                    {data.advances.map((advance) => (
                      <div key={advance.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-ink-900 dark:text-white">{advance.purpose}</p>
                          <p className="text-[11px] text-ink-400">Issued {formatDate(advance.issuedOn)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-sm font-bold text-ink-900 dark:text-white">{inr(advance.amount)}</p>
                          <p className="text-[10px] text-ink-400">{inr(advance.outstanding)} outstanding</p>
                        </div>
                        <StatusBadge status={advance.status} />
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            </div>
            <SectionCard title="How advances work" icon="Info">
              <ol className="space-y-3 text-sm text-ink-600 dark:text-ink-300">
                {['Raise an advance request with a clear business purpose.', 'Your manager or finance team approves the amount.', 'Spend and attach receipts against the advance.', 'Unused balance is returned or adjusted in payroll.'].map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </SectionCard>
          </div>
        )}

        {tab === 'policies' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {data.policies.map((policy) => (
                <div key={policy.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-base font-bold text-ink-900 dark:text-white">{policy.name}</p>
                      <p className="text-[11px] text-ink-400">{policy.category}</p>
                    </div>
                    <Badge tone="brand">{policy.limit}</Badge>
                  </div>
                  <p className="mt-3 text-sm text-ink-600 dark:text-ink-300">{policy.notes}</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <InfoRow label="Receipt" value={policy.receipt} />
                    <InfoRow label="Approver" value={policy.approver} />
                  </div>
                </div>
              ))}
            </div>
            <SectionCard title="Expense categories" subtitle="Limits per claim" icon="Tags">
              <div className="space-y-3">
                {data.categories.map((category) => (
                  <div key={category.id} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: `${category.color}1a`, color: category.color }}>
                      <Icon name={category.icon || 'Receipt'} size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-ink-900 dark:text-white">{category.name}</p>
                      <p className="text-[10px] text-ink-400">{category.receiptRequired ? 'Receipt required' : 'No receipt needed'}</p>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-ink-500">{inr(category.limit)}</span>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        )}
      </DataState>

      <ClaimDrawer
        claim={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        onDecision={decide}
        busy={busy}
        canDecide={data?.admin || data?.approvals?.some((c) => c.id === selected?.id)}
      />

      <Modal
        open={claimOpen}
        onClose={() => setClaimOpen(false)}
        title="New expense claim"
        subtitle="Add line items and attach receipts for faster approval."
        size="lg"
        footer={<><Button variant="outline" onClick={() => setClaimOpen(false)}>Cancel</Button><Button loading={saving} onClick={submitClaim} disabled={!form.title || claimTotal <= 0}>Submit claim</Button></>}
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Claim title" required>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Client visit travel" />
            </Field>
            <Field label="Category" required>
              <Select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                {data.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </Select>
            </Field>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="label mb-0">Line items</p>
              <Button variant="outline" size="xs" onClick={() => setForm((current) => ({ ...current, lines: [...current.lines, emptyLine()] }))}><Icon name="Plus" size={13} /> Add line</Button>
            </div>
            <div className="space-y-3">
              {form.lines.map((line, index) => (
                <div key={index} className="rounded-xl border border-ink-100 p-3 dark:border-white/[0.07]">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Date">
                      <Input type="date" value={line.date} onChange={(e) => updateLine(index, 'date', e.target.value)} />
                    </Field>
                    <Field label="Amount (₹)">
                      <Input type="number" min="0" value={line.amount} onChange={(e) => updateLine(index, 'amount', e.target.value)} placeholder="0" />
                    </Field>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Field label="Description">
                      <Input value={line.description} onChange={(e) => updateLine(index, 'description', e.target.value)} placeholder="What was this for?" />
                    </Field>
                    <Field label="Receipt (file name)">
                      <Input value={line.receipt} onChange={(e) => updateLine(index, 'receipt', e.target.value)} placeholder="receipt.pdf" />
                    </Field>
                  </div>
                  {form.lines.length > 1 && (
                    <div className="mt-2 flex justify-end">
                      <button onClick={() => setForm((current) => ({ ...current, lines: current.lines.filter((_, i) => i !== index) }))} className="text-[11px] font-semibold text-rose-500 hover:text-rose-600">Remove line</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-brand-50/70 px-4 py-3 dark:bg-brand-500/10">
            <span className="text-sm font-semibold text-brand-700 dark:text-brand-200">Claim total</span>
            <span className="font-display text-lg font-bold text-brand-700 dark:text-brand-200">{inr(claimTotal)}</span>
          </div>
        </div>
      </Modal>

      <Modal
        open={advanceOpen}
        onClose={() => setAdvanceOpen(false)}
        title="Request an advance"
        subtitle="Travel, events or project spend — get funds before you spend."
        footer={<><Button variant="outline" onClick={() => setAdvanceOpen(false)}>Cancel</Button><Button loading={saving} onClick={submitAdvance} disabled={!advanceForm.amount}>Submit request</Button></>}
      >
        <div className="space-y-4">
          <Field label="Amount (₹)" required>
            <Input type="number" min="0" value={advanceForm.amount} onChange={(e) => setAdvanceForm({ ...advanceForm, amount: e.target.value })} placeholder="10000" />
          </Field>
          <Field label="Purpose" hint="Explain the business need so approvers can act quickly.">
            <Textarea rows={3} value={advanceForm.purpose} onChange={(e) => setAdvanceForm({ ...advanceForm, purpose: e.target.value })} placeholder="e.g. Client visit advance for the Mumbai trip" />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
