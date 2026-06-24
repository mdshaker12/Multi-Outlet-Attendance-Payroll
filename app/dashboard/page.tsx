// app/dashboard/page.tsx
import { prisma } from '@/lib/prisma';
import { getCurrentUserWithRole } from '@/lib/auth';
import { startOfDay, endOfDay } from 'date-fns';

export default async function DashboardPage() {
  const currentUser = await getCurrentUserWithRole();
  if (!currentUser) {
    return <div>Please log in.</div>;
  }

  const outletId = currentUser.role === 'manager' ? currentUser.outletId! : undefined;

  if (!outletId) {
    return <div>Select an outlet above.</div>;
  }

  const today = new Date();
  const todayStart = startOfDay(today);
  const todayEnd = endOfDay(today);

  const [totalEmployees, todaySummaries, todayOvertime, payrollSummary] = await Promise.all([
    prisma.employee.count({ where: { outletId, isActive: true } }),
    prisma.attendanceSummary.count({
      where: { outletId, date: { gte: todayStart, lte: todayEnd }, isPresent: true },
    }),
    prisma.attendanceSummary.count({
      where: { outletId, date: { gte: todayStart, lte: todayEnd }, isOvertime: true },
    }),
    prisma.payroll.aggregate({
      where: { outletId },
      _sum: { finalSalary: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold tracking-tight">Admin Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-4">
        <DashboardCard title="Total Employees" value={totalEmployees} />
        <DashboardCard title="Present Today" value={todaySummaries} />
        <DashboardCard title="Overtime Today" value={todayOvertime} />
        <DashboardCard
          title="Total Payroll (All Months)"
          value={Number(payrollSummary._sum.finalSalary ?? 0).toFixed(2)}
        />
      </div>
    </div>
  );
}

function DashboardCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="rounded-md border bg-card p-4 shadow-sm">
      <div className="text-xs font-medium text-muted-foreground">{title}</div>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
    </div>
  );
}