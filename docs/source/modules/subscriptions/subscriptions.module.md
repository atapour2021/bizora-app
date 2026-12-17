# SubscriptionsModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/subscriptions/subscriptions.module.ts`](../../../../src/modules/subscriptions/subscriptions.module.ts) (509 lines)

## Purpose

Global feature module for plans, subscriptions, AI quotas, usage logs, wallets, and admin billing reports. Imports `UsersModule`, exports `SubscriptionsService`, seeds the three default plans on init.

## Notes

- Because it is `@Global()`, other modules inject `SubscriptionsService` without importing it.
- File contains DTOs, service, controller, and module.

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

## Class `SubscriptionsService`

Source line 57 in `src/modules/subscriptions/subscriptions.module.ts` (509 lines in file).

**Decorators**: `@Injectable()`

**Inheritance**: `implements OnModuleInit`

**Constructor dependencies**: `DataSource`, `Repository<Plan>`, `Repository<UserSubscription>`, `Repository<AiUsageLog>`, `Repository<Notification>`, `Repository<Wallet>`, `Repository<WalletTransaction>`, `UsersService`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `onModuleInit` | `(): Promise<void>` | yes | public |  | 70 |
| `getPlans` | `(): Promise<Plan[]>` | no | public |  | 107 |
| `resetUsageIfNewMonth` | `(sub: UserSubscription): Promise<UserSubscription>` | yes | private/protected |  | 111 |
| `getOrCreateSubscription` | `(userId: string, role): Promise<UserSubscription>` | yes | public |  | 123 |
| `assertCanCreateProduct` | `(userId: string, role: string, currentCount: number): Promise<void>` | yes | public |  | 147 |
| `assertCanCreateWarehouse` | `(userId: string, role: string, currentCount: number): Promise<void>` | yes | public |  | 157 |
| `assertCanUseFeature` | `(userId: string, role: string, feature: 'ocr' \| 'contentStudio' \| 'analytics' \| 'accounting'): Promise<void>` | yes | public |  | 167 |
| `getMySubscriptionSummary` | `(userId: string, role: string)` | yes | public |  | 179 |
| `assertCanUseAi` | `(userId: string, role: string, isImage): Promise<void>` | yes | public |  | 194 |
| `recordUsage` | `(userId: string, role: string, module: 'assistant' \| 'content_studio' \| 'ocr' \| 'analytics', provider: 'ai' \| 'rule-based' \| 'fallback', estimatedTokens: number, isImage): Promise<void>` | yes | public |  | 212 |
| `sendRechargeNotificationIfNeeded` | `(percent: number): Promise<void>` | yes | private/protected |  | 238 |
| `getOrCreateWallet` | `(userId: string): Promise<Wallet>` | yes | public |  | 260 |
| `getMyWallet` | `(userId: string)` | yes | public |  | 266 |
| `chargeMyWallet` | `(userId: string, amountToman: number, description)` | yes | public |  | 276 |
| `adminAdjustWallet` | `(userId: string, amountToman: number, description)` | yes | public |  | 297 |
| `getAdminWallets` | `()` | yes | public |  | 322 |
| `upgradePlan` | `(userId: string, role: string, planCode: 'starter' \| 'pro' \| 'enterprise')` | yes | public |  | 337 |
| `rechargeTokens` | `(userId: string, role: string, tokens: number)` | yes | public |  | 368 |
| `updatePlan` | `(id: string, dto: UpdatePlanDto): Promise<Plan>` | yes | public |  | 396 |
| `getAdminUsageReport` | `()` | yes | public |  | 403 |

## Class `SubscriptionsController`

Source line 430 in `src/modules/subscriptions/subscriptions.module.ts` (509 lines in file).

**Decorators**: `@ApiTags('Subscriptions')`, `@Controller('subscriptions')`

**Constructor dependencies**: `SubscriptionsService`

**Routes** (base path: `/api/v1/subscriptions`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/subscriptions/plans` | `getPlans` | authenticated (JWT) | `()` | `` | 435 |
| GET | `/api/v1/subscriptions/me` | `getMe` | authenticated (JWT) | `(req: AuthRequest)` | `` | 440 |
| POST | `/api/v1/subscriptions/upgrade` | `upgrade` | authenticated (JWT) | `(req: AuthRequest, dto: UpgradePlanDto)` | `` | 445 |
| POST | `/api/v1/subscriptions/recharge` | `recharge` | authenticated (JWT) | `(req: AuthRequest, dto: RechargeTokensDto)` | `` | 450 |
| GET | `/api/v1/subscriptions/admin/usage` | `adminUsage` | `@Roles('admin')` | `()` | `` | 455 |
| PATCH | `/api/v1/subscriptions/plans/:id` | `updatePlan` | `@Roles('admin')` | `(id: string, dto: UpdatePlanDto)` | `` | 461 |
| POST | `/api/v1/subscriptions/admin/recharge/:userId` | `adminRecharge` | `@Roles('admin')` | `(userId: string, dto: RechargeTokensDto)` | `` | 467 |
| GET | `/api/v1/subscriptions/wallet/me` | `getMyWallet` | authenticated (JWT) | `(req: AuthRequest)` | `` | 473 |
| POST | `/api/v1/subscriptions/wallet/charge` | `chargeMyWallet` | authenticated (JWT) | `(req: AuthRequest, dto: ChargeWalletDto)` | `` | 478 |
| GET | `/api/v1/subscriptions/admin/wallets` | `adminWallets` | `@Roles('admin')` | `()` | `` | 488 |
| POST | `/api/v1/subscriptions/admin/wallets/:userId/adjust` | `adminAdjustWallet` | `@Roles('admin')` | `(userId: string, dto: AdminAdjustWalletDto)` | `` | 494 |

## Class `SubscriptionsModule`

Source line 501 in `src/modules/subscriptions/subscriptions.module.ts` (509 lines in file).

**Decorators**: `@Global()`

**Module metadata**

```ts
{ imports: [UsersModule], controllers: [SubscriptionsController], providers: [SubscriptionsService], exports: [SubscriptionsService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
