import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ok, requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { user, error } = requireAuth(req);
  if (error) return error;
  const items = await prisma.notification.findMany({ orderBy: { createdAt: 'desc' }, take: 30 });
  return ok({ items, total: items.length });
}
