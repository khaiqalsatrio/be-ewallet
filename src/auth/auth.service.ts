import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async register(data: any) {
    // TODO: Implement bcrypt hash, create wallet
    return { message: 'Register not implemented yet' };
  }

  async login(data: any) {
    // TODO: Implement login
    return { message: 'Login not implemented yet' };
  }
}
