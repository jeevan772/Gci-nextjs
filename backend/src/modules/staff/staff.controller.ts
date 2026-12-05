import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../../common/roles.decorator';
import { StaffService } from './staff.service';
import { CreateStaffDto, ListStaffQueryDto } from './staff.dto';

@Controller({ path: 'staff', version: '1' })
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'RECEPTIONIST')
  findAll(@Query() query: ListStaffQueryDto) {
    return this.staffService.findAll(query);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN')
  create(@Body() dto: CreateStaffDto, @Req() req: Request & { user: { sub: string } }) {
    return this.staffService.create(dto, req.user.sub);
  }
}
