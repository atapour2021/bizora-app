# Accounting DTOs

[Documentation index](../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/accounting/accounting.module.ts`](../../../../src/modules/accounting/accounting.module.ts) (183 lines)
- **Classes covered**: `OcrReceiptDto`

## Purpose

Request DTO for receipt OCR: `fileName` (required string) and optional `rawTextHint`. Also defines response interfaces `ChartAccountItem` and `JournalEntryView` in the same file.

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

## Class `OcrReceiptDto`

Source line 14 in `src/modules/accounting/accounting.module.ts` (183 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `fileName` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `rawTextHint` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
