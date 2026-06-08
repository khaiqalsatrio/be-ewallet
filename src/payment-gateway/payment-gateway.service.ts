import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentGatewayLog } from './entities/payment-gateway-log.entity';
import { Ledger } from '../transfer/entities/ledger.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class PaymentGatewayService {
  constructor(
    @InjectRepository(PaymentGatewayLog)
    private readonly pgLogRepository: Repository<PaymentGatewayLog>,
    @InjectRepository(Ledger)
    private readonly ledgerRepository: Repository<Ledger>,
  ) {}

  async handleWebhook(data: any) {
    const log = new PaymentGatewayLog();
    log.referenceId = data.referenceId || uuidv4();
    log.type = 'TOPUP';
    log.rawPayload = data;
    log.status = data.status === 'SUCCESS' ? 'SUCCESS' : 'FAILED';
    await this.pgLogRepository.save(log);

    if (data.status === 'SUCCESS' && data.walletId && data.amount) {
      const credit = new Ledger();
      credit.walletId = data.walletId;
      credit.amount = data.amount;
      credit.type = 'CREDIT';
      credit.referenceId = log.referenceId;
      credit.description = 'Top Up dari Payment Gateway';
      await this.ledgerRepository.save(credit);
    }

    return { message: 'Webhook processed' };
  }

  async cashout(data: any) {
    if (!data.walletId || !data.amount) throw new BadRequestException('Data tidak lengkap.');
    
    // Simplifikasi: Langsung potong saldo
    const debit = new Ledger();
    debit.walletId = data.walletId;
    debit.amount = data.amount;
    debit.type = 'DEBIT';
    debit.referenceId = uuidv4();
    debit.description = 'Tarik Tunai (Cash Out)';
    await this.ledgerRepository.save(debit);

    const log = new PaymentGatewayLog();
    log.referenceId = debit.referenceId;
    log.type = 'CASHOUT';
    log.rawPayload = data;
    log.status = 'SUCCESS';
    await this.pgLogRepository.save(log);

    return { message: 'Cashout initiated', referenceId: log.referenceId };
  }
}
