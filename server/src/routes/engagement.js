import { Router } from 'express';
import {
  announcements, kudos, polls, celebrations, surveys, engagementStats,
  findEmployee, employees,
} from '../data/index.js';
import { uid } from '../data/utils.js';

const router = Router();

router.get('/', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  res.json({
    announcements,
    kudos: kudos.map((k) => ({ ...k, toTitle: findEmployee(k.toId)?.designation, fromTitle: findEmployee(k.fromId)?.designation })),
    polls,
    celebrations,
    surveys,
    stats: engagementStats,
    colleagues: employees.filter((e) => e.id !== emp.id).map((e) => ({ id: e.id, name: e.name, designation: e.designation, department: e.department })),
    badges: ['Ownership', 'Teamwork', 'Customer First', 'Excellence', 'Craft', 'Kindness'],
  });
});

router.post('/kudos', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const { toId, badge, message } = req.body || {};
  if (!toId || !message) return res.status(400).json({ error: 'Validation', message: 'Recipient and message are required.' });
  const kudo = {
    id: uid('kud'),
    from: emp.name,
    fromId: emp.id,
    to: findEmployee(toId)?.name || 'Colleague',
    toId,
    badge: badge || 'Teamwork',
    message,
    date: new Date().toISOString().slice(0, 10),
    likes: 0,
    claps: 0,
  };
  kudos.unshift(kudo);
  res.status(201).json({ kudo, message: 'Kudos sent! 🎉' });
});

router.post('/polls/:id/vote', (req, res) => {
  const poll = polls.find((p) => p.id === req.params.id);
  if (!poll) return res.status(404).json({ error: 'Not found' });
  const { option } = req.body || {};
  const target = poll.options.find((o) => o.label === option);
  if (!target) return res.status(400).json({ error: 'Validation', message: 'Unknown poll option.' });
  if (poll.voted) return res.status(400).json({ error: 'Already voted', message: 'You have already voted in this poll.' });
  target.votes += 1;
  poll.totalVotes += 1;
  poll.voted = option;
  res.json({ poll, message: 'Vote recorded.' });
});

router.post('/announcements', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const { title, body, category } = req.body || {};
  if (!title || !body) return res.status(400).json({ error: 'Validation', message: 'Title and body are required.' });
  const item = {
    id: uid('ann'),
    title,
    body,
    author: emp.name,
    authorId: emp.id,
    date: new Date().toISOString().slice(0, 10),
    category: category || 'General',
    pinned: false,
    likes: 0,
    comments: 0,
    color: '#7c5cfc',
  };
  announcements.unshift(item);
  res.status(201).json({ announcement: item, message: 'Announcement posted.' });
});

router.post('/kudos/:id/clap', (req, res) => {
  const kudo = kudos.find((k) => k.id === req.params.id);
  if (!kudo) return res.status(404).json({ error: 'Not found' });
  kudo.claps += 1;
  res.json({ kudo });
});

export default router;
