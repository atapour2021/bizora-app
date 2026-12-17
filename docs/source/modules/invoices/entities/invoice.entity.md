# Invoice entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/invoices/entities/invoice.entity.ts`](../../../../../src/modules/invoices/entities/invoice.entity.ts) (65 lines)

## Purpose

TypeORM entity for `invoices`: org-scoped invoice header with order reference, dates, amount, paid amount, status, payment status, items, and payments.

## Structure

**Type `InvoiceStatus`**: `export type InvoiceStatus = 'issued' \| 'paid' \| 'overdue' \| 'cancelled';`

## Class `Invoice`

Source line 16 in `src/modules/invoices/entities/invoice.entity.ts` (65 lines in file).

**Decorators**: `@Entity('invoices')`

**Table**: `invoices`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `orgId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `invoiceNumber` | `string` | `@Column()` | `` |
| `orderId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `customerName` | `string` | `@Column()` | `` |
| `issueDate` | `string` | `@Column()` | `` |
| `dueDate` | `string` | `@Column()` | `` |
| `amount` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `paidAmount` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `status` | `InvoiceStatus` | `@Column({ default: 'issued' })` | `` |
| `paymentStatus` | `PaymentStatus` | `@Column({ default: 'unpaid' })` | `` |
| `items` | `InvoiceItem[]` | `@OneToMany(() => InvoiceItem, (item) => item.invoice, { cascade: true, eager: true })` | `` |
| `payments` | `Payment[]` | `@OneToMany(() => Payment, (p) => p.invoice, { cascade: true, eager: true })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |
| `updatedAt` | `Date` | `@UpdateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
