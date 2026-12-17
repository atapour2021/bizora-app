# Payment entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/invoices/entities/payment.entity.ts`](../../../../../src/modules/invoices/entities/payment.entity.ts) (24 lines)

## Purpose

TypeORM entity for invoice payments (amount, method, Jalali date), cascade-created under an invoice. No external payment provider is integrated.

## Structure

## Class `Payment`

Source line 4 in `src/modules/invoices/entities/payment.entity.ts` (24 lines in file).

**Decorators**: `@Entity('payments')`

**Table**: `payments`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `amount` | `number` | `@Column({ type: 'integer' })` | `` |
| `method` | `string` | `@Column({ default: 'card' })` | `` |
| `date` | `string` | `@Column()` | `` |
| `invoice` | `Invoice` | `@ManyToOne(() => Invoice, (inv) => inv.payments, { onDelete: 'CASCADE' })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
