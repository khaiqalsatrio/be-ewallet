import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  emailOrPhone: string;

  @Column()
  passwordHash: string;

  @Column({ nullable: true })
  pinHash: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  wrongPinAttempts: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
