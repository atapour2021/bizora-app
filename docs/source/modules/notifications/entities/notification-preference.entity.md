# NotificationPreference entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/notifications/entities/notification-preference.entity.ts`](../../../../../src/modules/notifications/entities/notification-preference.entity.ts) (21 lines)

## Purpose

TypeORM entity for `notification_preferences`. Not used by any service or controller.

## Structure

## Class `NotificationPreference`

Source line 3 in `src/modules/notifications/entities/notification-preference.entity.ts` (21 lines in file).

**Decorators**: `@Entity('notification_preferences')`

**Table**: `notification_preferences`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `orgId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `newOrderAlert` | `boolean` | `@Column({ default: true })` | `` |
| `lowStockAlert` | `boolean` | `@Column({ default: true })` | `` |
| `overdueInvoiceAlert` | `boolean` | `@Column({ default: true })` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
