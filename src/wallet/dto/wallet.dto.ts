import { ApiProperty } from '@nestjs/swagger';

export class FreezeWalletDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID dari dompet yang ingin dibekukan'
  })
  walletId: string;
}
