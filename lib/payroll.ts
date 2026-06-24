// lib/payroll.ts
import { PrismaClient } from '@prisma/client';
import { startOfMonth, endOfMonth } from 'date-fns';

const prisma = new PrismaClient();

/**
 * Business rules:
 *
 * IF presentDays < 20:
 *   extraDays = 0
 * IF presentDays 20–25:
 *   extraDays = 1
 * IF presentDays 26–31:
 *   extraDays = 2
 *
 * Overtime:
 *   Each overtime day = +1 extra day (overtimeDays)
 *
 * Final:
 *   totalPayableDays = presentDays + extraDays + overtimeDays
 *   finalSalary = totalPayableDays * salaryPerDay
 */
function computeExtraDays(presentDays: number): number {
  if (presentDays < 20) return 0;
  if (presentDays <= 25) return 1;
  return 2; // 26–31
}

export async function runPayrollForOutletMonth(opts: {
  outletId: string;
  year: number;
  month: number; // 1–12
}) {
  const { outletId, year, month } = opts;
  const from = startOfMonth(new Date(year, month - 1, 1));
  const to = endOfMonth(from);

  // Fetch attendance summaries per employee
  const summaries = await prisma.attendanceSummary.findMany({
    where: {
      outletId,
      date: { gte: from, lte: to },
    },
  });

  const employees = await prisma.employee.findMany({
    where: { outletId, isActive: true },
  });

  const groupedByEmployee = new Map<
    string,
    { presentDays: number; overtimeDays: number }
  >();

  for (const s of summaries) {
    const entry = groupedByEmployee.get(s.employeeId) ?? {
      presentDays: 0,
      overtimeDays: 0,
    };
    if (s.isPresent) entry.presentDays += 1;
    if (s.isOvertime) entry.overtimeDays += s.overtimeDays;
    groupedByEmployee.set(s.employeeId, entry);
  }

  const payrollRecords = [];

  for (const emp of employees) {
    const counts = groupedByEmployee.get(emp.id) ?? {
      presentDays: 0,
      overtimeDays: 0,
    };

    const presentDays = counts.presentDays;
    const overtimeDays = counts.overtimeDays;
    const extraDays = computeExtraDays(presentDays);

    const totalPayableDays = presentDays + extraDays + overtimeDays;

    const salaryPerDay = emp.salaryPerDay;
    const finalSalary = salaryPerDay.mul(totalPayableDays); // Decimal

    const record = await prisma.payroll.upsert({
      where: {
        employeeId_month_year: {
          employeeId: emp.id,
          month,
          year,
        },
      },
      update: {
        presentDays,
        extraDays,
        overtimeDays,
        totalPayableDays,
        finalSalary,
      },
      create: {
        employeeId: emp.id,
        outletId,
        month,
        year,
        presentDays,
        extraDays,
        overtimeDays,
        totalPayableDays,
        finalSalary,
      },
    });

    payrollRecords.push(record);
  }

  return payrollRecords;
}