import { Controller, Post, Body } from '@nestjs/common';
import { TransferService } from './transfer.service';

@Controller('transfer')
export class TransferController {
  constructor(private readonly transferService: TransferService) {}

  @Post()
  transfer(@Body() body: any) {
    return this.transferService.transfer(body);
  }
}
