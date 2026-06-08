import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Ledger } from './entities/ledger.entity';
import { Wallet } from '../wallet/entities/wallet.entity';
import { User } from '../auth/entities/user.entity';
import { TransferDto } from './dto/transfer.dto';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TransferService {
  constructor(
    @InjectRepository(Ledger)
    private readonly ledgerRepository: Repository<Ledger>,
    private dataSource: DataSource,
  ) {}

  async transfer(data: TransferDto) {
    if (data.walletId === data.receiverWalletId) {
      throw new BadRequestException('Tidak bisa transfer ke dompet sendiri.');
    }
    if (data.amount <= 0) {
      throw new BadRequestException('Jumlah transfer harus lebih dari 0.');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Pessimistic Write Lock pada Wallet Pengirim
      const senderWallet = await queryRunner.manager.findOne(Wallet, {
        where: { id: data.walletId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!senderWallet) throw new BadRequestException('Dompet pengirim tidak ditemukan.');
      if (senderWallet.status === 'FROZEN') throw new BadRequestException('Dompet pengirim dibekukan.');

      // 2. Pessimistic Write Lock pada Wallet Penerima
      const receiverWallet = await queryRunner.manager.findOne(Wallet, {
        where: { id: data.receiverWalletId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!receiverWallet) throw new BadRequestException('Dompet penerima tidak ditemukan.');
      if (receiverWallet.status === 'FROZEN') throw new BadRequestException('Dompet penerima dibekukan.');

      // 3. Verifikasi PIN Pengirim
      const senderUser = await queryRunner.manager.findOne(User, { where: { id: senderWallet.userId } });
      if (!senderUser) {
        throw new BadRequestException('Pengguna tidak ditemukan.');
      }
      const isPinValid = await bcrypt.compare(data.pin, senderUser.pinHash);
      if (!isPinValid) {
        throw new BadRequestException('PIN salah.');
      }

      // 4. Hitung Saldo Pengirim
      const { sum } = await queryRunner.manager
        .createQueryBuilder(Ledger, 'ledger')
        .select('SUM(CASE WHEN ledger.type = \'CREDIT\' THEN ledger.amount ELSE -ledger.amount END)', 'sum')
        .where('ledger.walletId = :walletId', { walletId: data.walletId })
        .getRawOne();

      const balance = parseFloat(sum) || 0;
      if (balance < data.amount) {
        throw new BadRequestException('Saldo tidak mencukupi.');
      }

      // 5. Catat Ledger (DEBIT dan CREDIT)
      const referenceId = uuidv4();

      const debitLedger = new Ledger();
      debitLedger.walletId = data.walletId;
      debitLedger.amount = data.amount;
      debitLedger.type = 'DEBIT';
      debitLedger.referenceId = referenceId;
      debitLedger.description = `Transfer keluar ke ${data.receiverWalletId}`;

      const creditLedger = new Ledger();
      creditLedger.walletId = data.receiverWalletId;
      creditLedger.amount = data.amount;
      creditLedger.type = 'CREDIT';
      creditLedger.referenceId = referenceId;
      creditLedger.description = `Transfer masuk dari ${data.walletId}`;

      await queryRunner.manager.save(Ledger, debitLedger);
      await queryRunner.manager.save(Ledger, creditLedger);

      await queryRunner.commitTransaction();

      return {
        message: 'Transfer berhasil',
        referenceId,
        amount: data.amount,
      };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      if (err instanceof BadRequestException) throw err;
      throw new InternalServerErrorException('Gagal melakukan transfer: ' + err.message);
    } finally {
      await queryRunner.release();
    }
  }
}
