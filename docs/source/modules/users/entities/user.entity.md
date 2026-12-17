# User entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/users/entities/user.entity.ts`](../../../../../src/modules/users/entities/user.entity.ts) (50 lines)

## Purpose

TypeORM entity for `users`: name, unique email, optional business name, organization id, hidden password hash (`select: false`), active flag, and role relation.

## Notes

- `organizationId` is nullable and set to the user id for self-registered users.

## Structure

## Class `User`

Source line 14 in `src/modules/users/entities/user.entity.ts` (50 lines in file).

**Decorators**: `@Entity('users')`

**Table**: `users`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `fullName` | `string` | `@Column()` | `` |
| `email` | `string` | `@Column({ unique: true })` | `` |
| `businessName` | `string` | `@Column({ nullable: true })` | `` |
| `organizationId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `passwordHash` | `string` | `@Column({ select: false })` | `` |
| `isActive` | `boolean` | `@Column({ default: true })` | `` |
| `role` | `Role` | `@ManyToOne(() => Role, (role) => role.users, { eager: true })` | `` |
| `refreshTokens` | `RefreshToken[]` | `@OneToMany(() => RefreshToken, (token) => token.user)` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |
| `updatedAt` | `Date` | `@UpdateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
