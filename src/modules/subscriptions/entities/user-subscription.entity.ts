import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Plan } from './plan.entity';

@Entity('user_subscriptions')
export class UserSubscription {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  userId!: string;

  @ManyToOne(() => Plan, { eager: true })
  plan!: Plan;

  @Column({ default: 'active' })
  status!: 'active' | 'expired' | 'pending';

  @Column({ type: 'integer', default: 0 })
  tokensUsed!: number;

  @Column({ type: 'integer', default: 0 })
  imagesUsed!: number;

  @Column({ type: 'integer', default: 0 })
  bonusTokens!: number;

  @Column({ type: 'datetime', nullable: true })
  periodStart?: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
