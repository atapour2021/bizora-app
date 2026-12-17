# Customer entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/customers/entities/customer.entity.ts`](../../../../../src/modules/customers/entities/customer.entity.ts) (70 lines)

## Purpose

TypeORM entity for `customers`: org-scoped customer profile, type/status, aggregate counters (`totalPurchases`, `ordersCount`), `lastPurchaseDate`, and JSON notes. Addresses/contacts are separate unused entities.

## Structure

## Class `Customer`

Source line 13 in `src/modules/customers/entities/customer.entity.ts` (70 lines in file).

**Decorators**: `@Entity('customers')`

**Table**: `customers`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `orgId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `name` | `string` | `@Column()` | `` |
| `phone` | `string` | `@Column()` | `` |
| `email` | `string` | `@Column()` | `` |
| `company` | `string` | `@Column({ nullable: true })` | `` |
| `address` | `string` | `@Column({ nullable: true })` | `` |
| `type` | `'vip' \| 'regular' \| 'new' \| 'wholesale' \| 'inactive'` | `@Column({ default: 'new' })` | `` |
| `status` | `'active' \| 'inactive'` | `@Column({ default: 'active' })` | `` |
| `totalPurchases` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `ordersCount` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `lastPurchaseDate` | `string` | `@Column({ default: '-' })` | `` |
| `registrationDate` | `string` | `@Column({ default: '۱۴۰۵/۰۹/۲۵' })` | `` |
| `notes` | `string[]` | `@Column({ type: 'simple-json', default: '[]' })` | `` |
| `addresses` | `CustomerAddress[]` | `@OneToMany(() => CustomerAddress, (addr) => addr.customer, { cascade: true })` | `` |
| `contacts` | `CustomerContact[]` | `@OneToMany(() => CustomerContact, (contact) => contact.customer, { cascade: true })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |
| `updatedAt` | `Date` | `@UpdateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
