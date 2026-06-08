import { ApiProperty } from '@nestjs/swagger';

export class TransferDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID Wallet Pengirim'
  })
  walletId: string;

  @ApiProperty({
    example: '987e6543-e21b-12d3-a456-426614174000',
    description: 'ID Wallet Penerima'
  })
  receiverWalletId: string;

  @ApiProperty({
    example: 50000,
    description: 'Jumlah uang yang akan ditransfer'
  })
  amount: number;

  @ApiProperty({
    example: '123456',
    description: 'PIN 6 Angka pengguna untuk keamanan'
  })
  pin: string;
}
