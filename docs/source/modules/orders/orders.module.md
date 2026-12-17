# OrdersModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/orders/orders.module.ts`](../../../../src/modules/orders/orders.module.ts) (60 lines)

## Purpose

Feature module with `OrdersController`. Imports/provides/exports `OrdersService` (exported so quotations can call it).

## Structure

## Class `OrdersController`

Source line 9 in `src/modules/orders/orders.module.ts` (60 lines in file).

**Decorators**: `@ApiTags('Orders')`, `@Controller('orders')`

**Constructor dependencies**: `OrdersService`

**Routes** (base path: `/api/v1/orders`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/orders` | `findAll` | authenticated (JWT) | `(user: CurrentUserData)` | `Promise<Order[]>` | 14 |
| GET | `/api/v1/orders/:id` | `findOne` | authenticated (JWT) | `(user: CurrentUserData, id: string)` | `Promise<Order>` | 19 |
| POST | `/api/v1/orders` | `create` | authenticated (JWT) | `(user: CurrentUserData, dto: CreateOrderDto)` | `Promise<Order>` | 24 |
| PATCH | `/api/v1/orders/:id` | `update` | authenticated (JWT) | `(user: CurrentUserData, id: string, dto: UpdateOrderDto)` | `Promise<Order>` | 29 |
| PATCH | `/api/v1/orders/:id/status` | `updateStatus` | authenticated (JWT) | `(user: CurrentUserData, id: string, dto: UpdateOrderStatusDto)` | `Promise<Order>` | 38 |
| DELETE | `/api/v1/orders/:id` | `remove` | `@Roles('admin', 'manager')` | `(user: CurrentUserData, id: string)` | `Promise<{ deleted: boolean }>` | 47 |

## Class `OrdersModule`

Source line 54 in `src/modules/orders/orders.module.ts` (60 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ controllers: [OrdersController], providers: [OrdersService], exports: [OrdersService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
