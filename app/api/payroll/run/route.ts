// app/api/payroll/run/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { runPayrollForOutletMonth } from '@/lib/payroll';
import { getCurrentUserWithRole } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const currentUser = await getCurrentUserWithRole();
  if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const outletId = searchParams.get('outletId');
  const month = Number(searchParams.get('month'));
  const year = Number(searchParams.get('year'));

  if (!outletId || !month || !year) {
    return NextResponse.json({ error: 'outletId, month, year are required' }, { status: 400 });
  }

  if (currentUser.role === 'manager' && currentUser.outletId !== outletId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const payrollRecords = await runPayrollForOutletMonth({
    outletId,
    month,
    year,
  });

  return NextResponse.json({ success: true, payrollRecords });
}