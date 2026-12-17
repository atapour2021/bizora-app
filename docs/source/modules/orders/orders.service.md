# OrdersService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/orders/orders.service.ts`](../../../../src/modules/orders/orders.service.ts) (296 lines)

## Purpose

Transactional order engine. `create` validates the customer, resolves items with server prices and stock reservation across central/store/other buckets, computes totals with `calcOrderTotals`, generates `ORD-xxxx` number, saves order with items and initial timeline, and updates customer aggregates. `update` supports customer change, item replacement with stock restore, totals, payment status, and customer aggregates. `updateStatus` enforces the allowed order state machine, restores stock and customer aggregates on cancel, and appends timeline. `remove` restores stock and customer aggregates unless already cancelled, then hard deletes.

## Notes

- P0 verified bug: `create` inserts timeline `{status, note}` with no `date`. `OrderTimeline.date` is NOT NULL, so SQLite fails and the whole transaction rolls back. Existing seed rows all have `date`.
- P0 verified bug: `updateStatus` writes `timestamp: toJalaliDate(new Date())` instead of `date`, so every status transition fails at runtime.
- Allowed transitions: pending_confirmation -> processing|delivered|cancelled; processing -> shipped|delivered|cancelled; shipped -> delivered|cancelled; delivered -> delivered; cancelled -> cancelled.
- Stock reservation order: central, then store, then remaining from other. Stock restore always adds the full quantity back to `stockCentral` only (P2-4).
- Order numbers: up to 10 random 1000-9999 attempts scoped to org; fallback `ORD-` + last 6 digits of timestamp.
- Customer totals are adjusted in create/update/cancel/remove; edit of multi-item order from UI collapses items to one (PROJECT_STATUS P1-7).
- No stock movement rows are created by orders; only product counters change.

## Structure

## Class `OrdersService`

Source line 22 in `src/modules/orders/orders.service.ts` (296 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `DataSource`, `Repository<Order>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `findAll` | `(orgId: string): Promise<Order[]>` | no | public |  | 29 |
| `findOne` | `(id: string, orgId: string): Promise<Order>` | yes | public |  | 33 |
| `generateOrderNumber` | `(manager: EntityManager, orgId?: string): Promise<string>` | yes | private/protected |  | 39 |
| `resolveAndReserveItems` | `(manager: EntityManager, rawItems: OrderItemDto[], orgId: string \| undefined, allowNegative: boolean)` | yes | private/protected |  | 50 |
| `restoreItemsStock` | `(manager: EntityManager, items: OrderItem[], orgId?: string): Promise<void>` | yes | private/protected |  | 107 |
| `create` | `(dto: CreateOrderDto, orgId?: string): Promise<Order>` | yes | public |  | 120 |
| `update` | `(id: string, dto: UpdateOrderDto, orgId: string): Promise<Order>` | yes | public |  | 176 |
| `updateStatus` | `(id: string, dto: UpdateOrderStatusDto, orgId: string): Promise<Order>` | yes | public |  | 246 |
| `remove` | `(id: string, orgId: string): Promise<{ deleted: boolean }>` | yes | public |  | 279 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
