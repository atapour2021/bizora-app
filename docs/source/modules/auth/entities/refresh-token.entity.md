# RefreshToken entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/auth/entities/refresh-token.entity.ts`](../../../../../src/modules/auth/entities/refresh-token.entity.ts) (30 lines)

## Purpose

TypeORM entity for `refresh_tokens`: hashed token, expiry, revoked flag, and many-to-one relation to `User` with cascade delete.

## Notes

- Only the SHA-256 hash is stored; raw refresh tokens are never persisted.

## Structure

## Class `RefreshToken`

Source line 10 in `src/modules/auth/entities/refresh-token.entity.ts` (30 lines in file).

**Decorators**: `@Entity('refresh_tokens')`

**Table**: `refresh_tokens`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `tokenHash` | `string` | `@Column({ unique: true })` | `` |
| `expiresAt` | `Date` | `@Column()` | `` |
| `revoked` | `boolean` | `@Column({ default: false })` | `` |
| `user` | `User` | `@ManyToOne(() => User, (user) => user.refreshTokens, { onDelete: 'CASCADE' })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
