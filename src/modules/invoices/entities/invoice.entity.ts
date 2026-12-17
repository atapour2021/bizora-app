import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { PaymentStatus } from '../../orders/entities/order.entity';
import { InvoiceItem } from './invoice-item.entity';
import { Payment } from './payment.entity';

export type InvoiceStatus = 'issued' | 'paid' | 'overdue' | 'cancelled';

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ nullable: true })
  orgId?: string;

  @Column()
  invoiceNumber!: string;

  @Index()
  @Column({ nullable: true })
  orderId?: string;

  @Column()
  customerName!: string;

  @Column()
  issueDate!: string;

  @Column()
  dueDate!: string;

  @Column({ type: 'integer', default: 0 })
  amount!: number;

  @Column({ type: 'integer', default: 0 })
  paidAmount!: number;

  @Column({ default: 'issued' })
  status!: InvoiceStatus;

  @Column({ default: 'unpaid' })
  paymentStatus!: PaymentStatus;

  @OneToMany(() => InvoiceItem, (item) => item.invoice, { cascade: true, eager: true })
  items!: InvoiceItem[];

  @OneToMany(() => Payment, (p) => p.invoice, { cascade: true, eager: true })
  payments!: Payment[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
