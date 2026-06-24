// app/api/payroll/export/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserWithRole } from '@/lib/auth';
import { createClient } from '@supabase/supabase-js';

export async function GET(req: NextRequest) {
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

  const payroll = await prisma.payroll.findMany({
    where: { outletId, month, year },
    include: { employee: true },
    orderBy: { employee: { name: 'asc' } },
  });

  const header = [
    'EmployeeID',
    'Name',
    'PresentDays',
    'ExtraDays',
    'OvertimeDays',
    'TotalPayableDays',
    'FinalSalary',
  ];
  const rows = payroll.map((p) => [
    p.employee.employeeCode,
    p.employee.name,
    p.presentDays.toString(),
    p.extraDays.toString(),
    p.overtimeDays.toString(),
    p.totalPayableDays.toString(),
    p.finalSalary.toString(),
  ]);

  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const fileName = `payroll_${outletId}_${year}_${month}.csv`;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );

  const { data, error } = await supabase.storage
    .from('reports')
    .upload(`payroll/${fileName}`, Buffer.from(csv), {
      contentType: 'text/csv',
      upsert: true,
    });

  if (error) {
    return NextResponse.json({ error: 'Storage upload failed', details: error.message }, { status: 500 });
  }

  const { data: urlData } = await supabase.storage
    .from('reports')
    .getPublicUrl(`payroll/${fileName}`);

  return NextResponse.json({
    success: true,
    fileName,
    publicUrl: urlData.publicUrl,
  });
}