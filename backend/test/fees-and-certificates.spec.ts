import { BadRequestException, ConflictException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { createHmac } from 'crypto';
import { CertificatesService } from '../src/modules/certificates/certificates.service';
import { FeesService } from '../src/modules/fees/fees.service';
import { PaymentChannelDto } from '../src/modules/fees/fees.dto';

describe('CertificatesService & FeesService security validation', () => {
  const mockPrisma: any = {
    student: { findUnique: jest.fn() },
    certificate: { findUnique: jest.fn(), create: jest.fn(), count: jest.fn(async () => 0) },
    feePayment: { findUnique: jest.fn(), findFirst: jest.fn(), create: jest.fn(), count: jest.fn(async () => 0) },
    auditLog: { create: jest.fn(async () => ({})) },
  };

  beforeEach(() => jest.clearAllMocks());

  it('rejects non-PDF files even if filename ends in .pdf (magic-byte check)', async () => {
    const svc = new CertificatesService(mockPrisma);
    const fakePdf = Buffer.from('<html>not a pdf</html>');
    await expect(
      svc.issueCertificate(
        { studentId: 's1', courseId: 'c1', grade: 'A+' },
        { originalname: 'fake.pdf', mimetype: 'application/pdf', size: fakePdf.length, buffer: fakePdf },
        'admin-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('prevents a student from downloading another student certificate', async () => {
    mockPrisma.certificate.findUnique.mockResolvedValue({
      id: 'cert-1',
      storageKey: 'nonexistent.pdf',
      originalName: 'cert.pdf',
      student: { userId: 'owner-user-id' },
    });
    const svc = new CertificatesService(mockPrisma);
    await expect(
      svc.getDownloadStreamInfo('cert-1', { sub: 'other-student-id', role: 'STUDENT' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('prevents duplicate ONLINE payment references', async () => {
    mockPrisma.feePayment.findFirst.mockResolvedValue({ id: 'pay-existing' });
    const svc = new FeesService(mockPrisma);
    await expect(
      svc.recordPayment(
        { studentId: 's1', amountINR: 4000, channel: PaymentChannelDto.ONLINE, method: 'UPI', referenceNo: 'UTR123456' },
        'admin-1',
      ),
    ).rejects.toThrow(ConflictException);
  });

  it('verifies HMAC-SHA256 gateway signature server-side and rejects tampered signatures', async () => {
    process.env.PAYMENT_GATEWAY_WEBHOOK_SECRET = 'test-webhook-secret';
    mockPrisma.student.findUnique.mockResolvedValue({ id: 's1', studentCode: 'STU001' });
    mockPrisma.feePayment.findUnique.mockResolvedValue(null);
    mockPrisma.feePayment.create.mockResolvedValue({ id: 'pay-1', receiptNo: 'RCP-2026-0101', gatewayVerified: true });

    const svc = new FeesService(mockPrisma);
    await expect(
      svc.verifyGatewayPayment(
        { studentId: 's1', amountINR: 4000, gatewayOrderId: 'order_1', gatewayPaymentId: 'pay_1', gatewaySignature: 'bad-sig' },
        'u1',
      ),
    ).rejects.toThrow(UnauthorizedException);

    const validSig = createHmac('sha256', 'test-webhook-secret').update('order_1|pay_1').digest('hex');
    const ok = await svc.verifyGatewayPayment(
      { studentId: 's1', amountINR: 4000, gatewayOrderId: 'order_1', gatewayPaymentId: 'pay_1', gatewaySignature: validSig },
      'u1',
    );
    expect(ok.gatewayVerified).toBe(true);
  });
});
