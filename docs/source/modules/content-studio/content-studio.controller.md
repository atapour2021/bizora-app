# ContentStudioController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/content-studio/content-studio.module.ts`](../../../../src/modules/content-studio/content-studio.module.ts) (234 lines)
- **Classes covered**: `ContentStudioController`

## Purpose

Routes: `GET /content-studio/history`, `POST /generate`, `POST /generate-image`, `POST /generate-bundle`, `PATCH /:id`, `DELETE /:id`. Generate routes call `assertCanUseAi` and record usage; history/update/delete are org-scoped.

## Notes

- Usage recording: `generate` always records provider `"ai"` with 350 tokens; `generate-bundle` always records provider `"ai"` with 900 tokens (image modes) or 350 tokens (text), even when the gateway fell back. `generate-image` records the actual provider with 800 tokens and `isImage` true.
- Frontend calls `history`, `generate-bundle`, and `DELETE /:id` only; the single generate and image routes and `PATCH /:id` have no UI consumer.

## Structure

## Class `ContentStudioController`

Source line 182 in `src/modules/content-studio/content-studio.module.ts` (234 lines in file).

**Decorators**: `@ApiTags('Content Studio')`, `@Controller('content-studio')`

**Constructor dependencies**: `ContentStudioService`, `SubscriptionsService`

**Routes** (base path: `/api/v1/content-studio`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/content-studio/history` | `findHistory` | authenticated (JWT) | `(user: CurrentUserData)` | `Promise<ContentRecord[]>` | 190 |
| POST | `/api/v1/content-studio/generate` | `generate` | authenticated (JWT) | `(user: CurrentUserData, dto: GenerateContentDto)` | `Promise<ContentRecord>` | 194 |
| POST | `/api/v1/content-studio/generate-image` | `generateImage` | authenticated (JWT) | `(user: CurrentUserData, dto: GenerateImageDto)` | `` | 202 |
| POST | `/api/v1/content-studio/generate-bundle` | `generateBundle` | authenticated (JWT) | `(user: CurrentUserData, dto: GenerateBundleDto)` | `` | 210 |
| PATCH | `/api/v1/content-studio/:id` | `update` | authenticated (JWT) | `(user: CurrentUserData, id: string, dto: UpdateContentDto)` | `Promise<ContentRecord>` | 219 |
| DELETE | `/api/v1/content-studio/:id` | `remove` | authenticated (JWT) | `(user: CurrentUserData, id: string)` | `Promise<{ deleted: boolean }>` | 224 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
