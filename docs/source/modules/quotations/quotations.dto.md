# Quotation DTOs

[Documentation index](../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/quotations/quotations.module.ts`](../../../../src/modules/quotations/quotations.module.ts) (256 lines)
- **Classes covered**: `QuotationItemDto`, `CreateQuotationDto`, `DraftPromptDto`

## Purpose

DTOs: `QuotationItemDto`, `CreateQuotationDto` (customer snapshot, items, optional tax/shipping/description/terms/dates), `DraftPromptDto` (`prompt`).

## Structure

## Class `QuotationItemDto`

Source line 16 in `src/modules/quotations/quotations.module.ts` (256 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `productId` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `productName` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `quantity` | `number` | `@ApiProperty()` `@IsInt()` `@Min(1)` | `` |
| `unitPrice` | `number` | `@ApiProperty()` `@IsInt()` `@Min(0)` | `` |
| `discountPercent` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` `@Max(100)` | `` |

## Class `CreateQuotationDto`

Source line 24 in `src/modules/quotations/quotations.module.ts` (256 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `customerId` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `customerName` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `issueDate` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `expiryDate` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `items` | `QuotationItemDto[]` | `@ApiProperty({ type: [QuotationItemDto] })` `@IsArray()` `@ValidateNested({ each: true })` `@Type(() => QuotationItemDto)` | `` |
| `taxPercent` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `shippingCost` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `description` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `terms` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

## Class `DraftPromptDto`

Source line 40 in `src/modules/quotations/quotations.module.ts` (256 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `prompt` | `string` | `@ApiProperty()` `@IsString()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
