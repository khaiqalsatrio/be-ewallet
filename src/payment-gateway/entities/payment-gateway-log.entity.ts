import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('payment_gateway_logs')
export class PaymentGatewayLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  referenceId: string;

  @Column()
  type: string; // TOPUP, CASHOUT

  @Column({ type: 'jsonb', nullable: true })
  rawPayload: any;

  @Column()
  status: string; // SUCCESS, FAILED, PENDING

  @CreateDateColumn()
  createdAt: Date;
}
