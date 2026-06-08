import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ledger } from '../transfer/entities/ledger.entity';

@Injectable()
export class ReportingService {
  constructor(
    @InjectRepository(Ledger)
    private readonly ledgerRepository: Repository<Ledger>,
  ) {}

  async getHistory(walletId: string, filters: any) {
    const history = await this.ledgerRepository.find({
      where: { walletId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
    return { history };
  }

  async generateStatement(walletId: string) {
    // PDF generation using pdfkit/puppeteer is simulated here
    return { message: `E-Statement untuk wallet ${walletId} sedang di-generate (simulasi)` };
  }
}
