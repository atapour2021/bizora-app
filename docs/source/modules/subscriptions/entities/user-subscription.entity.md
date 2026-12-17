# UserSubscription entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/subscriptions/entities/user-subscription.entity.ts`](../../../../../src/modules/subscriptions/entities/user-subscription.entity.ts) (36 lines)

## Purpose

TypeORM entity for `user_subscriptions`: unique user id, plan relation, status, current-month usage counters, bonus tokens, and period start.

## Structure

## Class `UserSubscription`

Source line 4 in `src/modules/subscriptions/entities/user-subscription.entity.ts` (36 lines in file).

**Decorators**: `@Entity('user_subscriptions')`

**Table**: `user_subscriptions`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `userId` | `string` | `@Column({ unique: true })` | `` |
| `plan` | `Plan` | `@ManyToOne(() => Plan, { eager: true })` | `` |
| `status` | `'active' \| 'expired' \| 'pending'` | `@Column({ default: 'active' })` | `` |
| `tokensUsed` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `imagesUsed` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `bonusTokens` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `periodStart` | `Date` | `@Column({ type: 'datetime', nullable: true })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |
| `updatedAt` | `Date` | `@UpdateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
