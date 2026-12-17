import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { QuotationItem } from './quotation-item.entity';

export type QuotationStatus = 'pending' | 'accepted' | 'rejected' | 'expired' | 'draft';

@Entity('quotations')
export class Quotation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ nullable: true })
  orgId?: string;

  @Column()
  quotationNumber!: string;

  @Column()
  customerId!: string;

  @Column()
  customerName!: string;

  @Column()
  issueDate!: string;

  @Column()
  expiryDate!: string;

  @Column({ default: 'pending' })
  status!: QuotationStatus;

  @Column({ type: 'integer', default: 10 })
  taxPercent!: number;

  @Column({ type: 'integer', default: 0 })
  shippingCost!: number;

  @Column({ type: 'integer', default: 0 })
  totalAmount!: number;

  @Column({ nullable: true })
  description?: string;

  @Column({ nullable: true })
  terms?: string;

  @OneToMany(() => QuotationItem, (item) => item.quotation, { cascade: true, eager: true })
  items!: QuotationItem[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
