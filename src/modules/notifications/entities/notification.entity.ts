import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ nullable: true })
  orgId?: string;

  @Column()
  title!: string;

  @Column()
  description!: string;

  @Column()
  time!: string;

  @Column({ default: false })
  read!: boolean;

  @Column({ default: 'notifications' })
  icon!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
