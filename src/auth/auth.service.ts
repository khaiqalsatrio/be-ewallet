import { Injectable, BadRequestException, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { User } from './entities/user.entity';
import { Wallet } from '../wallet/entities/wallet.entity';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly dataSource: DataSource,
    private readonly jwtService: JwtService,
  ) {}

  async register(data: RegisterDto) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const existingUser = await queryRunner.manager.findOne(User, {
        where: { emailOrPhone: data.emailOrPhone },
      });

      if (existingUser) {
        throw new BadRequestException('Email atau Nomor Handphone sudah terdaftar.');
      }

      const passwordHash = await bcrypt.hash(data.password, 10);
      const pinHash = await bcrypt.hash(data.pin, 10);

      const user = new User();
      user.emailOrPhone = data.emailOrPhone;
      user.passwordHash = passwordHash;
      user.pinHash = pinHash;
      
      const savedUser = await queryRunner.manager.save(User, user);

      const wallet = new Wallet();
      wallet.userId = savedUser.id;
      
      await queryRunner.manager.save(Wallet, wallet);

      await queryRunner.commitTransaction();

      return {
        message: 'Registrasi berhasil',
        user: {
          id: savedUser.id,
          emailOrPhone: savedUser.emailOrPhone,
          isActive: savedUser.isActive,
        },
      };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      if (err instanceof BadRequestException) {
        throw err;
      }
      throw new InternalServerErrorException('Gagal melakukan registrasi: ' + err.message);
    } finally {
      await queryRunner.release();
    }
  }

  async login(data: LoginDto) {
    const user = await this.userRepository.findOne({
      where: { emailOrPhone: data.emailOrPhone },
    });

    if (!user) {
      throw new UnauthorizedException('Email/Phone atau Password salah.');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Akun Anda diblokir atau tidak aktif.');
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email/Phone atau Password salah.');
    }

    const payload = { sub: user.id, emailOrPhone: user.emailOrPhone };
    const accessToken = this.jwtService.sign(payload);

    return {
      message: 'Login berhasil',
      accessToken,
    };
  }
}
