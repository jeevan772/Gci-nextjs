import { Body, Controller, Get, Param, Patch, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../../common/roles.decorator';
import { UsersService } from './users.service';
import { ListUsersQueryDto, UpdateUserRoleDto, UpdateUserStatusDto } from './users.dto';

@Controller({ path: 'users', version: '1' })
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN')
  findAll(@Query() query: ListUsersQueryDto) {
    return this.usersService.findAll(query);
  }

  @Patch(':id/status')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateUserStatusDto, @Req() req: Request & { user: { sub: string } }) {
    return this.usersService.updateStatus(id, dto, req.user.sub);
  }

  @Patch(':id/role')
  @Roles('SUPER_ADMIN')
  updateRole(@Param('id') id: string, @Body() dto: UpdateUserRoleDto, @Req() req: Request & { user: { sub: string } }) {
    return this.usersService.updateRole(id, dto, req.user.sub);
  }
}
