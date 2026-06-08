import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RegisterDto, LoginDto } from './dto/auth.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Mendaftarkan pengguna baru beserta pembuatan dompet (wallet)' })
  @ApiResponse({ status: 201, description: 'User berhasil didaftarkan.' })
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login untuk mendapatkan akses token' })
  @ApiResponse({ status: 200, description: 'Berhasil login.' })
  login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }
}
