import { Router } from 'express';
import {
  goals, reviewCycles, reviews, feedbackItems, performanceStats, findEmployee,
} from '../data/index.js';
import { uid } from '../data/utils.js';

const router = Router();

router.get('/', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const mine = goals.filter((g) => g.employeeId === emp.id);
  const managerReviews = reviews.filter((r) => r.manager === emp.name);
  res.json({
    goals: mine,
    teamGoals: goals.filter((g) => g.employeeId !== emp.id),
    cycles: reviewCycles,
    reviews,
    myReview: reviews.find((r) => r.employeeId === emp.id),
    managerReviews,
    feedback: feedbackItems,
    stats: {
      ...performanceStats,
      myGoals: mine.length,
      myAvgProgress: mine.length ? Math.round(mine.reduce((s, g) => s + g.progress, 0) / mine.length) : 0,
      managerPending: managerReviews.filter((r) => r.managerStatus !== 'Completed').length,
    },
    ratingScale: ['1 · Unsatisfactory', '2 · Needs improvement', '3 · Meets expectations', '4 · Exceeds expectations', '5 · Outstanding'],
  });
});

router.post('/goals', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const { title, category, weight, due, keyResults } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Validation', message: 'Goal title is required.' });
  const goal = {
    id: uid('goal'),
    employeeId: emp.id,
    title,
    category: category || 'Personal',
    weight: Number(weight) || 10,
    progress: 0,
    status: 'On track',
    due: due || '',
    owner: emp.name,
    alignment: '—',
    keyResults: (keyResults || []).map((kr, i) => ({
      id: `kr-${Date.now()}-${i}`, title: kr.title || 'Key result', target: kr.target || '100%',
      current: kr.current || '0%', progress: 0,
    })),
  };
  goals.push(goal);
  res.status(201).json({ goal, message: 'Goal created.' });
});

router.post('/goals/:id/progress', (req, res) => {
  const goal = goals.find((g) => g.id === req.params.id);
  if (!goal) return res.status(404).json({ error: 'Not found' });
  const { progress, keyResultId, keyResultProgress } = req.body || {};
  if (keyResultId) {
    const kr = goal.keyResults.find((k) => k.id === keyResultId);
    if (kr) kr.progress = Math.max(0, Math.min(100, Number(keyResultProgress) || 0));
  }
  if (progress !== undefined) goal.progress = Math.max(0, Math.min(100, Number(progress)));
  else if (goal.keyResults.length) {
    goal.progress = Math.round(goal.keyResults.reduce((s, k) => s + k.progress, 0) / goal.keyResults.length);
  }
  goal.status = goal.progress < 40 ? 'At risk' : 'On track';
  res.json({ goal, message: 'Progress updated.' });
});

router.post('/reviews/:id/decision', (req, res) => {
  const review = reviews.find((r) => r.id === req.params.id);
  if (!review) return res.status(404).json({ error: 'Not found' });
  const { decision, rating, note } = req.body || {};
  review.managerStatus = decision === 'complete' ? 'Completed' : 'In progress';
  if (rating) review.overall = Number(rating);
  review.managerNote = note || '';
  res.json({ review, message: `Review ${review.managerStatus.toLowerCase()}.` });
});

router.post('/feedback', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const { toId, type, message } = req.body || {};
  if (!toId || !message) return res.status(400).json({ error: 'Validation', message: 'Recipient and message are required.' });
  const item = {
    id: uid('fb'),
    from: emp.name,
    fromId: emp.id,
    to: findEmployee(toId)?.name || 'Colleague',
    toId,
    type: type || 'Praise',
    message,
    date: new Date().toISOString().slice(0, 10),
    visibility: 'Shared',
  };
  feedbackItems.unshift(item);
  res.status(201).json({ feedback: item, message: 'Feedback shared.' });
});

router.get('/cycles', (req, res) => {
  res.json({ cycles: reviewCycles, stats: performanceStats });
});

export default router;
