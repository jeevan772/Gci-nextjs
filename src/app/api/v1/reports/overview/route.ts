import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ok, requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { error } = requireAuth(req, ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT']);
  if (error) return error;

  const [totalStudents, totalCourses, totalCertificates, onlineFees, offlineFees, activeBlockedIps] =
    await prisma.$transaction([
      prisma.student.count(),
      prisma.course.count({ where: { isActive: true } }),
      prisma.certificate.count(),
      prisma.feePayment.aggregate({ where: { channel: 'ONLINE' }, _sum: { amountINR: true }, _count: true }),
      prisma.feePayment.aggregate({ where: { channel: 'OFFLINE_CASH' }, _sum: { amountINR: true }, _count: true }),
      prisma.blockedIp.count({ where: { blockedUntil: { gt: new Date() } } }),
    ]);

  return ok({
    totalStudents,
    totalCourses,
    totalCertificates,
    fees: {
      onlineINR: onlineFees._sum.amountINR ?? 0,
      offlineCashINR: offlineFees._sum.amountINR ?? 0,
      grandTotalINR: (onlineFees._sum.amountINR ?? 0) + (offlineFees._sum.amountINR ?? 0),
    },
    security: { activeBlockedIps },
  });
}
