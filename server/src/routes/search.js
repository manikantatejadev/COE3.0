import { Router } from 'express';
import {
  employees, projects, policies, tickets, courses, candidates, knowledgeArticles,
  announcements, requisitions,
} from '../data/index.js';

const router = Router();

router.get('/', (req, res) => {
  const q = String(req.query.q || '').toLowerCase().trim();
  if (!q || q.length < 2) {
    return res.json({ query: q, groups: [], total: 0 });
  }
  const match = (text) => String(text).toLowerCase().includes(q);
  const viewable = new Set(req.user.permissions?.view || []);
  const allow = (module) => req.user.roleKey === 'admin' || viewable.has(module);
  const groups = [
    allow('People') && {
      group: 'People',
      icon: 'users',
      items: employees
        .filter((e) => match(e.name) || match(e.email) || match(e.designation) || match(e.department) || match(e.code))
        .slice(0, 5)
        .map((e) => ({ id: e.id, title: e.name, subtitle: `${e.designation} · ${e.department}`, href: `/people/${e.id}`, badge: e.code })),
    },
    allow('Timesheets') && {
      group: 'Projects',
      icon: 'folder-kanban',
      items: projects
        .filter((p) => match(p.name) || match(p.client) || match(p.code))
        .slice(0, 4)
        .map((p) => ({ id: p.id, title: p.name, subtitle: p.client, href: '/projects', badge: p.status })),
    },
    allow('Documents') && {
      group: 'Policies',
      icon: 'shield-check',
      items: policies
        .filter((p) => match(p.name) || match(p.category))
        .slice(0, 4)
        .map((p) => ({ id: p.id, title: p.name, subtitle: `${p.category} · ${p.version}`, href: '/documents', badge: p.status })),
    },
    allow('Helpdesk') && {
      group: 'Tickets',
      icon: 'life-buoy',
      items: tickets
        .filter((t) => match(t.subject) || match(t.id) || match(t.categoryName))
        .slice(0, 4)
        .map((t) => ({ id: t.id, title: t.subject, subtitle: `${t.id} · ${t.status}`, href: '/helpdesk', badge: t.priority })),
    },
    allow('Learning') && {
      group: 'Learning',
      icon: 'graduation-cap',
      items: courses
        .filter((c) => match(c.title) || match(c.category) || match(c.instructor))
        .slice(0, 4)
        .map((c) => ({ id: c.id, title: c.title, subtitle: `${c.category} · ${c.duration}`, href: '/learning', badge: c.level })),
    },
    allow('Hiring') && {
      group: 'Candidates',
      icon: 'user-search',
      items: candidates
        .filter((c) => match(c.name) || match(c.role) || match(c.email))
        .slice(0, 4)
        .map((c) => ({ id: c.id, title: c.name, subtitle: `${c.role} · ${c.stage}`, href: '/hiring', badge: c.stage })),
    },
    allow('Helpdesk') && {
      group: 'Knowledge base',
      icon: 'book-open',
      items: knowledgeArticles
        .filter((a) => match(a.title) || match(a.category) || match(a.excerpt))
        .slice(0, 3)
        .map((a) => ({ id: a.id, title: a.title, subtitle: a.category, href: '/helpdesk', badge: 'Article' })),
    },
  ].filter(Boolean).filter((g) => g.items.length > 0);
  res.json({ query: q, groups, total: groups.reduce((s, g) => s + g.items.length, 0) });
});

router.get('/suggestions', (req, res) => {
  res.json({
    suggestions: [
      'Aarav Sharma', 'Engineering', 'Atlas Banking Platform', 'Leave policy', 'Payslip',
      'VPN setup', 'Naina Bhat', 'Q4 review',
    ],
  });
});

export default router;
