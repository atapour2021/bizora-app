import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('warehouses')
export class Warehouse {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ nullable: true })
  orgId?: string;

  @Column()
  name!: string;

  @Column()
  location!: string;

  @Column()
  manager!: string;

  @Column({ type: 'integer', default: 0 })
  capacityPercent!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
