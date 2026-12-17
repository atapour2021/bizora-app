# SubscriptionsController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/subscriptions/subscriptions.module.ts`](../../../../src/modules/subscriptions/subscriptions.module.ts) (509 lines)
- **Classes covered**: `SubscriptionsController`

## Purpose

Routes: plans list, my subscription, upgrade plan, recharge tokens, admin usage report, plan update, admin user token recharge, my wallet, manual wallet charge, admin wallets list, admin wallet adjust. Uses `@Req()` user fields instead of `@CurrentUser()`. Admin routes are limited with `@Roles("admin")`.

## Notes

- `POST /subscriptions/wallet/charge` throws 403 unless `NODE_ENV !== production` and `ALLOW_MANUAL_WALLET_CHARGE=true`.
- `POST /subscriptions/admin/recharge/:userId` calls service with role `"admin"`, which affects how a missing subscription is created (P1-3).

## Structure

**Interface `AuthRequest`**

| Field | Type | Optional |
|---|---|---|
| `user` | `{ userId?: string; sub: string; role: string }` | no |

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

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
