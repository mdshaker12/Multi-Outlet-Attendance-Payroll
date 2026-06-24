// app/api/attendance/log/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recomputeSummaryForEmployeeDay, getAttendanceDate } from '@/lib/attendance';
import { verifyBiometricSecret } from '@/lib/biometric';

export async function POST(req: NextRequest) {
  if (!verifyBiometricSecret(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const { employeeId, outletId, timestamp, deviceId } = body as {
    employeeId: string;
    outletId: string;
    timestamp: string;
    deviceId: string;
  };

  if (!employeeId || !outletId || !timestamp || !deviceId) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const ts = new Date(timestamp);

  // Ensure employee belongs to outlet
  const employee = await prisma.employee.findFirst({
    where: { id: employeeId, outletId },
  });
  if (!employee) {
    return NextResponse.json(
      { error: 'Employee not found in outlet' },
      { status: 404 },
    );
  }

  const log = await prisma.attendanceLog.create({
    data: {
      employeeId,
      outletId,
      timestamp: ts,
      deviceId,
    },
  });

  await recomputeSummaryForEmployeeDay({
    employeeId,
    outletId,
    date: getAttendanceDate(ts),
  });

  return NextResponse.json({ success: true, log }, { status: 201 });
}