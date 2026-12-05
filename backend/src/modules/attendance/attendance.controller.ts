import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../../common/roles.decorator';
import { AttendanceService } from './attendance.service';
import { ListAttendanceQueryDto, MarkAttendanceDto } from './attendance.dto';

@Controller({ path: 'attendance', version: '1' })
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'TEACHER', 'STUDENT')
  findAll(@Query() query: ListAttendanceQueryDto, @Req() req: Request & { user: { sub: string; role: string } }) {
    return this.attendanceService.findAll(query, req.user);
  }

  @Post('mark')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'TEACHER')
  mark(@Body() dto: MarkAttendanceDto, @Req() req: Request & { user: { sub: string } }) {
    return this.attendanceService.mark(dto, req.user.sub);
  }
}
