import { Router } from 'express';
import { courses, learningPaths, certificates, learningStats } from '../data/index.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    courses,
    paths: learningPaths,
    certificates,
    stats: learningStats,
    categories: [...new Set(courses.map((c) => c.category))],
  });
});

router.post('/courses/:id/enroll', (req, res) => {
  const course = courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'Not found' });
  if (course.status === 'Not started') {
    course.status = 'In progress';
    course.progress = 1;
    course.enrolled += 1;
  }
  res.json({ course, message: 'Enrolled in course.' });
});

router.post('/courses/:id/progress', (req, res) => {
  const course = courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'Not found' });
  const progress = Math.max(0, Math.min(100, Number(req.body?.progress) || 0));
  course.progress = progress;
  course.status = progress >= 100 ? 'Completed' : progress > 0 ? 'In progress' : 'Not started';
  if (progress >= 100) {
    certificates.push({
      id: `cert-${Date.now()}`,
      title: course.title,
      issuedOn: new Date().toISOString().slice(0, 10),
      expiresOn: null,
      credential: `COE3-${course.category.slice(0, 3).toUpperCase()}-${new Date().getFullYear()}-${String(courses.indexOf(course) + 1).padStart(4, '0')}`,
    });
  }
  res.json({ course, message: progress >= 100 ? 'Course completed — certificate issued!' : 'Progress saved.' });
});

router.get('/certificates', (req, res) => {
  res.json({ certificates });
});

export default router;
