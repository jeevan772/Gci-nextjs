import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ok, requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { user, error } = requireAuth(req);
  if (error) return error;

  if (user!.role === 'STUDENT') {
    const student = await prisma.student.findUnique({
      where: { userId: user!.sub },
      include: { enrollments: { include: { course: true } } },
    });
    return ok({ items: student ? [student] : [], total: student ? 1 : 0 });
  }

  const items = await prisma.student.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { enrollments: { include: { course: { select: { code: true, title: true } } } } },
  });
  return ok({ items, total: items.length });
}
