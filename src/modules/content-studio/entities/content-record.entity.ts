import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('content_records')
export class ContentRecord {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ nullable: true })
  orgId?: string;

  @Column()
  type!: string;

  @Column()
  topic!: string;

  @Column()
  tone!: string;

  @Column()
  title!: string;

  @Column({ type: 'text' })
  body!: string;

  @Column()
  hashtags!: string;

  @Column()
  cta!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
