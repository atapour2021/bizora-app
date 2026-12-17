# RuleBasedAssistantProvider

[Documentation index](../../README.md)

- **Kind**: provider
- **Source**: [`src/modules/assistant/assistant.module.ts`](../../../../src/modules/assistant/assistant.module.ts) (326 lines)
- **Classes covered**: `RuleBasedAssistantProvider`

## Purpose

Deterministic tool layer for the assistant. `executeTools(message, orgId)` reads org-scoped customers/products/orders/invoices and returns context text, tool names, and an optional pending action (draft quotation or draft order) that the frontend must confirm.

## Notes

- Intent matching is keyword-based on Persian and English words: quotation, order, stock/warehouse, invoice/payment, customer, product/sales/profit; default is the sales summary tool.
- Entity matching normalizes Arabic/Persian letters and matches customer name/company and product name/SKU/category. It falls back to the first customer/product.
- Draft quotation defaults to quantity 2 and 5% discount if the message contains "تخفیف"; draft order defaults to quantity 1 and 0% discount.
- Actions are proposals only; nothing is written to the database by this provider.

## Structure

**Interface `PendingAssistantAction`**

| Field | Type | Optional |
|---|---|---|
| `type` | `'create_draft_quotation' \| 'create_draft_order'` | no |
| `label` | `string` | no |
| `payload` | `{ customerId: string; customerName: string; productId: string; productName: string; quantity: number; unitPrice: number; discountPercent: number; }` | no |

**Interface `AssistantResponse`**

| Field | Type | Optional |
|---|---|---|
| `reply` | `string` | no |
| `provider` | `'ai' \| 'rule-based'` | no |
| `toolsUsed` | `string[]` | no |
| `pendingAction` | `PendingAssistantAction` | yes |

## Class `RuleBasedAssistantProvider`

Source line 59 in `src/modules/assistant/assistant.module.ts` (326 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Order>`, `Repository<Product>`, `Repository<Customer>`, `Repository<Invoice>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `normalizeFa` | `(text: string): string` | no | private/protected |  | 68 |
| `matchEntities` | `(message: string, customers: Customer[], products: Product[]): { customer?: Customer; product?: Product; note: string }` | no | private/protected |  | 78 |
| `executeTools` | `(message: string, orgId: string): Promise<{ context: string; toolsUsed: string[]; pendingAction?: PendingAssistantAction; }>` | yes | public |  | 101 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
