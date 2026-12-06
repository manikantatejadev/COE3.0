import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import employeeRoutes from './routes/employees.js';
import attendanceRoutes from './routes/attendance.js';
import leaveRoutes from './routes/leave.js';
import timesheetRoutes from './routes/timesheets.js';
import payrollRoutes from './routes/payroll.js';
import expenseRoutes from './routes/expenses.js';
import hiringRoutes from './routes/hiring.js';
import onboardingRoutes from './routes/onboarding.js';
import performanceRoutes from './routes/performance.js';
import learningRoutes from './routes/learning.js';
import engagementRoutes from './routes/engagement.js';
import helpdeskRoutes from './routes/helpdesk.js';
import assetRoutes from './routes/assets.js';
import documentRoutes from './routes/documents.js';
import reportRoutes from './routes/reports.js';
import adminRoutes from './routes/admin.js';
import inboxRoutes from './routes/inbox.js';
import searchRoutes from './routes/search.js';
import notificationRoutes from './routes/notifications.js';
import { authenticate, requirePermission } from './middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'COE3.0 HRMS API',
    version: '1.0.0',
    mode: 'demo-in-memory',
    database: 'not connected (Prisma schema ready)',
    time: new Date().toISOString(),
  });
});

// Public auth endpoints
app.use('/api/auth', authRoutes);

// Every other API route requires a demo session token.
app.use('/api', authenticate);

// Personal/aggregate endpoints stay open to every authenticated user.
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/inbox', inboxRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/notifications', notificationRoutes);

// Module endpoints are gated by the same permission matrix used in the UI.
app.use('/api/employees', requirePermission('People'), employeeRoutes);
app.use('/api/attendance', requirePermission('Attendance'), attendanceRoutes);
app.use('/api/leave', requirePermission('Leave'), leaveRoutes);
app.use('/api/timesheets', requirePermission('Timesheets'), timesheetRoutes);
app.use('/api/payroll', requirePermission('Payroll'), payrollRoutes);
app.use('/api/expenses', requirePermission('Expenses'), expenseRoutes);
app.use('/api/hiring', requirePermission('Hiring'), hiringRoutes);
app.use('/api/onboarding', requirePermission('Onboarding'), onboardingRoutes);
app.use('/api/performance', requirePermission('Performance'), performanceRoutes);
app.use('/api/learning', requirePermission('Learning'), learningRoutes);
app.use('/api/engagement', requirePermission('Engagement'), engagementRoutes);
app.use('/api/helpdesk', requirePermission('Helpdesk'), helpdeskRoutes);
app.use('/api/assets', requirePermission('Assets'), assetRoutes);
app.use('/api/documents', requirePermission('Documents'), documentRoutes);
app.use('/api/reports', requirePermission('Reports'), reportRoutes);
app.use('/api/admin', requirePermission('Settings'), adminRoutes);

// Serve the built React app in production (single-process deployment).
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((req, res) => {
  res.status(404).json({ error: 'Not found', message: `No route matches ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, next) => {
  console.error('[api-error]', err);
  res.status(err.status || 500).json({
    error: err.name || 'Server error',
    message: err.message || 'Something went wrong.',
  });
});

app.listen(PORT, () => {
  console.log(`\n  COE3.0 HRMS API running at http://localhost:${PORT}`);
  console.log(`  Health check: http://localhost:${PORT}/api/health`);
  console.log(`  Demo mode: in-memory data · Prisma schema ready for PostgreSQL\n`);
});
