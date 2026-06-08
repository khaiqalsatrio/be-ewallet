import { Controller, Post, Body } from '@nestjs/common';
import { PaymentGatewayService } from './payment-gateway.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Payment Gateway')
@Controller('payment-gateway')
export class PaymentGatewayController {
  constructor(private readonly pgService: PaymentGatewayService) {}

  @Post('webhook')
  webhook(@Body() body: any) {
    return this.pgService.handleWebhook(body);
  }

  @Post('cashout')
  cashout(@Body() body: any) {
    return this.pgService.cashout(body);
  }
}
