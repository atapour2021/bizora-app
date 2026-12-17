# CustomerContact entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/customers/entities/customer-contact.entity.ts`](../../../../../src/modules/customers/entities/customer-contact.entity.ts) (21 lines)

## Purpose

TypeORM entity for `customer_contacts` with relation to Customer. Not used by any service or controller.

## Structure

## Class `CustomerContact`

Source line 4 in `src/modules/customers/entities/customer-contact.entity.ts` (21 lines in file).

**Decorators**: `@Entity('customer_contacts')`

**Table**: `customer_contacts`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `contactName` | `string` | `@Column()` | `` |
| `phone` | `string` | `@Column()` | `` |
| `email` | `string` | `@Column({ nullable: true })` | `` |
| `customer` | `Customer` | `@ManyToOne(() => Customer, (c) => c.contacts, { onDelete: 'CASCADE' })` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
