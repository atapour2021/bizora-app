# AccountingService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/accounting/accounting.module.ts`](../../../../src/modules/accounting/accounting.module.ts) (183 lines)
- **Classes covered**: `AccountingService`

## Purpose

Derives accounting views from existing orders, invoices, and products. There is no persistent ledger: P&L, cash flow, chart accounts, journal entries, and receivables are computed per request. Also drafts receipt OCR through `AiGatewayService.completeChat`.

## Notes

- COGS uses product `purchasePrice`; if a product is missing, it falls back to `round(unitPrice * 0.7)`.
- Journal entries are generated only from invoices and invoice payments; invoice payment date uses `issueDate`.
- OCR sends `filename` and `rawTextHint` (or filename) to chat completions; fallback returns sample vendor and amount 2,500,000. Result is `autoPosted: false` and is not stored.
- OCR and overview do not call `recordUsage` (unmetered).

## Structure

**Interface `ChartAccountItem`**

| Field | Type | Optional |
|---|---|---|
| `code` | `string` | no |
| `name` | `string` | no |
| `category` | `'asset' \| 'liability' \| 'equity' \| 'revenue' \| 'expense'` | no |
| `balance` | `number` | no |

**Interface `JournalEntryView`**

| Field | Type | Optional |
|---|---|---|
| `id` | `string` | no |
| `date` | `string` | no |
| `reference` | `string` | no |
| `description` | `string` | no |
| `debitAccount` | `string` | no |
| `creditAccount` | `string` | no |
| `amount` | `number` | no |

## Class `AccountingService`

Source line 36 in `src/modules/accounting/accounting.module.ts` (183 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Order>`, `Repository<Invoice>`, `Repository<Product>`, `AiGatewayService`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `getOverview` | `(orgId: string)` | yes | public |  | 45 |
| `extractReceiptOcr` | `(dto: OcrReceiptDto)` | yes | public |  | 132 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
