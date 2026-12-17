import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export interface PlanFeatures {
  ocr: boolean;
  contentStudio: boolean;
  analytics: boolean;
  accounting: boolean;
}

@Entity('plans')
export class Plan {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  code!: 'starter' | 'pro' | 'enterprise';

  @Column()
  name!: string;

  @Column({ type: 'integer', default: 0 })
  priceToman!: number;

  @Column({ type: 'integer', default: 10000 })
  monthlyTokenLimit!: number;

  @Column({ type: 'integer', default: 5 })
  monthlyImageLimit!: number;

  @Column({ type: 'integer', default: 50 })
  maxProducts!: number;

  @Column({ type: 'integer', default: 1 })
  maxWarehouses!: number;

  @Column({ type: 'simple-json' })
  features!: PlanFeatures;
}
