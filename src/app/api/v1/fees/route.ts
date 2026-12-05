import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ok, requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { user, error } = requireAuth(req, ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT', 'STUDENT']);
  if (error) return error;

  if (user!.role === 'STUDENT') {
    const student = await prisma.student.findUnique({ where: { userId: user!.sub } });
    if (!student) return ok({ items: [], total: 0 });
    const items = await prisma.feePayment.findMany({ where: { studentId: student.id }, orderBy: { paidAt: 'desc' } });
    return ok({ items, total: items.length });
  }

  const items = await prisma.feePayment.findMany({
    include: { student: { select: { studentCode: true, fullName: true } } },
    orderBy: { paidAt: 'desc' },
    take: 100,
  });
  return ok({ items, total: items.length });
}
