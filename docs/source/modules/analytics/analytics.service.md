# AnalyticsService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/analytics/analytics.module.ts`](../../../../src/modules/analytics/analytics.module.ts) (146 lines)
- **Classes covered**: `AnalyticsService`

## Purpose

Read-only aggregation: revenue, COGS, net profit, margin, average order value, category share, top products, last 6 monthly series, and channel share. `answerQuestion` builds a fixed Persian template using revenue, order count, and top product.

## Notes

- Cancelled orders are excluded from revenue/COGS but counted in `ordersCount`.
- `range` is returned unchanged but does not filter data.
- COGS fallback is `round(unitPrice * 0.7)` when the product no longer exists.
- Monthly labels are generated with `Intl.DateTimeFormat("fa-IR", { month: "long" })`.

## Structure

## Class `AnalyticsService`

Source line 15 in `src/modules/analytics/analytics.module.ts` (146 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Order>`, `Repository<Product>`, `Repository<Customer>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `getSummary` | `(orgId: string, range)` | yes | public |  | 23 |
| `answerQuestion` | `(question: string, orgId: string): Promise<{ answer: string }>` | yes | public |  | 116 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
