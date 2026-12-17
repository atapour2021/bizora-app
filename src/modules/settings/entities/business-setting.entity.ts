import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('business_settings')
export class BusinessSetting {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ nullable: true })
  orgId?: string;

  @Column({ default: 'toman' })
  currency!: string;

  @Column({ default: 'jalali' })
  calendar!: string;

  @Column({ type: 'integer', default: 10 })
  defaultTaxPercent!: number;

  @Column({ type: 'integer', default: 0 })
  defaultDiscountPercent!: number;

  @Column({ default: false })
  allowNegativeStock!: boolean;

  @Column({ default: 'INV' })
  invoicePrefix!: string;

  @Column({ default: 'pro' })
  aiTone!: string;

  @Column({ type: 'integer', default: 50000000 })
  vipThresholdToman!: number;

  @Column({ type: 'integer', default: 45 })
  inactiveCustomerDays!: number;
}
