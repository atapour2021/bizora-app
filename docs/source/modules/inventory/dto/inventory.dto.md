# AdjustStockDto

[Documentation index](../../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/inventory/dto/inventory.dto.ts`](../../../../../src/modules/inventory/dto/inventory.dto.ts) (10 lines)

## Purpose

Request DTO for stock adjustment: product id, warehouse bucket, integer delta (positive or negative), optional description. See generated fields for exact validators.

## Structure

## Class `AdjustStockDto`

Source line 4 in `src/modules/inventory/dto/inventory.dto.ts` (10 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `productId` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `warehouse` | `'central' \| 'store' \| 'other'` | `@ApiProperty({ enum: ['central', 'store', 'other'] })` `@IsIn(['central', 'store', 'other'])` | `` |
| `delta` | `number` | `@ApiProperty()` `@IsInt()` | `` |
| `description` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
