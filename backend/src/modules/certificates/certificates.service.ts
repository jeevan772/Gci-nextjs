import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../../prisma/prisma.service';
import { IssueCertificateDto } from './certificates.dto';

const PDF_MAGIC_HEADER = Buffer.from('%PDF-');
const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB limit

@Injectable()
export class CertificatesService {
  private readonly storageDir: string;

  constructor(private readonly prisma: PrismaService) {
    this.storageDir = path.resolve(process.env.CERT_STORAGE_DIR || './storage/certificates');
  }

  validatePdfBuffer(buffer: Buffer, mimeType: string): void {
    if (mimeType !== 'application/pdf') {
      throw new BadRequestException('Only application/pdf certificates are permitted.');
    }
    if (!buffer || buffer.length === 0 || buffer.length > MAX_PDF_BYTES) {
      throw new BadRequestException('PDF file must be between 1 byte and 5 MB.');
    }
    if (!buffer.subarray(0, 5).equals(PDF_MAGIC_HEADER)) {
      throw new BadRequestException('Invalid PDF signature (magic bytes check failed).');
    }
  }

  async listForUser(user: { sub: string; role: string }) {
    if (user.role === 'STUDENT') {
      const student = await this.prisma.student.findUnique({ where: { userId: user.sub } });
      if (!student) return { items: [], total: 0 };
      const items = await this.prisma.certificate.findMany({
        where: { studentId: student.id },
        include: { course: { select: { title: true, code: true } } },
        orderBy: { issuedAt: 'desc' },
      });
      return { items, total: items.length };
    }
    const items = await this.prisma.certificate.findMany({
      include: {
        student: { select: { studentCode: true, fullName: true } },
        course: { select: { title: true } },
      },
      orderBy: { issuedAt: 'desc' },
    });
    return { items, total: items.length };
  }

  async issueCertificate(
    dto: IssueCertificateDto,
    file: { originalname: string; mimetype: string; size: number; buffer: Buffer },
    issuedBy: string,
  ) {
    if (!file || !file.buffer) {
      throw new BadRequestException('A PDF certificate file is required.');
    }
    this.validatePdfBuffer(file.buffer, file.mimetype);

    const student = await this.prisma.student.findUnique({ where: { id: dto.studentId } });
    if (!student) throw new NotFoundException('Student not found');

    await fs.promises.mkdir(this.storageDir, { recursive: true });
    const storageKey = `${randomUUID()}.pdf`;
    const fullPath = path.join(this.storageDir, storageKey);
    await fs.promises.writeFile(fullPath, file.buffer, { mode: 0o600 });

    const count = await this.prisma.certificate.count();
    const certificateNo = `GCI-CERT-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const safeOriginalName = path.basename(dto.originalName || file.originalname || `${certificateNo}.pdf`).replace(/[^a-zA-Z0-9._-]/g, '_');

    const cert = await this.prisma.certificate.create({
      data: {
        certificateNo,
        studentId: dto.studentId,
        courseId: dto.courseId,
        grade: dto.grade,
        storageKey,
        originalName: safeOriginalName,
        mimeType: 'application/pdf',
        issuedBy,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: issuedBy,
        action: 'CERTIFICATE_ISSUED',
        detail: `${certificateNo} student=${student.studentCode} key=${storageKey}`,
      },
    });

    return cert;
  }

  async getDownloadStreamInfo(certId: string, user: { sub: string; role: string }) {
    const cert = await this.prisma.certificate.findUnique({
      where: { id: certId },
      include: { student: true },
    });
    if (!cert) throw new NotFoundException('Certificate not found');
    if (user.role === 'STUDENT' && cert.student.userId !== user.sub) {
      throw new ForbiddenException('Students may only download their own certificates.');
    }
    const safeKey = path.basename(cert.storageKey);
    const fullPath = path.join(this.storageDir, safeKey);
    if (!fs.existsSync(fullPath)) {
      throw new NotFoundException('Certificate PDF file is missing from storage');
    }
    return { cert, fullPath };
  }
}
