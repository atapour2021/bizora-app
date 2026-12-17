# CustomerAddress entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/customers/entities/customer-address.entity.ts`](../../../../../src/modules/customers/entities/customer-address.entity.ts) (21 lines)

## Purpose

TypeORM entity for `customer_addresses` with relation to Customer. Not used by any service or controller (table is created by synchronize but never written).

## Structure

## Class `CustomerAddress`

Source line 4 in `src/modules/customers/entities/customer-address.entity.ts` (21 lines in file).

**Decorators**: `@Entity('customer_addresses')`

**Table**: `customer_addresses`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `label` | `string` | `@Column()` | `` |
| `fullAddress` | `string` | `@Column()` | `` |
| `isDefault` | `boolean` | `@Column({ default: false })` | `` |
| `customer` | `Customer` | `@ManyToOne(() => Customer, (c) => c.addresses, { onDelete: 'CASCADE' })` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
