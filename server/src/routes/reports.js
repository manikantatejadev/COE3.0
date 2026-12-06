import { Router } from 'express';
import { reportCatalog, reportDatasets, employees, payrollStats, helpdeskStats, projectStats } from '../data/index.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    catalog: reportCatalog,
    datasets: reportDatasets,
    stats: {
      available: reportCatalog.length,
      scheduled: reportCatalog.filter((r) => r.schedule !== 'On demand').length,
      lastRun: reportCatalog[0]?.lastRun,
      exportsThisMonth: 42,
      headcount: employees.length,
      payrollCost: payrollStats.monthlyCost,
      slaCompliance: helpdeskStats.slaCompliance,
      utilization: projectStats.billableUtilization,
    },
  });
});

router.get('/export/:id', (req, res) => {
  const report = reportCatalog.find((r) => r.id === req.params.id);
  if (!report) return res.status(404).json({ error: 'Not found' });

  let rows = [];
  if (req.params.id === 'rep-1') {
    rows = [['Month', 'Headcount', 'Joiners', 'Exits'], ...reportDatasets.headcountTrend.map((r) => [r.month, r.headcount, r.joiners, r.exits])];
  } else if (req.params.id === 'rep-3') {
    rows = [['Leave type', 'Used', 'Available'], ...reportDatasets.leaveUsage.map((r) => [r.type, r.used, r.available])];
  } else if (req.params.id === 'rep-7') {
    rows = [['Stage', 'Count'], ...reportDatasets.hiringFunnel.map((r) => [r.stage, r.count])];
  } else {
    rows = [['Metric', 'Value'], ['Report', report.name], ['Category', report.category], ['Last run', report.lastRun], ['Owner', report.owner]];
  }
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${report.name.replace(/\s+/g, '-').toLowerCase()}.csv"`);
  res.send(csv);
});

export default router;
