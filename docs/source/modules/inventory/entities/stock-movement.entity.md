# StockMovement entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/inventory/entities/stock-movement.entity.ts`](../../../../../src/modules/inventory/entities/stock-movement.entity.ts) (42 lines)

## Purpose

TypeORM entity for `stock_movements`: org-scoped audit record for stock changes (product snapshot, type, quantity, warehouses, date, user, description).

## Structure

## Class `StockMovement`

Source line 3 in `src/modules/inventory/entities/stock-movement.entity.ts` (42 lines in file).

**Decorators**: `@Entity('stock_movements')`

**Table**: `stock_movements`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `orgId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `productId` | `string` | `@Column()` | `` |
| `productName` | `string` | `@Column()` | `` |
| `type` | `'in' \| 'out' \| 'transfer' \| 'adjustment'` | `@Column()` | `` |
| `quantity` | `number` | `@Column({ type: 'integer' })` | `` |
| `sourceWarehouse` | `string` | `@Column()` | `` |
| `destinationWarehouse` | `string` | `@Column()` | `` |
| `date` | `string` | `@Column()` | `` |
| `user` | `string` | `@Column()` | `` |
| `description` | `string` | `@Column({ default: '' })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
