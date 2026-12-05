import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateStaffDto, ListStaffQueryDto } from './staff.dto';

@Injectable()
export class StaffService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListStaffQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.staff.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { email: true, role: true, isActive: true } }, batches: true },
      }),
      this.prisma.staff.count(),
    ]);
    return { page, limit, total, items };
  }

  async create(dto: CreateStaffDto, actorId: string) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('A user with this email already exists');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const count = await this.prisma.staff.count();
    const staffCode = `STF${String(count + 1).padStart(3, '0')}`;

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { email, passwordHash, fullName: dto.fullName, role: dto.role },
      });
      const staff = await tx.staff.create({
        data: {
          staffCode,
          userId: user.id,
          fullName: dto.fullName,
          title: dto.title,
          department: dto.department,
          phone: dto.phone,
        },
      });
      await tx.auditLog.create({
        data: { userId: actorId, action: 'STAFF_CREATED', detail: `${staffCode} (${dto.role})` },
      });
      return staff;
    });
  }
}
