# Wallet entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/subscriptions/entities/wallet.entity.ts`](../../../../../src/modules/subscriptions/entities/wallet.entity.ts) (20 lines)

## Purpose

TypeORM entity for `wallets`: unique user id and integer balance in Toman. Created lazily with zero balance.

## Structure

## Class `Wallet`

Source line 3 in `src/modules/subscriptions/entities/wallet.entity.ts` (20 lines in file).

**Decorators**: `@Entity('wallets')`

**Table**: `wallets`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `userId` | `string` | `@Column({ unique: true })` | `` |
| `balanceToman` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |
| `updatedAt` | `Date` | `@UpdateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
