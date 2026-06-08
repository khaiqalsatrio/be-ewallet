import { Controller, Get, Param, Query } from '@nestjs/common';
import { ReportingService } from './reporting.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Reporting')
@Controller('reporting')
export class ReportingController {
  constructor(private readonly reportingService: ReportingService) {}

  @Get(':walletId/history')
  getHistory(@Param('walletId') walletId: string, @Query() query: any) {
    return this.reportingService.getHistory(walletId, query);
  }

  @Get(':walletId/e-statement')
  downloadStatement(@Param('walletId') walletId: string) {
    return this.reportingService.generateStatement(walletId);
  }
}
