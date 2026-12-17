import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('wallet_transactions')
export class WalletTransaction {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @Column()
  type!: 'charge' | 'plan_purchase' | 'token_recharge' | 'admin_adjust';

  @Column({ type: 'integer' })
  amountToman!: number;

  @Column()
  description!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
