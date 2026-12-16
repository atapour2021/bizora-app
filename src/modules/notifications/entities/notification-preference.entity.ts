import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('notification_preferences')
export class NotificationPreference {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ default: true })
  newOrderAlert!: boolean;

  @Column({ default: true })
  lowStockAlert!: boolean;

  @Column({ default: true })
  overdueInvoiceAlert!: boolean;
}
