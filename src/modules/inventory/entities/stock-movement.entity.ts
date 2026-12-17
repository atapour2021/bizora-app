import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('stock_movements')
export class StockMovement {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ nullable: true })
  orgId?: string;

  @Column()
  productId!: string;

  @Column()
  productName!: string;

  @Column()
  type!: 'in' | 'out' | 'transfer' | 'adjustment';

  @Column({ type: 'integer' })
  quantity!: number;

  @Column()
  sourceWarehouse!: string;

  @Column()
  destinationWarehouse!: string;

  @Column()
  date!: string;

  @Column()
  user!: string;

  @Column({ default: '' })
  description!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
