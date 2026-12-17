# InvoiceItem entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/invoices/entities/invoice-item.entity.ts`](../../../../../src/modules/invoices/entities/invoice-item.entity.ts) (21 lines)

## Purpose

TypeORM entity for invoice line items, cascade-saved with the invoice. Stores description, quantity, and unit price (no per-line discount).

## Structure

## Class `InvoiceItem`

Source line 4 in `src/modules/invoices/entities/invoice-item.entity.ts` (21 lines in file).

**Decorators**: `@Entity('invoice_items')`

**Table**: `invoice_items`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `description` | `string` | `@Column()` | `` |
| `quantity` | `number` | `@Column({ type: 'integer' })` | `` |
| `unitPrice` | `number` | `@Column({ type: 'integer' })` | `` |
| `invoice` | `Invoice` | `@ManyToOne(() => Invoice, (inv) => inv.items, { onDelete: 'CASCADE' })` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
