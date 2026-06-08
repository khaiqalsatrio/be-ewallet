import { Controller, Post, Body } from '@nestjs/common';
import { TransferService } from './transfer.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TransferDto } from './dto/transfer.dto';

@ApiTags('Transfer')
@Controller('transfer')
export class TransferController {
  constructor(private readonly transferService: TransferService) {}

  @Post()
  @ApiOperation({ summary: 'Melakukan transfer dana antar pengguna' })
  transfer(@Body() body: TransferDto) {
    return this.transferService.transfer(body);
  }
}
