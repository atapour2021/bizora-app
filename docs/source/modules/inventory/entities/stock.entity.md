# Stock entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/inventory/entities/stock.entity.ts`](../../../../../src/modules/inventory/entities/stock.entity.ts) (20 lines)

## Purpose

TypeORM entity for `stocks` linking product and warehouse quantities. Not used by any service or controller; stock is stored on Product counters instead.

## Structure

## Class `Stock`

Source line 5 in `src/modules/inventory/entities/stock.entity.ts` (20 lines in file).

**Decorators**: `@Entity('stocks')`, `@Unique(['product', 'warehouse'])`

**Table**: `stocks`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `product` | `Product` | `@ManyToOne(() => Product, { onDelete: 'CASCADE', eager: true })` | `` |
| `warehouse` | `Warehouse` | `@ManyToOne(() => Warehouse, { onDelete: 'CASCADE', eager: true })` | `` |
| `quantity` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
