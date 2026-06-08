import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { FreezeWalletDto } from './dto/wallet.dto';

@ApiTags('Wallet')
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get(':userId/balance')
  @ApiOperation({ summary: 'Cek saldo terkini dari pengguna' })
  @ApiParam({ name: 'userId', example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID pengguna' })
  getBalance(@Param('userId') userId: string) {
    return this.walletService.getBalance(userId);
  }

  @Post('freeze')
  @ApiOperation({ summary: 'Membekukan dompet jika terindikasi fraud' })
  freezeWallet(@Body() body: FreezeWalletDto) {
    return this.walletService.freezeWallet(body.walletId);
  }
}
