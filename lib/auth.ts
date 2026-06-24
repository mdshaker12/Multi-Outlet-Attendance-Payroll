// lib/auth.ts
import { createSupabaseServerClient } from './supabase-server';
import { prisma } from './prisma';

export type UserRole = 'admin' | 'manager';

export async function getCurrentUserWithRole() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const profile = await prisma.profile.findUnique({
    where: { id: user.id },
    include: { outlet: true },
  });

  if (!profile) {
    throw new Error('Profile not found for user');
  }

  return {
    user,
    role: profile.role as UserRole,
    outletId: profile.outletId ?? null,
  };
}