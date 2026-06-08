import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Email atau Nomor Handphone pengguna'
  })
  emailOrPhone: string;

  @ApiProperty({
    example: 'Password123!',
    description: 'Password untuk login harian'
  })
  password: string;

  @ApiProperty({
    example: '123456',
    description: 'PIN 6 Angka untuk transaksi'
  })
  pin: string;
}

export class LoginDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Email atau Nomor Handphone pengguna'
  })
  emailOrPhone: string;

  @ApiProperty({
    example: 'Password123!',
    description: 'Password pengguna'
  })
  password: string;
}
