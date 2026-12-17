import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrderItem } from './order-item.entity';
import { OrderTimeline } from './order-timeline.entity';

export type OrderStatus =
  | 'pending_confirmation'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'paid' | 'partially_paid' | 'unpaid' | 'refunded';

export type SalesChannel = 'website' | 'instagram' | 'ai_assistant' | 'in_person' | 'phone';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ nullable: true })
  orgId?: string;

  @Column()
  orderNumber!: string;

  @Index()
  @Column()
  customerId!: string;

  @Column()
  customerName!: string;

  @Column()
  date!: string;

  @Column({ default: 'website' })
  channel!: SalesChannel;

  @Column({ default: 'pending_confirmation' })
  orderStatus!: OrderStatus;

  @Column({ default: 'unpaid' })
  paymentStatus!: PaymentStatus;

  @Column({ type: 'integer', default: 0 })
  discount!: number;

  @Column({ type: 'integer', default: 0 })
  tax!: number;

  @Column({ type: 'integer', default: 0 })
  shipping!: number;

  @Column({ type: 'integer', default: 0 })
  totalAmount!: number;

  @Column({ nullable: true })
  notes?: string;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true, eager: true })
  items!: OrderItem[];

  @OneToMany(() => OrderTimeline, (tl) => tl.order, { cascade: true, eager: true })
  timeline!: OrderTimeline[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
