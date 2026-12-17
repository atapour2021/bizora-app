# NotificationsService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/notifications/notifications.module.ts`](../../../../src/modules/notifications/notifications.module.ts) (129 lines)
- **Classes covered**: `NotificationsService`

## Purpose

Starts alert evaluation on module init and every hour, clears the timer on destroy. Evaluates three rules: low-stock products, unpaid invoices, pending quotations; inserts unread notifications deduplicated by title among unread notifications.

## Notes

- P1: the timer calls `evaluateBusinessAlerts()` without `orgId`, so queries scan all orgs and created rows have no `orgId`; org-scoped `GET /notifications` cannot see them and title dedupe is global.
- All alerts are stored with fixed text `هم‌اکنون` as time and fixed icon names.
- On module init evaluation runs before/while the app starts; failures are not caught in the timer callback.

## Structure

## Class `NotificationsService`

Source line 11 in `src/modules/notifications/notifications.module.ts` (129 lines in file).

**Decorators**: `@Injectable()`

**Inheritance**: `implements OnModuleInit, OnModuleDestroy`

**Constructor dependencies**: `Repository<Notification>`, `Repository<Product>`, `Repository<Invoice>`, `Repository<Quotation>`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `timer` | `NodeJS.Timeout \| null` |  | `null` |

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `onModuleInit` | `(): void` | no | public |  | 22 |
| `onModuleDestroy` | `(): void` | no | public |  | 29 |
| `findAll` | `(orgId: string): Promise<Notification[]>` | no | public |  | 33 |
| `markAsRead` | `(id: string, orgId: string): Promise<{ success: boolean }>` | yes | public |  | 37 |
| `markAllAsRead` | `(orgId: string): Promise<{ success: boolean }>` | yes | public |  | 42 |
| `evaluateBusinessAlerts` | `(orgId?: string): Promise<{ created: number }>` | yes | public |  | 47 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
