import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Customer } from './customer.entity';

@Entity('customer_contacts')
export class CustomerContact {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  contactName!: string;

  @Column()
  phone!: string;

  @Column({ nullable: true })
  email?: string;

  @ManyToOne(() => Customer, (c) => c.contacts, { onDelete: 'CASCADE' })
  customer!: Customer;
}
