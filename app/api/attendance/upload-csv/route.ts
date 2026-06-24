// app/api/attendance/upload-csv/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recomputeSummaryForEmployeeDay, getAttendanceDate } from '@/lib/attendance';
import { getCurrentUserWithRole } from '@/lib/auth';

export const runtime = 'nodejs'; // needed for formdata/file parsing on Vercel

export async function POST(req: NextRequest) {
  const currentUser = await getCurrentUserWithRole();
  if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  const outletId = formData.get('outletId')?.toString();

  if (!file || !outletId) {
    return NextResponse.json({ error: 'file and outletId are required' }, { status: 400 });
  }

  if (currentUser.role === 'manager' && currentUser.outletId !== outletId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const text = await file.text();
  const lines = text.split('\n').filter((l) => l.trim().length > 0);
  const header = lines.shift(); // skip header

  const createdLogs: any[] = [];
  const summaryRecomputeSet = new Set<string>(); // `${employeeId}|${date.toISOString()}`

  for (const line of lines) {
    const [employeeCode, outletIdCsv, timestamp, deviceId] = line.split(',').map((s) => s.trim());
    if (!employeeCode || !outletIdCsv || !timestamp || !deviceId) continue;

    if (outletIdCsv !== outletId) continue;

    const employee = await prisma.employee.findFirst({
      where: { employeeCode, outletId },
    });
    if (!employee) continue;

    const ts = new Date(timestamp);
    const log = await prisma.attendanceLog.create({
      data: {
        employeeId: employee.id,
        outletId,
        timestamp: ts,
        deviceId,
      },
    });

    createdLogs.push(log);
    const key = `${employee.id}|${getAttendanceDate(ts).toISOString()}`;
    summaryRecomputeSet.add(key);
  }

  for (const key of summaryRecomputeSet) {
    const [employeeId, dateIso] = key.split('|');
    await recomputeSummaryForEmployeeDay({
      employeeId,
      outletId,
      date: new Date(dateIso),
    });
  }

  return NextResponse.json({ success: true, count: createdLogs.length });
}