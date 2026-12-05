import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateStudentDto, EnrollStudentDto, ListStudentsQueryDto } from './students.dto';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListStudentsQueryDto, user: { sub: string; role: string }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    if (user.role === 'STUDENT') {
      const student = await this.prisma.student.findUnique({
        where: { userId: user.sub },
        include: { enrollments: { include: { course: true, batch: true } }, certificates: true },
      });
      return { page: 1, limit: 1, total: student ? 1 : 0, items: student ? [student] : [] };
    }

    const where = query.search
      ? {
          OR: [
            { fullName: { contains: query.search, mode: 'insensitive' as const } },
            { studentCode: { contains: query.search, mode: 'insensitive' as const } },
            { phone: { contains: query.search } },
          ],
        }
      : {};

    const [items, total] = await this.prisma.$transaction([
      this.prisma.student.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { email: true, isActive: true } },
          enrollments: { include: { course: { select: { id: true, code: true, title: true } } } },
        },
      }),
      this.prisma.student.count({ where }),
    ]);

    return { page, limit, total, items };
  }

  async create(dto: CreateStudentDto, actorId: string) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('A user with this email already exists');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const count = await this.prisma.student.count();
    const studentCode = `STU${String(count + 1).padStart(3, '0')}`;

    const student = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { email, passwordHash, fullName: dto.fullName, role: 'STUDENT' },
      });
      const created = await tx.student.create({
        data: { studentCode, userId: user.id, fullName: dto.fullName, phone: dto.phone },
      });
      if (dto.courseId) {
        await tx.enrollment.create({
          data: { studentId: created.id, courseId: dto.courseId, batchId: dto.batchId },
        });
      }
      await tx.auditLog.create({
        data: { userId: actorId, action: 'STUDENT_CREATED', detail: `${studentCode} (${email})` },
      });
      return created;
    });

    return student;
  }

  async enroll(studentId: string, dto: EnrollStudentDto, actorId: string) {
    const student = await this.prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundException('Student not found');
    const enrollment = await this.prisma.enrollment.upsert({
      where: { studentId_courseId: { studentId, courseId: dto.courseId } },
      update: { batchId: dto.batchId },
      create: { studentId, courseId: dto.courseId, batchId: dto.batchId },
      include: { course: true, batch: true },
    });
    await this.prisma.auditLog.create({
      data: { userId: actorId, action: 'STUDENT_ENROLLED', detail: `student=${studentId} course=${dto.courseId}` },
    });
    return enrollment;
  }
}
