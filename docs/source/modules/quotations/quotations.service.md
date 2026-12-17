# QuotationsService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/quotations/quotations.module.ts`](../../../../src/modules/quotations/quotations.module.ts) (256 lines)
- **Classes covered**: `QuotationsService`

## Purpose

Quotation persistence and draft generation. `create` calculates subtotal/tax/total from client item prices, uses random `QT-xxxx` number, hardcoded default Jalali issue/expiry dates, status `pending`, and saves items. `duplicate` copies the quotation with status `draft`, new number, hardcoded issue date. `convertToOrder` validates status then calls `OrdersService.create` and sets status `accepted`. `buildDeterministicDraft` matches Persian text to a customer and product without AI.

## Notes

- P0: `create` and `duplicate` never set `orgId`, so saved quotations are invisible to org-scoped list/get/convert/delete.
- P0/P1: totals and item prices trust client-supplied `unitPrice`; customer/product existence is not verified in create.
- `convertToOrder` updates quotation status outside any transaction, and depends on `OrdersService.create` which currently fails (P0 timeline bug).
- Draft matching: normalize Arabic yeh/kaf, ZWNJ, whitespace, lowercase; customer match on name/company, product match on name/SKU/category; fallback first row. Discount extracted from "N%"/"N درصد"; quantity first remaining integer; tax always 10%.
- Quotation number has no collision check; duplicate hardcodes issue date `۱۴۰۵/۰۹/۲۵`.

## Structure

## Class `QuotationsService`

Source line 44 in `src/modules/quotations/quotations.module.ts` (256 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Quotation>`, `Repository<Customer>`, `Repository<Product>`, `OrdersService`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `findAll` | `(orgId: string): Promise<Quotation[]>` | no | public |  | 53 |
| `findOne` | `(id: string, orgId: string): Promise<Quotation>` | yes | public |  | 57 |
| `create` | `(dto: CreateQuotationDto, orgId?: string): Promise<Quotation>` | no | public |  | 63 |
| `duplicate` | `(id: string, orgId: string): Promise<Quotation>` | yes | public |  | 89 |
| `convertToOrder` | `(id: string, orgId: string): Promise<Order>` | yes | public |  | 115 |
| `normalizeFa` | `(text: string): string` | no | private/protected |  | 146 |
| `buildDeterministicDraft` | `(prompt: string, orgId: string): Promise<{ customerId: string; customerName: string; productId: string; productName: string; unitPrice: number; quantity: number; discountPercent: number; taxPercent: number; matched: { customer: boolean; product: boolean }; note?: string; }>` | yes | public |  | 156 |
| `remove` | `(id: string, orgId: string): Promise<{ deleted: boolean }>` | yes | public |  | 215 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
