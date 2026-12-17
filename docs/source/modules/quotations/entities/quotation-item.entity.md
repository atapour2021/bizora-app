# QuotationItem entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/quotations/entities/quotation-item.entity.ts`](../../../../../src/modules/quotations/entities/quotation-item.entity.ts) (27 lines)

## Purpose

TypeORM entity for `quotation_items`: product snapshot, quantity, unit price, discount percent; cascade child of Quotation.

## Structure

## Class `QuotationItem`

Source line 4 in `src/modules/quotations/entities/quotation-item.entity.ts` (27 lines in file).

**Decorators**: `@Entity('quotation_items')`

**Table**: `quotation_items`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `productId` | `string` | `@Column()` | `` |
| `productName` | `string` | `@Column()` | `` |
| `quantity` | `number` | `@Column({ type: 'integer' })` | `` |
| `unitPrice` | `number` | `@Column({ type: 'integer' })` | `` |
| `discountPercent` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `quotation` | `Quotation` | `@ManyToOne(() => Quotation, (q) => q.items, { onDelete: 'CASCADE' })` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
