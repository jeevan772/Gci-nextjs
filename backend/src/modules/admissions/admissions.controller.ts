import { Body, Controller, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { Public } from '../../common/public.decorator';
import { Roles } from '../../common/roles.decorator';
import { AdmissionsService } from './admissions.service';
import { CreateAdmissionDto, ListAdmissionsQueryDto, UpdateAdmissionStatusDto } from './admissions.dto';

@Controller({ path: 'admissions', version: '1' })
export class AdmissionsController {
  constructor(private readonly admissionsService: AdmissionsService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'RECEPTIONIST')
  findAll(@Query() query: ListAdmissionsQueryDto) {
    return this.admissionsService.findAll(query);
  }

  @Public()
  @Post()
  create(@Body() dto: CreateAdmissionDto) {
    return this.admissionsService.create(dto);
  }

  @Patch(':id/status')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'RECEPTIONIST')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateAdmissionStatusDto, @Req() req: Request & { user: { sub: string } }) {
    return this.admissionsService.updateStatus(id, dto, req.user.sub);
  }
}
