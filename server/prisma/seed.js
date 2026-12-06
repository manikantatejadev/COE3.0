/**
 * COE3.0 HRMS — Prisma seed
 * ---------------------------------------------------------------------------
 * This seed is only used after a real database is connected.
 * The demo app itself runs entirely on server/src/data and does not need it.
 *
 * Usage:
 *   DATABASE_URL="postgresql://..." npm run prisma:generate
 *   DATABASE_URL="postgresql://..." npm run prisma:migrate
 *   DATABASE_URL="postgresql://..." npm run prisma:seed
 */
import { PrismaClient } from '@prisma/client';
import {
  employees, departments, locations, leaveTypes, leaveBalances, projects,
  projectTasks, courses, policies, integrations, expensePolicies, assets,
  roleCatalog, permissionModules, permissionMatrix, demoAccounts, companySettings,
} from '../src/data/index.js';

const prisma = new PrismaClient();

const date = (value) => (value ? new Date(value) : null);

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set. Demo mode does not require a database.');
    process.exit(1);
  }

  console.log('Seeding COE3.0 HRMS…');

  const tenant = await prisma.tenant.upsert({
    where: { slug: 'coe3' },
    update: {},
    create: {
      name: companySettings.name,
      slug: 'coe3',
      domain: companySettings.domain,
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      brandColor: companySettings.brandColor,
    },
  });

  // Permissions + roles
  const permissionKeys = [];
  for (const module of permissionModules) {
    for (const action of ['view', 'create', 'approve', 'administer']) {
      const permission = await prisma.permission.upsert({
        where: { key: `${module.toLowerCase()}.${action}` },
        update: {},
        create: { key: `${module.toLowerCase()}.${action}`, module, action },
      });
      permissionKeys.push(permission);
    }
  }

  const roleMap = {};
  for (const role of roleCatalog) {
    const created = await prisma.role.upsert({
      where: { tenantId_key: { tenantId: tenant.id, key: role.id } },
      update: {},
      create: {
        tenantId: tenant.id,
        key: role.id,
        name: role.name,
        description: role.description,
        scope: role.scope,
        isSystem: true,
      },
    });
    roleMap[role.id] = created;
    const granted = permissionMatrix[role.id] || { view: [], create: [], approve: [], administer: [] };
    for (const [action, modules] of Object.entries(granted)) {
      for (const module of modules) {
        const permission = permissionKeys.find((p) => p.module === module && p.action === action);
        if (!permission) continue;
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: created.id, permissionId: permission.id } },
          update: {},
          create: { roleId: created.id, permissionId: permission.id, scope: role.scope },
        });
      }
    }
  }

  // Organization
  const departmentMap = {};
  for (const dept of departments) {
    const created = await prisma.department.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: dept.id } },
      update: {},
      create: { tenantId: tenant.id, name: dept.name, code: dept.id, color: dept.color },
    });
    departmentMap[dept.id] = created;
  }

  const locationMap = {};
  for (const loc of locations) {
    const created = await prisma.location.create({
      data: { tenantId: tenant.id, name: loc.name, type: loc.type, country: loc.country, timezone: loc.timezone },
    }).catch(async () => {
      const existing = await prisma.location.findFirst({ where: { tenantId: tenant.id, name: loc.name } });
      return existing;
    });
    locationMap[loc.name] = created;
  }

  // Employees
  const employeeMap = {};
  for (const emp of employees) {
    const created = await prisma.employee.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: emp.code } },
      update: {},
      create: {
        tenantId: tenant.id,
        code: emp.code,
        firstName: emp.firstName,
        lastName: emp.lastName,
        email: emp.email,
        phone: emp.phone,
        gender: emp.gender,
        dob: date(emp.dob),
        address: emp.address,
        about: emp.about,
        status: emp.status,
        joinDate: date(emp.joinDate),
        employmentType: emp.employmentType,
        workMode: emp.workMode,
        locationId: locationMap[emp.location]?.id,
        departmentId: departmentMap[emp.departmentId]?.id,
        designation: emp.designation,
        grade: emp.grade,
        salaryAnnual: emp.salary,
        bankName: emp.bank?.name,
        bankAccountMasked: emp.bank?.account,
        taxId: emp.taxId,
        uan: emp.uan,
      },
    });
    employeeMap[emp.id] = created;
  }
  for (const emp of employees) {
    if (emp.managerId && employeeMap[emp.managerId]) {
      await prisma.employee.update({
        where: { id: employeeMap[emp.id].id },
        data: { managerId: employeeMap[emp.managerId].id },
      });
    }
  }

  // Demo users
  for (const account of demoAccounts) {
    const emp = employeeMap[account.employeeId];
    if (!emp) continue;
    const user = await prisma.user.upsert({
      where: { employeeId: emp.id },
      update: {},
      create: {
        tenantId: tenant.id,
        email: account.email,
        passwordHash: 'demo123-placeholder-replace-with-bcrypt',
        employeeId: emp.id,
        status: 'Active',
      },
    });
    const role = roleMap[employees.find((e) => e.id === account.employeeId)?.role];
    if (role) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: role.id } },
        update: {},
        create: { userId: user.id, roleId: role.id, scope: 'self' },
      });
    }
  }

  // Leave policies + balances
  const policyMap = {};
  for (const type of leaveTypes) {
    const policy = await prisma.leavePolicy.upsert({
      where: { tenantId_code_version: { tenantId: tenant.id, code: type.code, version: 'v1' } },
      update: {},
      create: {
        tenantId: tenant.id,
        name: type.name,
        code: type.code,
        annualQuota: type.annual,
        accrual: 'Monthly',
        carryForward: type.carryForward,
        requiresDocument: type.requiresDocument,
        noticeDays: type.noticeDays,
        effectiveFrom: new Date(new Date().getFullYear(), 0, 1),
      },
    });
    policyMap[type.id] = policy;
  }
  for (const balance of leaveBalances) {
    const emp = employeeMap[balance.employeeId];
    const policy = policyMap[balance.typeId];
    if (!emp || !policy) continue;
    await prisma.leaveBalance.upsert({
      where: { employeeId_policyId_year: { employeeId: emp.id, policyId: policy.id, year: new Date().getFullYear() } },
      update: {},
      create: {
        employeeId: emp.id,
        policyId: policy.id,
        year: new Date().getFullYear(),
        total: balance.total,
        used: balance.used,
        pending: balance.pending,
        available: balance.available,
      },
    });
  }

  // Projects
  const projectMap = {};
  for (const project of projects) {
    const created = await prisma.project.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: project.code } },
      update: {},
      create: {
        tenantId: tenant.id,
        code: project.code,
        name: project.name,
        client: project.client,
        managerId: employeeMap[project.managerId]?.id,
        status: project.status,
        billable: project.billable,
        rate: project.rate,
        budget: project.budget,
        spent: project.spent,
        startDate: date(project.startDate),
        endDate: date(project.endDate),
        description: project.description,
        color: project.color,
      },
    });
    projectMap[project.id] = created;
    for (const memberId of project.members) {
      if (!employeeMap[memberId]) continue;
      await prisma.projectMember.upsert({
        where: { projectId_employeeId: { projectId: created.id, employeeId: employeeMap[memberId].id } },
        update: {},
        create: { projectId: created.id, employeeId: employeeMap[memberId].id },
      });
    }
  }
  for (const task of projectTasks) {
    const project = projectMap[task.projectId];
    if (!project) continue;
    await prisma.timesheetTask.create({
      data: { projectId: project.id, name: task.name, billable: task.billable, estimateHours: task.estimate },
    }).catch(() => {});
  }

  // Learning
  for (const course of courses) {
    await prisma.course.create({
      data: {
        tenantId: tenant.id,
        title: course.title,
        category: course.category,
        level: course.level,
        durationMinutes: 60,
        lessons: course.lessons,
        instructor: course.instructor,
        rating: course.rating,
        description: course.tags?.join(', '),
        thumbnailColor: course.color,
      },
    }).catch(() => {});
  }

  // Policies
  for (const policy of policies) {
    await prisma.policyVersion.upsert({
      where: { policyId_version: { policyId: policy.id, version: policy.version } },
      update: {},
      create: {
        tenantId: tenant.id,
        policyId: policy.id,
        version: policy.version,
        name: policy.name,
        category: policy.category,
        ownerId: employeeMap[demoAccounts.find((a) => a.label === policy.owner)?.employeeId]?.id,
        effectiveDate: date(policy.effectiveDate),
        reviewDate: date(policy.reviewDate),
        audience: policy.audience,
        required: policy.required,
        status: policy.status,
        publishedAt: policy.status === 'Published' ? new Date() : null,
      },
    });
  }

  // Integrations
  for (const integration of integrations) {
    await prisma.integration.create({
      data: {
        tenantId: tenant.id,
        name: integration.name,
        category: integration.category,
        status: integration.status,
        lastSyncAt: integration.status === 'Connected' ? new Date() : null,
      },
    }).catch(() => {});
  }

  // Expense policies
  for (const policy of expensePolicies) {
    await prisma.expensePolicy.create({
      data: {
        tenantId: tenant.id,
        name: policy.name,
        category: policy.category,
        limitAmount: 50000,
        receiptRequired: policy.receipt === 'Required',
        approverRole: policy.approver,
        notes: policy.notes,
      },
    }).catch(() => {});
  }

  // Assets
  for (const asset of assets) {
    await prisma.asset.create({
      data: {
        tenantId: tenant.id,
        tag: asset.tag,
        name: asset.name,
        type: asset.type,
        model: asset.model,
        serial: asset.serial,
        purchaseDate: date(asset.purchasedOn),
        warrantyUntil: date(asset.warrantyUntil),
        value: asset.value,
        condition: asset.condition,
        status: asset.status,
      },
    }).catch(() => {});
  }

  console.log('Seed complete. Demo password is demo123 (replace the placeholder hash with bcrypt in production).');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
