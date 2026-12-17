# DashboardService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/dashboard/dashboard.module.ts`](../../../../src/modules/dashboard/dashboard.module.ts) (85 lines)
- **Classes covered**: `DashboardService`

## Purpose

Loads all orders, products, customers of the org plus rule insights. Computes total sales (non-cancelled orders), COGS, net profit, margin, order/customer counts, inventory value, sales series, recent orders/customers, alert products, and top products.

## Notes

- COGS uses current product `purchasePrice`; fallback is `round(item.unitPrice * 0.7)` for deleted products.
- `salesSeries` takes the last 7 active orders in DESC order, reverses them, and divides amounts by 1,000,000.
- Revenue and profit include all non-cancelled orders regardless of payment status; they are not cash-basis.
- No aggregation in SQL: all rows are loaded into memory.

## Structure

## Class `DashboardService`

Source line 11 in `src/modules/dashboard/dashboard.module.ts` (85 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Order>`, `Repository<Product>`, `Repository<Customer>`, `BusinessRulesService`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `getSummary` | `(orgId: string)` | yes | public |  | 20 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
