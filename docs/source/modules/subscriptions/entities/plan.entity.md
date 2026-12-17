# Plan entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/subscriptions/entities/plan.entity.ts`](../../../../../src/modules/subscriptions/entities/plan.entity.ts) (39 lines)

## Purpose

TypeORM entity for `plans`: unique code, name, price in Toman, monthly token/image limits, max products/warehouses, and JSON feature flags.

## Structure

**Interface `PlanFeatures`**

| Field | Type | Optional |
|---|---|---|
| `ocr` | `boolean` | no |
| `contentStudio` | `boolean` | no |
| `analytics` | `boolean` | no |
| `accounting` | `boolean` | no |

## Class `Plan`

Source line 10 in `src/modules/subscriptions/entities/plan.entity.ts` (39 lines in file).

**Decorators**: `@Entity('plans')`

**Table**: `plans`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `code` | `'starter' \| 'pro' \| 'enterprise'` | `@Column({ unique: true })` | `` |
| `name` | `string` | `@Column()` | `` |
| `priceToman` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `monthlyTokenLimit` | `number` | `@Column({ type: 'integer', default: 10000 })` | `` |
| `monthlyImageLimit` | `number` | `@Column({ type: 'integer', default: 5 })` | `` |
| `maxProducts` | `number` | `@Column({ type: 'integer', default: 50 })` | `` |
| `maxWarehouses` | `number` | `@Column({ type: 'integer', default: 1 })` | `` |
| `features` | `PlanFeatures` | `@Column({ type: 'simple-json' })` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
