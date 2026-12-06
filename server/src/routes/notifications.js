import { Router } from 'express';
import { notifications } from '../data/index.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    notifications,
    unread: notifications.filter((n) => !n.read).length,
  });
});

router.post('/read-all', (req, res) => {
  notifications.forEach((n) => { n.read = true; });
  res.json({ notifications, message: 'All notifications marked as read.' });
});

router.post('/:id/read', (req, res) => {
  const notification = notifications.find((n) => n.id === req.params.id);
  if (!notification) return res.status(404).json({ error: 'Not found' });
  notification.read = true;
  res.json({ notification, unread: notifications.filter((n) => !n.read).length });
});

export default router;
