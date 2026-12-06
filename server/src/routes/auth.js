import { Router } from 'express';
import { signToken, verifyToken } from '../lib/auth.js';
import {
  demoAccounts, employees, findEmployee, enrichEmployee, permissionMatrix,
} from '../data/index.js';

const router = Router();

router.get('/demo-accounts', (req, res) => {
  res.json({
    accounts: demoAccounts.map((a) => ({
      ...a,
      employee: enrichEmployee(findEmployee(a.employeeId)),
    })),
    password: 'demo123',
  });
});

router.post('/login', (req, res) => {
  const { email, password, employeeId } = req.body || {};
  let employee = employeeId ? findEmployee(employeeId) : null;
  if (!employee && email) {
    employee = employees.find((e) => e.email.toLowerCase() === String(email).toLowerCase().trim()) || null;
  }
  if (!employee) {
    return res.status(401).json({ error: 'Invalid credentials', message: 'No demo account matches those details.' });
  }
  if (password !== 'demo123') {
    return res.status(401).json({ error: 'Invalid credentials', message: 'The demo password is demo123.' });
  }
  const demo = demoAccounts.find((a) => a.employeeId === employee.id);
  const token = signToken({ employeeId: employee.id, iat: Date.now() });
  res.json({
    token,
    user: {
      ...enrichEmployee(employee),
      roleKey: employee.role,
      roleLabel: demo?.role || 'Employee',
      permissions: permissionMatrix[employee.role] || permissionMatrix.employee,
    },
  });
});

router.get('/me', (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = verifyToken(token);
  const employee = payload ? findEmployee(payload.employeeId) : null;
  if (!employee) return res.status(401).json({ error: 'Unauthorized' });
  const demo = demoAccounts.find((a) => a.employeeId === employee.id);
  res.json({
    user: {
      ...enrichEmployee(employee),
      roleKey: employee.role,
      roleLabel: demo?.role || 'Employee',
      permissions: permissionMatrix[employee.role] || permissionMatrix.employee,
    },
  });
});

export default router;
