# Product DTOs

[Documentation index](../../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/products/dto/products.dto.ts`](../../../../../src/modules/products/dto/products.dto.ts) (31 lines)

## Purpose

CreateProductDto and UpdateProductDto with validators for name, SKU, category, pricing, minimum stock, initial stock buckets, image, and active flag. See generated fields for exact rules.

## Notes

- UpdateProductDto does not include stock counters; stock changes go through inventory or orders.

## Structure

## Class `CreateProductDto`

Source line 4 in `src/modules/products/dto/products.dto.ts` (31 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `name` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `sku` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `category` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `description` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `purchasePrice` | `number` | `@ApiProperty()` `@IsInt()` `@Min(0)` | `` |
| `sellingPrice` | `number` | `@ApiProperty()` `@IsInt()` `@Min(0)` | `` |
| `minStock` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `stockCentral` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `stockStore` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `stockOther` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `active` | `boolean` | `@ApiPropertyOptional()` `@IsOptional()` `@IsBoolean()` | `` |
| `imageUrl` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

## Class `UpdateProductDto`

Source line 19 in `src/modules/products/dto/products.dto.ts` (31 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `name` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `sku` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `category` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `description` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `purchasePrice` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `sellingPrice` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `minStock` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `stockCentral` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `active` | `boolean` | `@ApiPropertyOptional()` `@IsOptional()` `@IsBoolean()` | `` |
| `imageUrl` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
