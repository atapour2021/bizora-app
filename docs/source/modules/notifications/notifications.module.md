# NotificationsModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/notifications/notifications.module.ts`](../../../../src/modules/notifications/notifications.module.ts) (129 lines)

## Purpose

Feature module containing `NotificationsController`, `NotificationsService`, and notification entities. Starts a 60-minute in-process timer for automatic business alerts.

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

## Class `NotificationsController`

Source line 105 in `src/modules/notifications/notifications.module.ts` (129 lines in file).

**Decorators**: `@ApiTags('Notifications')`, `@Controller('notifications')`

**Constructor dependencies**: `NotificationsService`

**Routes** (base path: `/api/v1/notifications`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/notifications` | `findAll` | authenticated (JWT) | `(user: CurrentUserData)` | `Promise<Notification[]>` | 110 |
| POST | `/api/v1/notifications/evaluate` | `evaluate` | authenticated (JWT) | `(user: CurrentUserData)` | `` | 113 |
| PATCH | `/api/v1/notifications/:id/read` | `markAsRead` | authenticated (JWT) | `(user: CurrentUserData, id: string)` | `` | 116 |
| PATCH | `/api/v1/notifications/read-all` | `markAllAsRead` | authenticated (JWT) | `(user: CurrentUserData)` | `` | 119 |

## Class `NotificationsModule`

Source line 124 in `src/modules/notifications/notifications.module.ts` (129 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ controllers: [NotificationsController], providers: [NotificationsService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
