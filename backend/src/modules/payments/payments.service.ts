import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ListPaymentsQueryDto } from './payments.dto';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListPaymentsQueryDto, user: { sub: string; role: string }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: any = query.channel ? { channel: query.channel } : {};

    if (user.role === 'STUDENT') {
      const student = await this.prisma.student.findUnique({ where: { userId: user.sub } });
      if (!student) return { page: 1, limit, total: 0, items: [] };
      where.studentId = student.id;
    }

    const [items, total, agg] = await this.prisma.$transaction([
      this.prisma.feePayment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { paidAt: 'desc' },
        include: { student: { select: { studentCode: true, fullName: true } } },
      }),
      this.prisma.feePayment.count({ where }),
      this.prisma.feePayment.aggregate({ where, _sum: { amountINR: true } }),
    ]);

    return { page, limit, total, totalCollectedINR: agg._sum.amountINR ?? 0, items };
  }

  async getReceipt(receiptNo: string, user: { sub: string; role: string }) {
    const payment = await this.prisma.feePayment.findUnique({
      where: { receiptNo },
      include: { student: { select: { userId: true, studentCode: true, fullName: true, phone: true } } },
    });
    if (!payment) throw new NotFoundException('Payment receipt not found');
    if (user.role === 'STUDENT' && payment.student.userId !== user.sub) {
      throw new ForbiddenException('You may only access your own receipts');
    }
    return payment;
  }
}
