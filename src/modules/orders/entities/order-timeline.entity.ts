import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from './order.entity';

@Entity('order_timeline')
export class OrderTimeline {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  status!: string;

  @Column()
  date!: string;

  @Column()
  note!: string;

  @ManyToOne(() => Order, (order) => order.timeline, { onDelete: 'CASCADE' })
  order!: Order;
}
