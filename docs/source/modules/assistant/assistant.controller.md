# AssistantController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/assistant/assistant.module.ts`](../../../../src/modules/assistant/assistant.module.ts) (326 lines)
- **Classes covered**: `AssistantController`

## Purpose

Assistant HTTP API: `GET /assistant/suggestions` (6 fixed Persian prompts), `GET /assistant/usage` (in-memory AI gateway stats), `POST /assistant/chat` (non-streaming reply), `POST /assistant/stream` (SSE stream with events `meta`, `chunk`, `done`).

## Notes

- Both chat routes first call `assertCanUseAi` then run tool context through `RuleBasedAssistantProvider.executeTools`.
- `stream` keeps only the last 8 history items. System prompt tells the model to answer in Persian Markdown from the provided context only.
- Usage is recorded after generation with estimated tokens `max(120, round((message.length + reply.length) / 3))`.
- SSE errors thrown before headers are sent use normal Nest error handling; errors during streaming are not sent as an SSE error event.
- Frontend uses only `/assistant/stream`; the other three routes have no frontend caller.

## Structure

**Interface `PendingAssistantAction`**

| Field | Type | Optional |
|---|---|---|
| `type` | `'create_draft_quotation' \| 'create_draft_order'` | no |
| `label` | `string` | no |
| `payload` | `{ customerId: string; customerName: string; productId: string; productName: string; quantity: number; unitPrice: number; discountPercent: number; }` | no |

**Interface `AssistantResponse`**

| Field | Type | Optional |
|---|---|---|
| `reply` | `string` | no |
| `provider` | `'ai' \| 'rule-based'` | no |
| `toolsUsed` | `string[]` | no |
| `pendingAction` | `PendingAssistantAction` | yes |

## Class `AssistantController`

Source line 216 in `src/modules/assistant/assistant.module.ts` (326 lines in file).

**Decorators**: `@ApiTags('Assistant')`, `@Controller('assistant')`

**Constructor dependencies**: `RuleBasedAssistantProvider`, `AiGatewayService`, `SubscriptionsService`

**Routes** (base path: `/api/v1/assistant`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/assistant/suggestions` | `suggestions` | authenticated (JWT) | `()` | `string[]` | 225 |
| GET | `/api/v1/assistant/usage` | `usage` | authenticated (JWT) | `()` | `AiUsageStats` | 237 |
| POST | `/api/v1/assistant/chat` | `chat` | authenticated (JWT) | `(user: CurrentUserData, dto: AssistantChatDto)` | `Promise<AssistantResponse>` | 242 |
| POST | `/api/v1/assistant/stream` | `stream` | authenticated (JWT) | `(user: CurrentUserData, dto: AssistantChatDto, res: Response)` | `Promise<void>` | 270 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
