import { verifyToken } from '../lib/auth.js';
import { findEmployee, demoAccounts, permissionMatrix } from '../data/index.js';

export function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Unauthorized', message: 'A valid session token is required.' });
  }
  const employee = findEmployee(payload.employeeId);
  if (!employee) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Session employee no longer exists.' });
  }
  const demo = demoAccounts.find((a) => a.employeeId === employee.id);
  req.user = {
    employeeId: employee.id,
    roleKey: employee.role,
    roleLabel: demo?.role || 'Employee',
    permissions: permissionMatrix[employee.role] || permissionMatrix.employee,
  };
  req.employee = employee;
  next();
}

export function requirePermission(module, action = 'view') {
  return (req, res, next) => {
    const allowed = req.user?.permissions?.[action] || [];
    if (allowed.includes(module) || req.user?.roleKey === 'admin') return next();
    return res.status(403).json({
      error: 'Forbidden',
      message: `Your role does not have ${action} access to ${module}.`,
    });
  };
}

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
