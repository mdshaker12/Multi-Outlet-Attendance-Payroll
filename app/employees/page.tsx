// app/employees/page.tsx
import { prisma } from '@/lib/prisma';
import { getCurrentUserWithRole } from '@/lib/auth';
import { EmployeesClient } from './employees-client';

export default async function EmployeesPage() {
  const currentUser = await getCurrentUserWithRole();
  if (!currentUser) return <div>Please log in.</div>;
  const outletId = currentUser.role === 'manager' ? currentUser.outletId! : undefined;
  if (!outletId) return <div>Select an outlet.</div>;

  const employees = await prisma.employee.findMany({
    where: { outletId },
    orderBy: { name: 'asc' },
  });

  return <EmployeesClient initialEmployees={employees} outletId={outletId} />;
}