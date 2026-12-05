import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ListExaminationsQueryDto, RecordExamResultDto } from './examinations.dto';

@Injectable()
export class ExaminationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListExaminationsQueryDto, user: { sub: string; role: string }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    let studentIdFilter = query.studentId;

    if (user.role === 'STUDENT') {
      const student = await this.prisma.student.findUnique({ where: { userId: user.sub } });
      if (!student) return { page: 1, limit, total: 0, items: [] };
      studentIdFilter = student.id;
    }

    const where = studentIdFilter ? { studentId: studentIdFilter } : {};
    const [items, total] = await this.prisma.$transaction([
      this.prisma.examResult.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { examDate: 'desc' },
        include: { student: { select: { studentCode: true, fullName: true } } },
      }),
      this.prisma.examResult.count({ where }),
    ]);
    return { page, limit, total, items };
  }

  async record(dto: RecordExamResultDto, actorId: string) {
    const result = await this.prisma.examResult.create({ data: dto });
    await this.prisma.auditLog.create({
      data: { userId: actorId, action: 'EXAM_RESULT_RECORDED', detail: `student=${dto.studentId} exam=${dto.examName} score=${dto.scorePct}%` },
    });
    return result;
  }
}
