import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('warehouses')
export class Warehouse {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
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
