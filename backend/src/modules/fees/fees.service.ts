import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { PaymentChannelDto, RecordFeePaymentDto, VerifyGatewayPaymentDto } from './fees.dto';

@Injectable()
export class FeesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(user: { sub: string; role: string }) {
    if (user.role === 'STUDENT') {
      const student = await this.prisma.student.findUnique({ where: { userId: user.sub } });
      if (!student) return { items: [], total: 0 };
      const items = await this.prisma.feePayment.findMany({
        where: { studentId: student.id },
        orderBy: { paidAt: 'desc' },
      });
      return { items, total: items.length };
    }
    const items = await this.prisma.feePayment.findMany({
      include: { student: { select: { studentCode: true, fullName: true } } },
      orderBy: { paidAt: 'desc' },
      take: 100,
    });
    return { items, total: items.length };
  }

  async recordPayment(dto: RecordFeePaymentDto, recordedBy: string) {
    if (dto.idempotencyKey) {
      const existing = await this.prisma.feePayment.findUnique({
        where: { idempotencyKey: dto.idempotencyKey },
      });
      if (existing) {
        return { ...existing, deduplicated: true };
      }
    }

    if (dto.channel === PaymentChannelDto.ONLINE && dto.referenceNo) {
      const dupRef = await this.prisma.feePayment.findFirst({
        where: { channel: 'ONLINE', referenceNo: dto.referenceNo },
      });
      if (dupRef) {
        throw new ConflictException(`Duplicate ONLINE payment reference: ${dto.referenceNo}`);
      }
    }

    const student = await this.prisma.student.findUnique({ where: { id: dto.studentId } });
    if (!student) throw new NotFoundException('Student not found');

    const count = await this.prisma.feePayment.count();
    const receiptNo = `RCP-${new Date().getFullYear()}-${String(count + 101).padStart(4, '0')}`;

    const payment = await this.prisma.feePayment.create({
      data: {
        studentId: dto.studentId,
        amountINR: dto.amountINR,
        receiptNo,
        channel: dto.channel,
        method: dto.method,
        referenceNo: dto.referenceNo,
        idempotencyKey: dto.idempotencyKey,
        installmentNo: dto.installmentNo ?? 1,
        notes: dto.notes,
        recordedBy,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: recordedBy,
        action: `FEE_SLIP_${dto.channel}`,
        detail: `${receiptNo} • ₹${dto.amountINR} • ${student.studentCode} • ref=${dto.referenceNo ?? 'CASH'}`,
      },
    });
    return payment;
  }

  async verifyGatewayPayment(dto: VerifyGatewayPaymentDto, actorId: string) {
    const secret = process.env.PAYMENT_GATEWAY_WEBHOOK_SECRET;
    if (!secret) {
      throw new BadRequestException('Payment gateway secret is not configured on the server.');
    }

    const expectedSig = createHmac('sha256', secret)
      .update(`${dto.gatewayOrderId}|${dto.gatewayPaymentId}`)
      .digest('hex');

    const sigBuf = Buffer.from(dto.gatewaySignature, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      throw new UnauthorizedException('Invalid payment gateway signature. Payment rejected.');
    }

    const idempotencyKey = dto.idempotencyKey || `gw:${dto.gatewayPaymentId}`;
    const existing = await this.prisma.feePayment.findUnique({ where: { idempotencyKey } });
    if (existing) return { ...existing, deduplicated: true };

    const student = await this.prisma.student.findUnique({ where: { id: dto.studentId } });
    if (!student) throw new NotFoundException('Student not found');

    const count = await this.prisma.feePayment.count();
    const receiptNo = `RCP-${new Date().getFullYear()}-${String(count + 101).padStart(4, '0')}`;

    const payment = await this.prisma.feePayment.create({
      data: {
        studentId: dto.studentId,
        amountINR: dto.amountINR,
        receiptNo,
        channel: 'ONLINE',
        method: 'UPI_GATEWAY',
        referenceNo: dto.gatewayPaymentId,
        idempotencyKey,
        gatewayOrderId: dto.gatewayOrderId,
        gatewayVerified: true,
        recordedBy: actorId,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: 'FEE_GATEWAY_VERIFIED',
        detail: `${receiptNo} • ₹${dto.amountINR} • order=${dto.gatewayOrderId} • payment=${dto.gatewayPaymentId}`,
      },
    });
    return payment;
  }
}
