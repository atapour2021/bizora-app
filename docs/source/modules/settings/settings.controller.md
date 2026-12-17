# SettingsController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/settings/settings.module.ts`](../../../../src/modules/settings/settings.module.ts) (80 lines)
- **Classes covered**: `SettingsController`

## Purpose

`GET /settings` returns profile and general settings for the org. `PUT /settings` (`@Roles("admin","manager")`) updates both.

## Structure

## Class `SettingsController`

Source line 63 in `src/modules/settings/settings.module.ts` (80 lines in file).

**Decorators**: `@ApiTags('Settings')`, `@Controller('settings')`

**Constructor dependencies**: `SettingsService`

**Routes** (base path: `/api/v1/settings`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/settings` | `getAll` | authenticated (JWT) | `(user: CurrentUserData)` | `` | 68 |
| PUT | `/api/v1/settings` | `update` | `@Roles('admin', 'manager')` | `(user: CurrentUserData, dto: UpdateSettingsDto)` | `` | 69 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
