// app/api/employees/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserWithRole } from '@/lib/auth';

type Params = { params: { id: string } };

export async function PUT(req: NextRequest, { params }: Params) {
  const currentUser = await getCurrentUserWithRole();
  if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const id = params.id;

  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (currentUser.role === 'manager' && currentUser.outletId !== existing.outletId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const employee = await prisma.employee.update({
    where: { id },
    data: body,
  });

  return NextResponse.json({ employee });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const currentUser = await getCurrentUserWithRole();
  if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = params.id;

  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (currentUser.role === 'manager' && currentUser.outletId !== existing.outletId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  await prisma.employee.delete({ where: { id } });
  return NextResponse.json({ success: true });
}