# Subscription DTOs

[Documentation index](../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/subscriptions/subscriptions.module.ts`](../../../../src/modules/subscriptions/subscriptions.module.ts) (509 lines)
- **Classes covered**: `ChargeWalletDto`, `AdminAdjustWalletDto`, `UpgradePlanDto`, `RechargeTokensDto`, `UpdatePlanDto`

## Purpose

Request DTOs for wallet charge, admin wallet adjustment, plan upgrade (`starter|pro|enterprise`), token recharge, and plan updates.

## Structure

**Interface `AuthRequest`**

| Field | Type | Optional |
|---|---|---|
| `user` | `{ userId?: string; sub: string; role: string }` | no |

## Class `ChargeWalletDto`

Source line 31 in `src/modules/subscriptions/subscriptions.module.ts` (509 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `amountToman` | `number` | `@ApiProperty()` `@IsInt()` `@Min(1000)` | `` |
| `description` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

## Class `AdminAdjustWalletDto`

Source line 36 in `src/modules/subscriptions/subscriptions.module.ts` (509 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `amountToman` | `number` | `@ApiProperty()` `@IsInt()` | `` |
| `description` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

## Class `UpgradePlanDto`

Source line 41 in `src/modules/subscriptions/subscriptions.module.ts` (509 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `planCode` | `'starter' \| 'pro' \| 'enterprise'` | `@ApiProperty({ enum: ['starter', 'pro', 'enterprise'] })` `@IsIn(['starter', 'pro', 'enterprise'])` | `` |

## Class `RechargeTokensDto`

Source line 47 in `src/modules/subscriptions/subscriptions.module.ts` (509 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `tokens` | `number` | `@ApiProperty()` `@IsInt()` `@Min(1000)` | `` |

## Class `UpdatePlanDto`

Source line 51 in `src/modules/subscriptions/subscriptions.module.ts` (509 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `priceToman` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `monthlyTokenLimit` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(1000)` | `` |
| `monthlyImageLimit` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(1)` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
