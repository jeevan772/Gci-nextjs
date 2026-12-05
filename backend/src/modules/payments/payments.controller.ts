import { Controller, Get, Param, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../../common/roles.decorator';
import { PaymentsService } from './payments.service';
import { ListPaymentsQueryDto } from './payments.dto';

@Controller({ path: 'payments', version: '1' })
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT', 'STUDENT')
  findAll(@Query() query: ListPaymentsQueryDto, @Req() req: Request & { user: { sub: string; role: string } }) {
    return this.paymentsService.findAll(query, req.user);
  }

  @Get('receipt/:receiptNo')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT', 'STUDENT')
  getReceipt(@Param('receiptNo') receiptNo: string, @Req() req: Request & { user: { sub: string; role: string } }) {
    return this.paymentsService.getReceipt(receiptNo, req.user);
  }
}
