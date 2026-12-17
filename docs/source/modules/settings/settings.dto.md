# UpdateSettingsDto

[Documentation index](../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/settings/settings.module.ts`](../../../../src/modules/settings/settings.module.ts) (80 lines)
- **Classes covered**: `UpdateSettingsDto`

## Purpose

Optional update fields for business profile (businessName, phone, email, address) and general settings (currency, calendar, defaultTaxPercent, defaultDiscountPercent, allowNegativeStock, invoicePrefix, aiTone).

## Structure

## Class `UpdateSettingsDto`

Source line 11 in `src/modules/settings/settings.module.ts` (80 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `businessName` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `phone` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `email` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `address` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `currency` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `calendar` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `defaultTaxPercent` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` | `` |
| `defaultDiscountPercent` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` | `` |
| `allowNegativeStock` | `boolean` | `@ApiPropertyOptional()` `@IsOptional()` `@IsBoolean()` | `` |
| `invoicePrefix` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `aiTone` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
