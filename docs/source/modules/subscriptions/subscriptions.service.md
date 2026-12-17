# SubscriptionsService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/subscriptions/subscriptions.module.ts`](../../../../src/modules/subscriptions/subscriptions.module.ts) (509 lines)
- **Classes covered**: `SubscriptionsService`

## Purpose

Core billing and quota service. Seeds starter/pro/enterprise plans. Manages per-user subscription creation and monthly usage reset, product/warehouse/feature/AI quota assertions, usage recording with tokens and image counts, wallet operations (get, manual charge, admin adjust), plan upgrade, token recharge, plan updates, and admin reports.

## Notes

- Plan seeds: starter free (10,000 tokens, 5 images, 50 products, 1 warehouse; accounting/ocr false); pro 490,000 Toman (150,000 tokens, 50 images, 10,000 products, 3 warehouses, all features true); enterprise 1,490,000 Toman (1,000,000 tokens, 9,999 images, 100,000 products, 100 warehouses, all features true).
- `getOrCreateSubscription(userId, role)` creates an enterprise subscription when role is `admin`, otherwise starter. Monthly reset zeroes tokensUsed/imagesUsed when the UTC month changes.
- `assertCanUseAi`: admins bypass; image limit checked when `isImage`; token limit checked against `monthlyTokenLimit + bonusTokens`; expiration sends a recharge notification.
- `recordUsage`: tokens = max(150, estimated) when provider is `ai`, otherwise 50; always adds to `tokensUsed`; increments `imagesUsed` when `isImage`; notifies at 80%+ of limit. Recharge notification dedupe lookup is not org-scoped and the created notification has no orgId.
- Upgrade/recharge: wallet debit and transaction row run in a transaction; subscription plan change or `bonusTokens` increment happens afterward outside the transaction (P1-3). Token recharge costs 1 Toman per token.
- `adminRecharge` passes role `admin`, so a user without a subscription is created on the enterprise plan before receiving bonus tokens (P1-3).
- Admin adjustment rejects negative resulting balances; self-charge route is env-gated in controller.

## Structure

**Interface `AuthRequest`**

| Field | Type | Optional |
|---|---|---|
| `user` | `{ userId?: string; sub: string; role: string }` | no |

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

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
