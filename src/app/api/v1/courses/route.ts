import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ok, requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { user, error } = requireAuth(req);
  if (error) return error;

  if (user!.role === 'STUDENT') {
    const student = await prisma.student.findUnique({ where: { userId: user!.sub } });
    if (!student) return ok({ items: [], total: 0 });
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId: student.id },
      include: { course: true, batch: true },
    });
    const items = enrollments.map((e) => ({ ...e.course, progressPct: e.progressPct, activeBatch: e.batch }));
    return ok({ items, total: items.length });
  }

  const items = await prisma.course.findMany({ where: { isActive: true }, orderBy: { createdAt: 'asc' } });
  return ok({ items, total: items.length });
}
