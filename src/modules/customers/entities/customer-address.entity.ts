import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Customer } from './customer.entity';

@Entity('customer_addresses')
export class CustomerAddress {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  label!: string;

  @Column()
  fullAddress!: string;

  @Column({ default: false })
  isDefault!: boolean;

  @ManyToOne(() => Customer, (c) => c.addresses, { onDelete: 'CASCADE' })
  customer!: Customer;
}
