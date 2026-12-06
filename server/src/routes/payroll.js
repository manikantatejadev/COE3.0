import { Router } from 'express';
import {
  payslipsFor, getSalaryStructure, salaryComponents, payrollRuns, payrollExceptions,
  payrollStats, findEmployee, employees, payslips,
} from '../data/index.js';

const router = Router();

router.get('/', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const isAdmin = ['payroll', 'finance', 'admin', 'hr'].includes(req.user.roleKey);
  res.json({
    employee: { id: emp.id, name: emp.name, designation: emp.designation, department: emp.department, bank: emp.bank, pan: emp.taxId, uan: emp.uan },
    structure: getSalaryStructure(emp),
    components: salaryComponents,
    payslips: payslipsFor(emp.id),
    runs: isAdmin ? payrollRuns : [],
    exceptions: isAdmin ? payrollExceptions : [],
    stats: isAdmin ? payrollStats : {
      ...payrollStats,
      headcount: undefined,
    },
    admin: isAdmin,
    teamPayroll: isAdmin
      ? employees.map((e) => {
        const structure = getSalaryStructure(e);
        return {
          employeeId: e.id, name: e.name, department: e.department, designation: e.designation,
          gross: structure.gross, deductions: structure.totalDeductions, net: structure.net,
          status: 'Processed', bank: e.bank,
        };
      })
      : [],
  });
});

router.get('/payslips', (req, res) => {
  res.json({ payslips: payslipsFor(req.user.employeeId) });
});

router.get('/payslips/:id', (req, res) => {
  const slip = payslips.find((p) => p.id === req.params.id);
  if (!slip) return res.status(404).json({ error: 'Not found' });
  const canView = slip.employeeId === req.user.employeeId || ['payroll', 'finance', 'admin', 'hr'].includes(req.user.roleKey);
  if (!canView) return res.status(403).json({ error: 'Forbidden' });
  const emp = findEmployee(slip.employeeId);
  res.json({ payslip: slip, employee: { id: emp.id, name: emp.name, designation: emp.designation, department: emp.department, code: emp.code, bank: emp.bank, pan: emp.taxId, uan: emp.uan } });
});

router.get('/runs', (req, res) => {
  res.json({ runs: payrollRuns, exceptions: payrollExceptions, stats: payrollStats });
});

router.post('/runs/:id/advance', (req, res) => {
  const run = payrollRuns.find((r) => r.id === req.params.id);
  if (!run) return res.status(404).json({ error: 'Not found' });
  const activeIndex = run.stages.findIndex((s) => s.status === 'active');
  if (activeIndex >= 0) {
    run.stages[activeIndex].status = 'done';
    if (run.stages[activeIndex + 1]) run.stages[activeIndex + 1].status = 'active';
  }
  const next = run.stages.find((s) => s.status === 'active');
  run.status = next ? (next.name === 'Pay & publish' ? 'Approved' : 'Under review') : 'Closed';
  res.json({ run, message: `Payroll advanced to “${next?.name || 'Closed'}”.` });
});

router.get('/team', (req, res) => {
  if (!['payroll', 'finance', 'admin', 'hr'].includes(req.user.roleKey)) {
    return res.status(403).json({ error: 'Forbidden', message: 'Payroll data is restricted.' });
  }
  res.json({
    employees: employees.map((e) => {
      const structure = getSalaryStructure(e);
      return {
        employeeId: e.id, name: e.name, department: e.department, designation: e.designation,
        annualCtc: e.salary, gross: structure.gross, deductions: structure.totalDeductions, net: structure.net,
        status: e.status,
      };
    }),
    runs: payrollRuns,
    exceptions: payrollExceptions,
    stats: payrollStats,
  });
});

export default router;
