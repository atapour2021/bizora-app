# Quotation entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/quotations/entities/quotation.entity.ts`](../../../../../src/modules/quotations/entities/quotation.entity.ts) (65 lines)

## Purpose

TypeORM entity for `quotations`: quotation number, orgId (nullable column but must be set by services), customer snapshot, dates, status, tax/shipping/total, description/terms, and cascade items.

## Structure

**Type `QuotationStatus`**: `export type QuotationStatus = 'pending' \| 'accepted' \| 'rejected' \| 'expired' \| 'draft';`

## Class `Quotation`

Source line 14 in `src/modules/quotations/entities/quotation.entity.ts` (65 lines in file).

**Decorators**: `@Entity('quotations')`

**Table**: `quotations`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `orgId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `quotationNumber` | `string` | `@Column()` | `` |
| `customerId` | `string` | `@Column()` | `` |
| `customerName` | `string` | `@Column()` | `` |
| `issueDate` | `string` | `@Column()` | `` |
| `expiryDate` | `string` | `@Column()` | `` |
| `status` | `QuotationStatus` | `@Column({ default: 'pending' })` | `` |
| `taxPercent` | `number` | `@Column({ type: 'integer', default: 10 })` | `` |
| `shippingCost` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `totalAmount` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `description` | `string` | `@Column({ nullable: true })` | `` |
| `terms` | `string` | `@Column({ nullable: true })` | `` |
| `items` | `QuotationItem[]` | `@OneToMany(() => QuotationItem, (item) => item.quotation, { cascade: true, eager: true })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |
| `updatedAt` | `Date` | `@UpdateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
