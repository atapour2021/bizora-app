# OrderItem entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/orders/entities/order-item.entity.ts`](../../../../../src/modules/orders/entities/order-item.entity.ts) (27 lines)

## Purpose

TypeORM entity for `order_items`: product snapshot (id, name), quantity, unit price, and line discount; many-to-one to Order with cascade delete.

## Structure

## Class `OrderItem`

Source line 4 in `src/modules/orders/entities/order-item.entity.ts` (27 lines in file).

**Decorators**: `@Entity('order_items')`

**Table**: `order_items`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `productId` | `string` | `@Column()` | `` |
| `productName` | `string` | `@Column()` | `` |
| `quantity` | `number` | `@Column({ type: 'integer' })` | `` |
| `unitPrice` | `number` | `@Column({ type: 'integer' })` | `` |
| `discount` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `order` | `Order` | `@ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
