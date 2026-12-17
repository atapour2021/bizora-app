# AnalyticsController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/analytics/analytics.module.ts`](../../../../src/modules/analytics/analytics.module.ts) (146 lines)
- **Classes covered**: `AnalyticsController`

## Purpose

`GET /analytics/summary?range=` returns analytics for the user organization. `POST /analytics/ask` returns a template answer for a question.

## Notes

- `range` query is unvalidated and only echoed back by the service.

## Structure

## Class `AnalyticsController`

Source line 125 in `src/modules/analytics/analytics.module.ts` (146 lines in file).

**Decorators**: `@ApiTags('Analytics')`, `@Controller('analytics')`

**Constructor dependencies**: `AnalyticsService`

**Routes** (base path: `/api/v1/analytics`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/analytics/summary` | `getSummary` | authenticated (JWT) | `(user: CurrentUserData, range?: string)` | `` | 130 |
| POST | `/api/v1/analytics/ask` | `ask` | authenticated (JWT) | `(user: CurrentUserData, dto: AskAnalyticsDto)` | `` | 135 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
