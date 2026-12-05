import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateNotificationDto, ListNotificationsQueryDto } from './notifications.dto';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListNotificationsQueryDto, user: { role: string }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where = ['SUPER_ADMIN', 'INSTITUTE_ADMIN'].includes(user.role)
      ? {}
      : { OR: [{ targetRole: null }, { targetRole: user.role as any }] };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.notification.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
    ]);
    return { page, limit, total, items };
  }

  async create(dto: CreateNotificationDto, actorId: string) {
    return this.prisma.notification.create({
      data: {
        title: dto.title,
        body: dto.body,
        tag: dto.tag ?? 'Notice',
        targetRole: dto.targetRole,
        createdBy: actorId,
      },
    });
  }
}
