# BusinessRulesService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/business-rules/business-rules.module.ts`](../../../../src/modules/business-rules/business-rules.module.ts) (123 lines)
- **Classes covered**: `BusinessRulesService`

## Purpose

`evaluateInsights(orgId)` loads products, orders, customers, invoices, and quotations for the org and returns deterministic insight cards: active orders, low stock, unpaid invoices, pending quotations, and VIP customers.

## Notes

- All rules read all org rows into memory and filter in JavaScript.
- Thresholds and conditions are hardcoded: stock ≤ minStock, paymentStatus != paid, status = pending, type = vip; settings fields such as vipThresholdToman are not used.
- Each insight has id, type, title, description, severity, actionLabel, actionRoute, and icon.

## Structure

**Interface `BusinessInsight`**

| Field | Type | Optional |
|---|---|---|
| `id` | `string` | no |
| `type` | `string` | no |
| `title` | `string` | no |
| `description` | `string` | no |
| `severity` | `'info' \| 'warning' \| 'success' \| 'danger'` | no |
| `actionLabel` | `string` | no |
| `actionRoute` | `string` | no |
| `icon` | `string` | no |

## Class `BusinessRulesService`

Source line 21 in `src/modules/business-rules/business-rules.module.ts` (123 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Product>`, `Repository<Order>`, `Repository<Customer>`, `Repository<Invoice>`, `Repository<Quotation>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `evaluateInsights` | `(orgId: string): Promise<BusinessInsight[]>` | yes | public |  | 31 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
