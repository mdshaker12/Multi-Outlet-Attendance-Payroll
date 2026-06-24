// components/layout/app-header.tsx
import Link from 'next/link';
import { OutletSelector } from './outlet-selector';
import { getCurrentUserWithRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function AppHeader() {
  const currentUser = await getCurrentUserWithRole();
  const outlets = await prisma.outlet.findMany({
    orderBy: { name: 'asc' },
  });

  let initialSelectedId: string | null = null;

  if (currentUser?.role === 'manager') {
    initialSelectedId = currentUser.outletId!;
  } else if (outlets.length) {
    initialSelectedId = outlets[0].id;
  }

  const outletOptions = outlets.map((o) => ({ id: o.id, name: o.name }));

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-4">
          <span className="font-semibold text-lg tracking-tight">Biometric Attendance & Payroll</span>
          <nav className="hidden gap-3 text-sm md:flex">
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/employees">Employees</Link>
            <Link href="/attendance">Attendance</Link>
            <Link href="/payroll">Payroll</Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <OutletSelector initialOutlets={outletOptions} initialSelectedId={initialSelectedId} />
          <span className="text-xs text-muted-foreground">
            {currentUser?.role.toUpperCase()} {currentUser?.user.email}
          </span>
        </div>
      </div>
    </header>
  );
}