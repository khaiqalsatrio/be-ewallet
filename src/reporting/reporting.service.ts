import { Injectable } from '@nestjs/common';

@Injectable()
export class ReportingService {
  async getHistory(walletId: string, filters: any) {
    // TODO: Query Ledger with read replica
    return { history: [] };
  }

  async generateStatement(walletId: string) {
    // TODO: Generate PDF using pdfkit/puppeteer
    return { message: 'PDF generation initiated' };
  }
}
