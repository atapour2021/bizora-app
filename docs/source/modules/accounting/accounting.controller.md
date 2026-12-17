# AccountingController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/accounting/accounting.module.ts`](../../../../src/modules/accounting/accounting.module.ts) (183 lines)
- **Classes covered**: `AccountingController`

## Purpose

Exposes `GET /accounting/overview` and `POST /accounting/ocr`. Both call `SubscriptionsService.assertCanUseFeature` (features `accounting` and `ocr`); admins bypass.

## Notes

- No paywall bypass for manager: starter plan has `accounting: false`, `ocr: false`, so non-admin starter users get 403 until upgrade.
- OCR route does not accept a file; it takes a filename and optional text hint.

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

## Class `AccountingController`

Source line 157 in `src/modules/accounting/accounting.module.ts` (183 lines in file).

**Decorators**: `@ApiTags('Accounting')`, `@Controller('accounting')`

**Constructor dependencies**: `AccountingService`, `SubscriptionsService`

**Routes** (base path: `/api/v1/accounting`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/accounting/overview` | `getOverview` | authenticated (JWT) | `(user: CurrentUserData)` | `` | 165 |
| POST | `/api/v1/accounting/ocr` | `ocrReceipt` | authenticated (JWT) | `(user: CurrentUserData, dto: OcrReceiptDto)` | `` | 171 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
