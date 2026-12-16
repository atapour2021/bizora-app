import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Product } from '../../products/entities/product.entity';
import { Warehouse } from '../../warehouses/entities/warehouse.entity';

@Entity('stocks')
@Unique(['product', 'warehouse'])
export class Stock {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Product, { onDelete: 'CASCADE', eager: true })
  product!: Product;

  @ManyToOne(() => Warehouse, { onDelete: 'CASCADE', eager: true })
  warehouse!: Warehouse;

  @Column({ type: 'integer', default: 0 })
  quantity!: number;
}
