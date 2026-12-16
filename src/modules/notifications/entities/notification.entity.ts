import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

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
