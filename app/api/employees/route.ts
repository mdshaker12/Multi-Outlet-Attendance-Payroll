// app/api/employees/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserWithRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const currentUser = await getCurrentUserWithRole();
  if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const outletId = searchParams.get('outletId');

  if (!outletId) {
    return NextResponse.json({ error: 'outletId is required' }, { status: 400 });
  }

  if (currentUser.role === 'manager' && currentUser.outletId !== outletId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const employees = await prisma.employee.findMany({
    where: { outletId },
    orderBy: { name: 'asc' },
  });

  return NextResponse.json({ employees });
}

export async function POST(req: NextRequest) {
  const currentUser = await getCurrentUserWithRole();
  if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();

  const {
    employeeCode,
    name,
    department,
    designation,
    monthlySalary,
    salaryPerDay,
    shift1Start,
    shift1End,
    shift2Start,
    shift2End,
    outletId,
  } = body;

  if (!outletId) {
    return NextResponse.json({ error: 'outletId is required' }, { status: 400 });
  }

  if (currentUser.role === 'manager' && currentUser.outletId !== outletId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const employee = await prisma.employee.create({
    data: {
      employeeCode,
      name,
      department,
      designation,
      monthlySalary,
      salaryPerDay,
      shift1Start,
      shift1End,
      shift2Start,
      shift2End,
      outletId,
    },
  });

  return NextResponse.json({ employee }, { status: 201 });
}