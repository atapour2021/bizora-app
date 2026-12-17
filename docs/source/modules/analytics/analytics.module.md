# AnalyticsModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/analytics/analytics.module.ts`](../../../../src/modules/analytics/analytics.module.ts) (146 lines)

## Purpose

Feature module with `AnalyticsController`, `AnalyticsService`, and `AskAnalyticsDto`. Computes read-only analytics from orders, products, and customers.

## Notes

- No plan check: the `analytics` feature flag is not enforced here.
- No usage logging for the ask endpoint.

## Structure

## Class `AskAnalyticsDto`

Source line 11 in `src/modules/analytics/analytics.module.ts` (146 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `question` | `string` | `@ApiProperty()` `@IsString()` | `` |

## Class `AnalyticsService`

Source line 15 in `src/modules/analytics/analytics.module.ts` (146 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Order>`, `Repository<Product>`, `Repository<Customer>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `getSummary` | `(orgId: string, range)` | yes | public |  | 23 |
| `answerQuestion` | `(question: string, orgId: string): Promise<{ answer: string }>` | yes | public |  | 116 |

## Class `AnalyticsController`

Source line 125 in `src/modules/analytics/analytics.module.ts` (146 lines in file).

**Decorators**: `@ApiTags('Analytics')`, `@Controller('analytics')`

**Constructor dependencies**: `AnalyticsService`

**Routes** (base path: `/api/v1/analytics`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/analytics/summary` | `getSummary` | authenticated (JWT) | `(user: CurrentUserData, range?: string)` | `` | 130 |
| POST | `/api/v1/analytics/ask` | `ask` | authenticated (JWT) | `(user: CurrentUserData, dto: AskAnalyticsDto)` | `` | 135 |

## Class `AnalyticsModule`

Source line 141 in `src/modules/analytics/analytics.module.ts` (146 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ controllers: [AnalyticsController], providers: [AnalyticsService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
