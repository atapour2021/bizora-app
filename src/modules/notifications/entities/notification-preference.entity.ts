import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('notification_preferences')
export class NotificationPreference {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ nullable: true })
  orgId?: string;

  @Column({ default: true })
  newOrderAlert!: boolean;

  @Column({ default: true })
  lowStockAlert!: boolean;

  @Column({ default: true })
  overdueInvoiceAlert!: boolean;
}
