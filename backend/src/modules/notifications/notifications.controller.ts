import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../../common/roles.decorator';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto, ListNotificationsQueryDto } from './notifications.dto';

@Controller({ path: 'notifications', version: '1' })
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'RECEPTIONIST', 'ACCOUNTANT', 'TEACHER', 'STUDENT')
  findAll(@Query() query: ListNotificationsQueryDto, @Req() req: Request & { user: { role: string } }) {
    return this.notificationsService.findAll(query, req.user);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'TEACHER')
  create(@Body() dto: CreateNotificationDto, @Req() req: Request & { user: { sub: string } }) {
    return this.notificationsService.create(dto, req.user.sub);
  }
}
