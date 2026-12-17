# OrderTimeline entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/orders/entities/order-timeline.entity.ts`](../../../../../src/modules/orders/entities/order-timeline.entity.ts) (21 lines)

## Purpose

TypeORM entity for `order_timeline`: status, non-null `date`, and note per order event.

## Notes

- `date` is a required column with no default. Omitting or misnaming it in OrdersService causes the P0 runtime failures.

## Structure

## Class `OrderTimeline`

Source line 4 in `src/modules/orders/entities/order-timeline.entity.ts` (21 lines in file).

**Decorators**: `@Entity('order_timeline')`

**Table**: `order_timeline`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `status` | `string` | `@Column()` | `` |
| `date` | `string` | `@Column()` | `` |
| `note` | `string` | `@Column()` | `` |
| `order` | `Order` | `@ManyToOne(() => Order, (order) => order.timeline, { onDelete: 'CASCADE' })` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
