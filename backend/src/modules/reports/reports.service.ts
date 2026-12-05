import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';

@Injectable()
export class ReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getOverview() {
    const cacheKey = 'gci:reports:overview';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const [
      totalStudents,
      totalCourses,
      pendingAdmissions,
      totalCertificates,
      onlineFees,
      offlineFees,
      activeBlockedIps,
    ] = await this.prisma.$transaction([
      this.prisma.student.count(),
      this.prisma.course.count({ where: { isActive: true } }),
      this.prisma.admission.count({ where: { status: 'PENDING' } }),
      this.prisma.certificate.count(),
      this.prisma.feePayment.aggregate({ where: { channel: 'ONLINE' }, _sum: { amountINR: true }, _count: true }),
      this.prisma.feePayment.aggregate({ where: { channel: 'OFFLINE_CASH' }, _sum: { amountINR: true }, _count: true }),
      this.prisma.blockedIp.count({ where: { blockedUntil: { gt: new Date() } } }),
    ]);

    const summary = {
      totalStudents,
      totalCourses,
      pendingAdmissions,
      totalCertificates,
      fees: {
        onlineINR: onlineFees._sum.amountINR ?? 0,
        onlineCount: onlineFees._count,
        offlineCashINR: offlineFees._sum.amountINR ?? 0,
        offlineCashCount: offlineFees._count,
        grandTotalINR: (onlineFees._sum.amountINR ?? 0) + (offlineFees._sum.amountINR ?? 0),
      },
      security: {
        activeBlockedIps,
      },
      generatedAt: new Date().toISOString(),
    };

    await this.redis.set(cacheKey, JSON.stringify(summary), 60);
    return summary;
  }

  async getSecurityLogs() {
    const [logs, blockedIps] = await this.prisma.$transaction([
      this.prisma.securityLoginLog.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
      this.prisma.blockedIp.findMany({ where: { blockedUntil: { gt: new Date() } }, orderBy: { blockedUntil: 'desc' } }),
    ]);
    return { logs, blockedIps };
  }
}
