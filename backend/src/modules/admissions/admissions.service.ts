import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAdmissionDto, ListAdmissionsQueryDto, UpdateAdmissionStatusDto } from './admissions.dto';

@Injectable()
export class AdmissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListAdmissionsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where = query.status ? { status: query.status } : {};
    const [items, total] = await this.prisma.$transaction([
      this.prisma.admission.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { course: { select: { id: true, code: true, title: true } } },
      }),
      this.prisma.admission.count({ where }),
    ]);
    return { page, limit, total, items };
  }

  async create(dto: CreateAdmissionDto) {
    return this.prisma.admission.create({
      data: dto,
      include: { course: { select: { code: true, title: true } } },
    });
  }

  async updateStatus(id: string, dto: UpdateAdmissionStatusDto, actorId: string) {
    const exists = await this.prisma.admission.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Admission application not found');
    const updated = await this.prisma.admission.update({
      where: { id },
      data: { status: dto.status },
    });
    await this.prisma.auditLog.create({
      data: { userId: actorId, action: 'ADMISSION_DECISION', detail: `admission=${id} status=${dto.status}` },
    });
    return updated;
  }
}
