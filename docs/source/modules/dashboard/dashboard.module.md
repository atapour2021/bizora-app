# DashboardModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/dashboard/dashboard.module.ts`](../../../../src/modules/dashboard/dashboard.module.ts) (85 lines)

## Purpose

Feature module with `DashboardController` and `DashboardService`. Imports `BusinessRulesModule` for insights.

## Structure

## Class `DashboardService`

Source line 11 in `src/modules/dashboard/dashboard.module.ts` (85 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Order>`, `Repository<Product>`, `Repository<Customer>`, `BusinessRulesService`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `getSummary` | `(orgId: string)` | yes | public |  | 20 |

## Class `DashboardController`

Source line 68 in `src/modules/dashboard/dashboard.module.ts` (85 lines in file).

**Decorators**: `@ApiTags('Dashboard')`, `@Controller('dashboard')`

**Constructor dependencies**: `DashboardService`

**Routes** (base path: `/api/v1/dashboard`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/dashboard/summary` | `getSummary` | authenticated (JWT) | `(user: CurrentUserData)` | `` | 73 |

## Class `DashboardModule`

Source line 79 in `src/modules/dashboard/dashboard.module.ts` (85 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ imports: [BusinessRulesModule], controllers: [DashboardController], providers: [DashboardService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
