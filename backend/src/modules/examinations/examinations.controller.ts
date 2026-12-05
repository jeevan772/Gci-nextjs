import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../../common/roles.decorator';
import { ExaminationsService } from './examinations.service';
import { ListExaminationsQueryDto, RecordExamResultDto } from './examinations.dto';

@Controller({ path: 'examinations', version: '1' })
export class ExaminationsController {
  constructor(private readonly examinationsService: ExaminationsService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'TEACHER', 'STUDENT')
  findAll(@Query() query: ListExaminationsQueryDto, @Req() req: Request & { user: { sub: string; role: string } }) {
    return this.examinationsService.findAll(query, req.user);
  }

  @Post('results')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'TEACHER')
  record(@Body() dto: RecordExamResultDto, @Req() req: Request & { user: { sub: string } }) {
    return this.examinationsService.record(dto, req.user.sub);
  }
}
