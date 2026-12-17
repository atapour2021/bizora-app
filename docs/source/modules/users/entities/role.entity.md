# Role entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/users/entities/role.entity.ts`](../../../../../src/modules/users/entities/role.entity.ts) (18 lines)

## Purpose

TypeORM entity for `roles`: unique name and display name. Used by JWT role checks and user creation.

## Structure

## Class `Role`

Source line 4 in `src/modules/users/entities/role.entity.ts` (18 lines in file).

**Decorators**: `@Entity('roles')`

**Table**: `roles`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `name` | `string` | `@Column({ unique: true })` | `` |
| `displayName` | `string` | `@Column()` | `` |
| `users` | `User[]` | `@OneToMany(() => User, (user) => user.role)` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
