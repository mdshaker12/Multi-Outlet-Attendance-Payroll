// lib/attendance.ts
import { AttendanceLog, Employee, AttendanceSummary, PrismaClient } from '@prisma/client';
import { startOfDay, endOfDay, isAfter } from 'date-fns';

const prisma = new PrismaClient();

/**
 * Normalize date to start-of-day in server timezone.
 */
export function getAttendanceDate(ts: Date): Date {
  return startOfDay(ts);
}

/**
 * Given an employee and all logs for a day, derive summary: check-in, check-out, present, overtime.
 */
export function buildDailySummary(
  employee: Employee,
  logsForDay: AttendanceLog[],
): Pick<
  AttendanceSummary,
  'checkIn' | 'checkOut' | 'isPresent' | 'isOvertime' | 'overtimeDays'
> {
  if (!logsForDay.length) {
    return {
      checkIn: null,
      checkOut: null,
      isPresent: false,
      isOvertime: false,
      overtimeDays: 0,
    };
  }

  const sorted = logsForDay.sort(
    (a, b) => a.timestamp.getTime() - b.timestamp.getTime(),
  );
  const checkIn = sorted[0].timestamp;
  const checkOut = sorted[sorted.length - 1].timestamp;

  const isPresent = !!checkIn && !!checkOut;

  // Determine shift end time string
  const shiftEndString = employee.shift2End ?? employee.shift1End;
  let isOvertime = false;

  if (isPresent && shiftEndString) {
    const [hh, mm] = shiftEndString.split(':').map(Number);
    const theoreticalShiftEnd = new Date(checkOut);
    theoreticalShiftEnd.setHours(hh, mm ?? 0, 0, 0);

    if (isAfter(checkOut, theoreticalShiftEnd) || checkOut.getTime() === theoreticalShiftEnd.getTime()) {
      isOvertime = true;
    }
  }

  const overtimeDays = isOvertime ? 1 : 0;

  return {
    checkIn,
    checkOut,
    isPresent,
    isOvertime,
    overtimeDays,
  };
}

/**
 * Upsert AttendanceSummary for a given employee, date, and outlet after inserting a log.
 */
export async function recomputeSummaryForEmployeeDay(opts: {
  employeeId: string;
  outletId: string;
  date: Date;
}) {
  const { employeeId, outletId, date } = opts;

  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
  });
  if (!employee) return;

  const logsForDay = await prisma.attendanceLog.findMany({
    where: {
      employeeId,
      outletId,
      timestamp: {
        gte: startOfDay(date),
        lte: endOfDay(date),
      },
    },
    orderBy: { timestamp: 'asc' },
  });

  const summaryData = buildDailySummary(employee, logsForDay);

  await prisma.attendanceSummary.upsert({
    where: {
      employeeId_date: {
        employeeId,
        date: getAttendanceDate(date),
      },
    },
    update: summaryData,
    create: {
      employeeId,
      outletId,
      date: getAttendanceDate(date),
      ...summaryData,
    },
  });
}