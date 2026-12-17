# QuotationsController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/quotations/quotations.module.ts`](../../../../src/modules/quotations/quotations.module.ts) (256 lines)
- **Classes covered**: `QuotationsController`

## Purpose

Routes: list, get by id, create (`POST /quotations`), deterministic AI draft (`POST /quotations/ai-draft`), duplicate (`POST /:id/duplicate`), convert to order (`POST /:id/convert`), delete (`DELETE /:id`). All pass `user.orgId`.

## Notes

- No `@Roles` on delete. Frontend calls all routes except `GET /quotations/:id` (detail page reads the store).

## Structure

## Class `QuotationsController`

Source line 222 in `src/modules/quotations/quotations.module.ts` (256 lines in file).

**Decorators**: `@ApiTags('Quotations')`, `@Controller('quotations')`

**Constructor dependencies**: `QuotationsService`

**Routes** (base path: `/api/v1/quotations`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/quotations` | `findAll` | authenticated (JWT) | `(user: CurrentUserData)` | `Promise<Quotation[]>` | 227 |
| GET | `/api/v1/quotations/:id` | `findOne` | authenticated (JWT) | `(user: CurrentUserData, id: string)` | `Promise<Quotation>` | 230 |
| POST | `/api/v1/quotations` | `create` | authenticated (JWT) | `(user: CurrentUserData, dto: CreateQuotationDto)` | `Promise<Quotation>` | 233 |
| POST | `/api/v1/quotations/ai-draft` | `aiDraft` | authenticated (JWT) | `(user: CurrentUserData, dto: DraftPromptDto)` | `` | 236 |
| POST | `/api/v1/quotations/:id/duplicate` | `duplicate` | authenticated (JWT) | `(user: CurrentUserData, id: string)` | `Promise<Quotation>` | 239 |
| POST | `/api/v1/quotations/:id/convert` | `convert` | authenticated (JWT) | `(user: CurrentUserData, id: string)` | `Promise<Order>` | 242 |
| DELETE | `/api/v1/quotations/:id` | `remove` | authenticated (JWT) | `(user: CurrentUserData, id: string)` | `Promise<{ deleted: boolean }>` | 245 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
