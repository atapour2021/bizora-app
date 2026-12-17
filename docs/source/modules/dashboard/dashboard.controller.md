# DashboardController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/dashboard/dashboard.module.ts`](../../../../src/modules/dashboard/dashboard.module.ts) (85 lines)
- **Classes covered**: `DashboardController`

## Purpose

`GET /dashboard/summary` returns the organization dashboard payload.

## Structure

## Class `DashboardController`

Source line 68 in `src/modules/dashboard/dashboard.module.ts` (85 lines in file).

**Decorators**: `@ApiTags('Dashboard')`, `@Controller('dashboard')`

**Constructor dependencies**: `DashboardService`

**Routes** (base path: `/api/v1/dashboard`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/dashboard/summary` | `getSummary` | authenticated (JWT) | `(user: CurrentUserData)` | `` | 73 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
