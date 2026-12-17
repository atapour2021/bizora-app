# WalletTransaction entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/subscriptions/entities/wallet-transaction.entity.ts`](../../../../../src/modules/subscriptions/entities/wallet-transaction.entity.ts) (23 lines)

## Purpose

TypeORM entity for `wallet_transactions`: user id, type (`charge`, `admin_adjust`, `plan_purchase`, `token_recharge`), signed amount in Toman, description, and timestamp.

## Structure

## Class `WalletTransaction`

Source line 3 in `src/modules/subscriptions/entities/wallet-transaction.entity.ts` (23 lines in file).

**Decorators**: `@Entity('wallet_transactions')`

**Table**: `wallet_transactions`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `userId` | `string` | `@Column()` | `` |
| `type` | `'charge' \| 'plan_purchase' \| 'token_recharge' \| 'admin_adjust'` | `@Column()` | `` |
| `amountToman` | `number` | `@Column({ type: 'integer' })` | `` |
| `description` | `string` | `@Column()` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
