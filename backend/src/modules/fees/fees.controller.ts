import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../../common/roles.decorator';
import { FeesService } from './fees.service';
import { RecordFeePaymentDto, VerifyGatewayPaymentDto } from './fees.dto';

@Controller({ path: 'fees', version: '1' })
export class FeesController {
  constructor(private readonly feesService: FeesService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT', 'STUDENT')
  findAll(@Req() req: Request & { user: { sub: string; role: string } }) {
    return this.feesService.findAll(req.user);
  }

  @Post('record')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT')
  record(@Body() dto: RecordFeePaymentDto, @Req() req: Request & { user: { sub: string } }) {
    return this.feesService.recordPayment(dto, req.user.sub);
  }

  @Post('verify-gateway')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT', 'STUDENT')
  verifyGateway(@Body() dto: VerifyGatewayPaymentDto, @Req() req: Request & { user: { sub: string } }) {
    return this.feesService.verifyGatewayPayment(dto, req.user.sub);
  }
}
