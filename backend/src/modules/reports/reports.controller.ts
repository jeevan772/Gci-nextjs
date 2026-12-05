import { Controller, Get } from '@nestjs/common';
import { Roles } from '../../common/roles.decorator';
import { ReportsService } from './reports.service';

@Controller({ path: 'reports', version: '1' })
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('overview')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT')
  getOverview() {
    return this.reportsService.getOverview();
  }

  @Get('security')
  @Roles('SUPER_ADMIN', 'INSTITUTE_ADMIN')
  getSecurityLogs() {
    return this.reportsService.getSecurityLogs();
  }
}
