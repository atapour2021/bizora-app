# NotificationsController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/notifications/notifications.module.ts`](../../../../src/modules/notifications/notifications.module.ts) (129 lines)
- **Classes covered**: `NotificationsController`

## Purpose

Routes: `GET /notifications` (org-scoped list), `POST /notifications/evaluate` (run alert evaluation for the current org), `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`.

## Notes

- `evaluate` has no frontend caller; the timer runs evaluation server-side.

## Structure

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

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
