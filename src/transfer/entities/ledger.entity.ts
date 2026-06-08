import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

@Entity('ledgers')
export class Ledger {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  walletId: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @Column()
  type: string; // DEBIT, CREDIT

  @Index()
  @Column({ nullable: true })
  referenceId: string; // for idempotency/grouping transfer pairs

  @Column()
  description: string;

  @CreateDateColumn()
  createdAt: Date;
}
