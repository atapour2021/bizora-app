# SettingsModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/settings/settings.module.ts`](../../../../src/modules/settings/settings.module.ts) (80 lines)

## Purpose

Feature module containing `SettingsController`, `SettingsService`, `UpdateSettingsDto`, and settings entities.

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

## Class `SettingsService`

Source line 25 in `src/modules/settings/settings.module.ts` (80 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<BusinessProfile>`, `Repository<BusinessSetting>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `getAll` | `(orgId: string)` | yes | public |  | 32 |
| `update` | `(dto: UpdateSettingsDto, orgId: string)` | yes | public |  | 42 |

## Class `SettingsController`

Source line 63 in `src/modules/settings/settings.module.ts` (80 lines in file).

**Decorators**: `@ApiTags('Settings')`, `@Controller('settings')`

**Constructor dependencies**: `SettingsService`

**Routes** (base path: `/api/v1/settings`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/settings` | `getAll` | authenticated (JWT) | `(user: CurrentUserData)` | `` | 68 |
| PUT | `/api/v1/settings` | `update` | `@Roles('admin', 'manager')` | `(user: CurrentUserData, dto: UpdateSettingsDto)` | `` | 69 |

## Class `SettingsModule`

Source line 75 in `src/modules/settings/settings.module.ts` (80 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ controllers: [SettingsController], providers: [SettingsService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
