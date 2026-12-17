# Warehouse entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/warehouses/entities/warehouse.entity.ts`](../../../../../src/modules/warehouses/entities/warehouse.entity.ts) (27 lines)

## Purpose

TypeORM entity for `warehouses`: org-scoped name, location, manager, and capacity percent.

## Structure

## Class `Warehouse`

Source line 3 in `src/modules/warehouses/entities/warehouse.entity.ts` (27 lines in file).

**Decorators**: `@Entity('warehouses')`

**Table**: `warehouses`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `orgId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `name` | `string` | `@Column()` | `` |
| `location` | `string` | `@Column()` | `` |
| `manager` | `string` | `@Column()` | `` |
| `capacityPercent` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
