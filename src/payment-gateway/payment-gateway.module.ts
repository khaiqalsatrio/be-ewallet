import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentGatewayService } from './payment-gateway.service';
import { PaymentGatewayController } from './payment-gateway.controller';
import { PaymentGatewayLog } from './entities/payment-gateway-log.entity';
import { Ledger } from '../transfer/entities/ledger.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentGatewayLog, Ledger])],
  controllers: [PaymentGatewayController],
  providers: [PaymentGatewayService],
  exports: [PaymentGatewayService],
})
export class PaymentGatewayModule {}
