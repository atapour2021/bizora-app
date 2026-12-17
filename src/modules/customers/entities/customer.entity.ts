import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CustomerAddress } from './customer-address.entity';
import { CustomerContact } from './customer-contact.entity';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ nullable: true })
  orgId?: string;

  @Column()
  name!: string;

  @Column()
  phone!: string;

  @Column()
  email!: string;

  @Column({ nullable: true })
  company?: string;

  @Column({ nullable: true })
  address?: string;

  @Column({ default: 'new' })
  type!: 'vip' | 'regular' | 'new' | 'wholesale' | 'inactive';

  @Column({ default: 'active' })
  status!: 'active' | 'inactive';

  @Column({ type: 'integer', default: 0 })
  totalPurchases!: number;

  @Column({ type: 'integer', default: 0 })
  ordersCount!: number;

  @Column({ default: '-' })
  lastPurchaseDate!: string;

  @Column({ default: '۱۴۰۵/۰۹/۲۵' })
  registrationDate!: string;

  @Column({ type: 'simple-json', default: '[]' })
  notes!: string[];

  @OneToMany(() => CustomerAddress, (addr) => addr.customer, { cascade: true })
  addresses!: CustomerAddress[];

  @OneToMany(() => CustomerContact, (contact) => contact.customer, { cascade: true })
  contacts!: CustomerContact[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
