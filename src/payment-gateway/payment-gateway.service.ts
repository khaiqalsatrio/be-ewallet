import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentGatewayLog } from './entities/payment-gateway-log.entity';

@Injectable()
export class PaymentGatewayService {
  constructor(
    @InjectRepository(PaymentGatewayLog)
    private readonly pgLogRepository: Repository<PaymentGatewayLog>,
  ) {}

  async handleWebhook(data: any) {
    // TODO: Verify signature and process top-up
    return { message: 'Webhook received' };
  }

  async cashout(data: any) {
    // TODO: Process cash-out
    return { message: 'Cashout initiated' };
  }
}
