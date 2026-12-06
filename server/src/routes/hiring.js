import { Router } from 'express';
import {
  requisitions, candidates, interviews, offers, hiringFunnel, hiringSources,
  hiringStats, findEmployee, employees,
} from '../data/index.js';
import { uid } from '../data/utils.js';

const router = Router();

const decorateCandidate = (c) => ({
  ...c,
  requisitionTitle: requisitions.find((r) => r.id === c.requisitionId)?.title,
  hiringManager: requisitions.find((r) => r.id === c.requisitionId)?.hiringManager,
  initials: c.name.split(' ').map((p) => p[0]).slice(0, 2).join(''),
});

router.get('/', (req, res) => {
  const { requisitionId, stage, search } = req.query;
  const q = String(search || '').toLowerCase();
  const list = candidates
    .filter((c) => (!requisitionId || c.requisitionId === requisitionId) && (!stage || c.stage === stage))
    .filter((c) => !q || [c.name, c.role, c.email, c.source].join(' ').toLowerCase().includes(q))
    .map(decorateCandidate);
  res.json({
    requisitions,
    candidates: list,
    allCandidates: candidates.map(decorateCandidate),
    interviews: interviews.map((i) => ({ ...i, candidate: candidates.find((c) => c.id === i.candidateId)?.name || i.candidate })),
    offers,
    funnel: hiringFunnel,
    sources: hiringSources,
    stats: hiringStats,
    stages: ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'],
    recruiters: employees.filter((e) => ['recruiter', 'hr'].includes(e.role)).map((e) => ({ id: e.id, name: e.name })),
  });
});

router.get('/analytics', (req, res) => {
  res.json({
    funnel: hiringFunnel,
    sources: hiringSources,
    stats: hiringStats,
    aging: requisitions.map((r) => ({
      id: r.id, title: r.title, daysOpen: Math.max(0, Math.round((Date.now() - new Date(r.createdOn).getTime()) / 86400000)),
      status: r.status, applicants: r.applicants, openings: r.openings,
    })),
  });
});

router.post('/requisitions', (req, res) => {
  const { title, department, location, headcount, budget, hiringManagerId, recruiterId, targetDate, description } = req.body || {};
  if (!title || !department) return res.status(400).json({ error: 'Validation', message: 'Title and department are required.' });
  const req_ = {
    id: uid('req'),
    title,
    department,
    location: location || 'Bengaluru',
    type: 'Full-time',
    headcount: Number(headcount) || 1,
    filled: 0,
    status: 'Open',
    priority: 'Medium',
    hiringManagerId: hiringManagerId || 'emp-002',
    hiringManager: findEmployee(hiringManagerId)?.name || 'Priya Menon',
    recruiterId: recruiterId || 'emp-007',
    recruiter: findEmployee(recruiterId)?.name || 'Sneha Iyer',
    budget: budget || '₹—',
    targetDate: targetDate || '',
    createdOn: new Date().toISOString().slice(0, 10),
    openings: Number(headcount) || 1,
    applicants: 0,
    description: description || '',
  };
  requisitions.unshift(req_);
  res.status(201).json({ requisition: req_, message: 'Requisition created.' });
});

router.patch('/candidates/:id/stage', (req, res) => {
  const candidate = candidates.find((c) => c.id === req.params.id);
  if (!candidate) return res.status(404).json({ error: 'Not found' });
  const { stage } = req.body || {};
  const valid = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];
  if (!valid.includes(stage)) return res.status(400).json({ error: 'Validation', message: 'Invalid stage.' });
  candidate.stage = stage;
  if (stage === 'Hired') {
    const req_ = requisitions.find((r) => r.id === candidate.requisitionId);
    if (req_) req_.filled += 1;
  }
  res.json({ candidate: decorateCandidate(candidate), message: `Candidate moved to ${stage}.` });
});

router.post('/candidates', (req, res) => {
  const { name, email, role, requisitionId, source, experience, phone, expectedCtc } = req.body || {};
  if (!name || !email || !requisitionId) return res.status(400).json({ error: 'Validation', message: 'Name, email and requisition are required.' });
  const candidate = {
    id: uid('cand'), name, email, phone: phone || '', requisitionId, role: role || 'Open role',
    department: requisitions.find((r) => r.id === requisitionId)?.department || 'Engineering',
    stage: 'Applied', source: source || 'Careers page', experience: Number(experience) || 0,
    currentCompany: '—', location: '—', rating: 0, appliedOn: new Date().toISOString().slice(0, 10),
    interviewDate: null, recruiter: 'Sneha Iyer', expectedCtc: expectedCtc || '—', skills: [], notes: '',
  };
  candidates.unshift(candidate);
  res.status(201).json({ candidate: decorateCandidate(candidate), message: 'Candidate added.' });
});

router.post('/offers/:id/decision', (req, res) => {
  const offer = offers.find((o) => o.id === req.params.id);
  if (!offer) return res.status(404).json({ error: 'Not found' });
  const { decision } = req.body || {};
  offer.status = decision === 'approve' ? 'Released' : decision === 'accept' ? 'Accepted' : 'Rejected';
  if (decision === 'approve') offer.releasedOn = new Date().toISOString().slice(0, 10);
  res.json({ offer, message: `Offer ${offer.status.toLowerCase()}.` });
});

router.post('/interviews/:id/feedback', (req, res) => {
  const interview = interviews.find((i) => i.id === req.params.id);
  if (!interview) return res.status(404).json({ error: 'Not found' });
  const { rating, recommendation, notes } = req.body || {};
  interview.feedback = { rating: Number(rating) || 0, recommendation: recommendation || 'Yes', notes: notes || '', submittedAt: new Date().toISOString() };
  interview.status = 'Completed';
  res.json({ interview, message: 'Interview feedback submitted.' });
});

export default router;
