import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ok, requireAuth } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { user, error } = requireAuth(req);
  if (error) return error;
  await prisma.user.update({ where: { id: user!.sub }, data: { refreshTokenHash: null } });
  return ok({ loggedOut: true });
}
