# HealthController

[Documentation index](../README.md)

- **Kind**: controller
- **Source**: [`src/common/health.controller.ts`](../../../src/common/health.controller.ts) (35 lines)

## Purpose

`GET /api/v1/health` public health endpoint returning service status and basic metadata.

## Notes

- Public via `@Public()`. No frontend consumer.

## Structure

## Class `HealthController`

Source line 7 in `src/common/health.controller.ts` (35 lines in file).

**Decorators**: `@ApiTags('Health')`, `@Public()`, `@Controller('health')`

**Constructor dependencies**: `DataSource`, `ConfigService`

**Routes** (base path: `/api/v1/health`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/health` | `check` | authenticated (JWT) | `()` | `` | 16 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
