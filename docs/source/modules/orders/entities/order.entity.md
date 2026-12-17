# Order entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/orders/entities/order.entity.ts`](../../../../../src/modules/orders/entities/order.entity.ts) (82 lines)

## Purpose

TypeORM entity for `orders`: org-scoped order header with customer snapshot, channel, statuses, discount/tax/shipping/total, notes, and eager cascade relations to items and timeline. Exports the `OrderStatus` type and allowed status values.

## Structure

**Type `OrderStatus`**: `export type OrderStatus = \| 'pending_confirmation' \| 'processing' \| 'shipped' \| 'delivered' \| 'cancelled';`

**Type `PaymentStatus`**: `export type PaymentStatus = 'paid' \| 'partially_paid' \| 'unpaid' \| 'refunded';`

**Type `SalesChannel`**: `export type SalesChannel = 'website' \| 'instagram' \| 'ai_assistant' \| 'in_person' \| 'phone';`

## Class `Order`

Source line 24 in `src/modules/orders/entities/order.entity.ts` (82 lines in file).

**Decorators**: `@Entity('orders')`

**Table**: `orders`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `orgId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `orderNumber` | `string` | `@Column()` | `` |
| `customerId` | `string` | `@Index()` `@Column()` | `` |
| `customerName` | `string` | `@Column()` | `` |
| `date` | `string` | `@Column()` | `` |
| `channel` | `SalesChannel` | `@Column({ default: 'website' })` | `` |
| `orderStatus` | `OrderStatus` | `@Column({ default: 'pending_confirmation' })` | `` |
| `paymentStatus` | `PaymentStatus` | `@Column({ default: 'unpaid' })` | `` |
| `discount` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `tax` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `shipping` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `totalAmount` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `notes` | `string` | `@Column({ nullable: true })` | `` |
| `items` | `OrderItem[]` | `@OneToMany(() => OrderItem, (item) => item.order, { cascade: true, eager: true })` | `` |
| `timeline` | `OrderTimeline[]` | `@OneToMany(() => OrderTimeline, (tl) => tl.order, { cascade: true, eager: true })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |
| `updatedAt` | `Date` | `@UpdateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
