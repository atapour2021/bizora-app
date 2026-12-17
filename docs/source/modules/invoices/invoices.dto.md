# Invoice DTOs

[Documentation index](../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/invoices/invoices.module.ts`](../../../../src/modules/invoices/invoices.module.ts) (123 lines)
- **Classes covered**: `RecordPaymentDto`

## Purpose

`RecordPaymentDto`: positive integer `amount` and string `method`.

## Structure

## Class `RecordPaymentDto`

Source line 23 in `src/modules/invoices/invoices.module.ts` (123 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `amount` | `number` | `@ApiProperty()` `@IsInt()` `@Min(1)` | `` |
| `method` | `string` | `@ApiProperty()` `@IsString()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
