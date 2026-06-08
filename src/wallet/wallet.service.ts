import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wallet } from './entities/wallet.entity';
import { Ledger } from '../transfer/entities/ledger.entity';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private readonly walletRepository: Repository<Wallet>,
    @InjectRepository(Ledger)
    private readonly ledgerRepository: Repository<Ledger>,
  ) {}

  async getBalance(userId: string) {
    const wallet = await this.walletRepository.findOne({ where: { userId } });
    if (!wallet) throw new NotFoundException('Wallet tidak ditemukan untuk user ini.');

    const { sum } = await this.ledgerRepository
      .createQueryBuilder('ledger')
      .select('SUM(CASE WHEN ledger.type = \'CREDIT\' THEN ledger.amount ELSE -ledger.amount END)', 'sum')
      .where('ledger.walletId = :walletId', { walletId: wallet.id })
      .getRawOne();

    return {
      walletId: wallet.id,
      status: wallet.status,
      balance: parseFloat(sum) || 0,
    };
  }

  async freezeWallet(walletId: string) {
    const wallet = await this.walletRepository.findOne({ where: { id: walletId } });
    if (!wallet) throw new NotFoundException('Wallet tidak ditemukan.');

    wallet.status = 'FROZEN';
    await this.walletRepository.save(wallet);

    return { message: 'Wallet berhasil dibekukan.', walletId: wallet.id };
  }
}
