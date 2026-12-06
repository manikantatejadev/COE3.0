import { Router } from 'express';
import {
  tickets, ticketCategories, knowledgeArticles, helpdeskStats, findEmployee, employees,
} from '../data/index.js';
import { uid } from '../data/utils.js';

const router = Router();

const decorate = (t) => ({
  ...t,
  requesterTitle: findEmployee(t.requesterId)?.designation,
  assigneeTitle: findEmployee(t.assigneeId)?.designation,
  ageHours: Math.round((Date.now() - new Date(t.createdAt).getTime()) / 3600000),
});

router.get('/', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const canSeeAll = ['helpdesk', 'hr', 'admin'].includes(req.user.roleKey);
  const visible = canSeeAll
    ? tickets
    : tickets.filter((t) => t.requesterId === emp.id || t.assigneeId === emp.id);
  res.json({
    tickets: visible.map(decorate).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    allTickets: canSeeAll ? tickets.map(decorate) : [],
    myTickets: tickets.filter((t) => t.requesterId === emp.id).map(decorate),
    assigned: tickets.filter((t) => t.assigneeId === emp.id).map(decorate),
    categories: ticketCategories,
    knowledge: knowledgeArticles,
    stats: {
      ...helpdeskStats,
      mine: tickets.filter((t) => t.requesterId === emp.id).length,
    },
    agents: employees.filter((e) => ['helpdesk', 'hr', 'payroll'].includes(e.role)).map((e) => ({ id: e.id, name: e.name, role: e.designation })),
    canSeeAll,
  });
});

router.get('/knowledge', (req, res) => {
  res.json({ articles: knowledgeArticles, categories: [...new Set(knowledgeArticles.map((a) => a.category))] });
});

router.get('/tickets/:id', (req, res) => {
  const ticket = tickets.find((t) => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  res.json({ ticket: decorate(ticket) });
});

router.post('/tickets', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const { subject, description, category, priority } = req.body || {};
  if (!subject || !description) return res.status(400).json({ error: 'Validation', message: 'Subject and description are required.' });
  const cat = ticketCategories.find((c) => c.id === category) || ticketCategories[0];
  const ticket = {
    id: uid('tkt'),
    subject,
    description,
    category: cat.id,
    categoryName: cat.name,
    priority: priority || 'Medium',
    status: 'New',
    requesterId: emp.id,
    requester: emp.name,
    assigneeId: null,
    assignee: 'Unassigned',
    group: cat.group,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    slaDue: new Date(Date.now() + cat.slaHours * 3600000).toISOString(),
    slaStatus: 'On track',
    tags: [],
    comments: [],
    satisfaction: null,
  };
  tickets.unshift(ticket);
  res.status(201).json({ ticket: decorate(ticket), message: 'Ticket created. The team will respond shortly.' });
});

router.post('/tickets/:id/comments', (req, res) => {
  const ticket = tickets.find((t) => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  const emp = findEmployee(req.user.employeeId);
  const { message, internal } = req.body || {};
  if (!message) return res.status(400).json({ error: 'Validation', message: 'Message is required.' });
  const comment = {
    id: uid('tc'),
    author: emp.name,
    authorId: emp.id,
    message,
    at: new Date().toISOString(),
    internal: Boolean(internal) && ['helpdesk', 'hr', 'admin'].includes(req.user.roleKey),
  };
  ticket.comments.push(comment);
  ticket.updatedAt = new Date().toISOString();
  if (ticket.status === 'New') ticket.status = 'In progress';
  res.status(201).json({ ticket: decorate(ticket), comment, message: 'Reply added.' });
});

router.patch('/tickets/:id', (req, res) => {
  const ticket = tickets.find((t) => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  const { status, assigneeId, priority } = req.body || {};
  if (status) ticket.status = status;
  if (priority) ticket.priority = priority;
  if (assigneeId) {
    ticket.assigneeId = assigneeId;
    ticket.assignee = findEmployee(assigneeId)?.name || 'Unassigned';
  }
  ticket.updatedAt = new Date().toISOString();
  res.json({ ticket: decorate(ticket), message: 'Ticket updated.' });
});

router.post('/tickets/:id/satisfaction', (req, res) => {
  const ticket = tickets.find((t) => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  ticket.satisfaction = Math.max(1, Math.min(5, Number(req.body?.rating) || 5));
  res.json({ ticket, message: 'Thanks for your feedback!' });
});

export default router;
