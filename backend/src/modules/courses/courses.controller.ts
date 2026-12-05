import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../../common/roles.decorator';
import { CoursesService } from './courses.service';
import { CreateBatchDto, CreateCourseDto, ListCoursesQueryDto } from './courses.dto';

@Controller({ path: 'courses', version: '1' })
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'RECEPTIONIST', 'ACCOUNTANT', 'TEACHER', 'STUDENT')
  findAll(@Query() query: ListCoursesQueryDto, @Req() req: Request & { user: { sub: string; role: string } }) {
    return this.coursesService.findAll(query, req.user);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN')
  create(@Body() dto: CreateCourseDto, @Req() req: Request & { user: { sub: string } }) {
    return this.coursesService.create(dto, req.user.sub);
  }

  @Post(':id/batches')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'TEACHER')
  createBatch(@Param('id') id: string, @Body() dto: CreateBatchDto, @Req() req: Request & { user: { sub: string } }) {
    return this.coursesService.createBatch(id, dto, req.user.sub);
  }
}
