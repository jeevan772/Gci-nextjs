import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ListAttendanceQueryDto, MarkAttendanceDto } from './attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListAttendanceQueryDto, user: { sub: string; role: string }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;
    let studentIdFilter = query.studentId;

    if (user.role === 'STUDENT') {
      const student = await this.prisma.student.findUnique({ where: { userId: user.sub } });
      if (!student) return { page: 1, limit, total: 0, attendancePct: 0, items: [] };
      studentIdFilter = student.id;
    }

    const where = {
      ...(studentIdFilter ? { studentId: studentIdFilter } : {}),
      ...(query.date ? { date: query.date } : {}),
    };

    const [items, total, presentCount] = await this.prisma.$transaction([
      this.prisma.attendance.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { date: 'desc' },
        include: { student: { select: { studentCode: true, fullName: true } } },
      }),
      this.prisma.attendance.count({ where }),
      this.prisma.attendance.count({ where: { ...where, status: 'PRESENT' } }),
    ]);

    const attendancePct = total > 0 ? Math.round((presentCount / total) * 100) : 0;
    return { page, limit, total, attendancePct, items };
  }

  async mark(dto: MarkAttendanceDto, actorId: string) {
    return this.prisma.attendance.upsert({
      where: { studentId_date: { studentId: dto.studentId, date: dto.date } },
      update: { status: dto.status, markedBy: actorId },
      create: { studentId: dto.studentId, date: dto.date, status: dto.status, markedBy: actorId },
    });
  }
}
