import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBatchDto, CreateCourseDto, ListCoursesQueryDto } from './courses.dto';

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListCoursesQueryDto, user: { sub: string; role: string }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;

    // Student-scoped courses: students only see their enrolled courses
    if (user.role === 'STUDENT') {
      const student = await this.prisma.student.findUnique({ where: { userId: user.sub } });
      if (!student) return { page: 1, limit, total: 0, items: [] };
      const enrollments = await this.prisma.enrollment.findMany({
        where: { studentId: student.id },
        include: { course: { include: { batches: true, materials: true } }, batch: true },
        orderBy: { enrolledAt: 'desc' },
      });
      const items = enrollments.map((e) => ({ ...e.course, progressPct: e.progressPct, activeBatch: e.batch }));
      return { page: 1, limit, total: items.length, items };
    }

    const where = {
      isActive: true,
      ...(query.category ? { category: query.category } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.course.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'asc' },
        include: { batches: true, _count: { select: { enrollments: true } } },
      }),
      this.prisma.course.count({ where }),
    ]);
    return { page, limit, total, items };
  }

  async create(dto: CreateCourseDto, actorId: string) {
    const course = await this.prisma.course.create({ data: dto });
    await this.prisma.auditLog.create({
      data: { userId: actorId, action: 'COURSE_CREATED', detail: `${dto.code} - ${dto.title}` },
    });
    return course;
  }

  async createBatch(courseId: string, dto: CreateBatchDto, actorId: string) {
    const batch = await this.prisma.batch.create({
      data: { ...dto, courseId },
    });
    await this.prisma.auditLog.create({
      data: { userId: actorId, action: 'BATCH_CREATED', detail: `course=${courseId} batch=${dto.name}` },
    });
    return batch;
  }
}
