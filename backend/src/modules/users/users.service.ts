import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ListUsersQueryDto, UpdateUserRoleDto, UpdateUserStatusDto } from './users.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListUsersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where = query.role ? { role: query.role as any } : {};
    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, email: true, fullName: true, role: true, isActive: true, createdAt: true },
      }),
      this.prisma.user.count({ where }),
    ]);
    return { page, limit, total, items };
  }

  async updateStatus(id: string, dto: UpdateUserStatusDto, actorId: string) {
    const exists = await this.prisma.user.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('User not found');
    const updated = await this.prisma.user.update({
      where: { id },
      data: { isActive: dto.isActive },
      select: { id: true, email: true, fullName: true, role: true, isActive: true },
    });
    await this.prisma.auditLog.create({
      data: { userId: actorId, action: 'USER_STATUS_UPDATED', detail: `user=${id} isActive=${dto.isActive}` },
    });
    return updated;
  }

  async updateRole(id: string, dto: UpdateUserRoleDto, actorId: string) {
    const exists = await this.prisma.user.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('User not found');
    const updated = await this.prisma.user.update({
      where: { id },
      data: { role: dto.role },
      select: { id: true, email: true, fullName: true, role: true, isActive: true },
    });
    await this.prisma.auditLog.create({
      data: { userId: actorId, action: 'USER_ROLE_UPDATED', detail: `user=${id} role=${dto.role}` },
    });
    return updated;
  }
}
