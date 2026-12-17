# Notification entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/notifications/entities/notification.entity.ts`](../../../../../src/modules/notifications/entities/notification.entity.ts) (30 lines)

## Purpose

TypeORM entity for `notifications`: org-scoped title, description, relative time label, read flag, and icon name.

## Structure

## Class `Notification`

Source line 3 in `src/modules/notifications/entities/notification.entity.ts` (30 lines in file).

**Decorators**: `@Entity('notifications')`

**Table**: `notifications`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `orgId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `title` | `string` | `@Column()` | `` |
| `description` | `string` | `@Column()` | `` |
| `time` | `string` | `@Column()` | `` |
| `read` | `boolean` | `@Column({ default: false })` | `` |
| `icon` | `string` | `@Column({ default: 'notifications' })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
