import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../../common/roles.decorator';
import { StudentsService } from './students.service';
import { CreateStudentDto, EnrollStudentDto, ListStudentsQueryDto } from './students.dto';

@Controller({ path: 'students', version: '1' })
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'RECEPTIONIST', 'ACCOUNTANT', 'TEACHER', 'STUDENT')
  findAll(@Query() query: ListStudentsQueryDto, @Req() req: Request & { user: { sub: string; role: string } }) {
    return this.studentsService.findAll(query, req.user);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'RECEPTIONIST')
  create(@Body() dto: CreateStudentDto, @Req() req: Request & { user: { sub: string } }) {
    return this.studentsService.create(dto, req.user.sub);
  }

  @Post(':id/enroll')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'RECEPTIONIST')
  enroll(@Param('id') id: string, @Body() dto: EnrollStudentDto, @Req() req: Request & { user: { sub: string } }) {
    return this.studentsService.enroll(id, dto, req.user.sub);
  }
}
