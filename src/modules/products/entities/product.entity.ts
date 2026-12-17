import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ProductCategory } from './product-category.entity';
import { ProductVariant } from './product-variant.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ nullable: true })
  orgId?: string;

  @Column()
  name!: string;

  @Column()
  sku!: string;

  @Column({ default: 'عمومی' })
  category!: string;

  @ManyToOne(() => ProductCategory, (c) => c.products, { nullable: true, onDelete: 'SET NULL' })
  categoryEntity?: ProductCategory;

  @Column({ default: '' })
  description!: string;

  @Column({ type: 'integer', default: 0 })
  purchasePrice!: number;

  @Column({ type: 'integer', default: 0 })
  sellingPrice!: number;

  @Column({ type: 'integer', default: 5 })
  minStock!: number;

  @Column({ type: 'integer', default: 0 })
  stockCentral!: number;

  @Column({ type: 'integer', default: 0 })
  stockStore!: number;

  @Column({ type: 'integer', default: 0 })
  stockOther!: number;

  @Column({ default: true })
  active!: boolean;

  @Column({ default: 'assets/icon/favicon.png' })
  imageUrl!: string;

  @Column({ type: 'integer', default: 0 })
  salesCount!: number;

  @OneToMany(() => ProductVariant, (v) => v.product, { cascade: true })
  variants!: ProductVariant[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
