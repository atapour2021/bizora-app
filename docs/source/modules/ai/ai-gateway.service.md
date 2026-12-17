# AiGatewayService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/ai/ai-gateway.service.ts`](../../../../src/modules/ai/ai-gateway.service.ts) (279 lines)

## Purpose

Single client for the OpenAI-compatible AI provider. Methods: `completeChat`, `streamChat`, `generateImage`, `generateVideo`, `getUsageStats`. Each method uses a deterministic fallback when AI is not configured or fails.

## Notes

- Enabled only when `AI_API_KEY` is set and not the placeholder and `AI_API_URL` is set. Model defaults: chat `AI_CHAT_MODEL` then `AI_MODEL` (`gpt-4o-mini`), image `AI_PREVIEW_MODEL` (`gpt-image-2`), video `AI_VIDEO_MODEL` (`sora-2`).
- Requests use `AbortController` with `AI_TIMEOUT_MS` (default 15000) for chat and `AI_PREVIEW_TIMEOUT_MS` (default 60000) for image/video.
- `completeChat` retries once on HTTP 5xx or network error; `streamChat` parses SSE `data:` delta lines.
- Image fallback is an inline SVG data URI labelled "Bizora AI Studio". Video fallback calls `completeChat` for a 3-scene storyboard, with a static storyboard if chat also falls back.
- Usage counters are in-memory only; provider token counts are recorded only for non-stream chat completions.

## Structure

**Interface `AiChatMessage`**

| Field | Type | Optional |
|---|---|---|
| `role` | `'system' \| 'user' \| 'assistant'` | no |
| `content` | `string` | no |

**Interface `ChatCompletionResponse`**

| Field | Type | Optional |
|---|---|---|
| `choices` | `Array<{ message?: { content?: string } }>` | yes |
| `usage` | `{ prompt_tokens?: number; completion_tokens?: number; total_tokens?: number }` | yes |

**Interface `ChatStreamDelta`**

| Field | Type | Optional |
|---|---|---|
| `choices` | `Array<{ delta?: { content?: string } }>` | yes |

**Interface `ImageGenerationResponse`**

| Field | Type | Optional |
|---|---|---|
| `data` | `Array<{ url?: string; b64_json?: string }>` | yes |

**Interface `AiUsageStats`**

| Field | Type | Optional |
|---|---|---|
| `totalRequests` | `number` | no |
| `aiRequests` | `number` | no |
| `fallbackRequests` | `number` | no |
| `promptTokens` | `number` | no |
| `completionTokens` | `number` | no |
| `totalTokens` | `number` | no |

## Class `AiGatewayService`

Source line 31 in `src/modules/ai/ai-gateway.service.ts` (279 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `ConfigService`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `logger` | `` |  | `new Logger(AiGatewayService.name)` |
| `usage` | `AiUsageStats` |  | `{ totalRequests: 0, aiRequests: 0, fallbackRequests: 0, promptTokens: 0, completionTokens: 0, totalTokens: 0, }` |

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `getUsageStats` | `(): AiUsageStats` | no | public |  | 45 |
| `resolveChatModel` | `(): string` | no | private/protected |  | 49 |
| `completeChat` | `(systemPrompt: string, userPrompt: string, fallback: () => Promise<string>): Promise<{ reply: string; provider: 'ai' \| 'rule-based' }>` | yes | public |  | 56 |
| `streamChat` | `(messages: AiChatMessage[], onChunk: (delta: string) => void, fallback: () => Promise<string>): Promise<{ fullText: string; provider: 'ai' \| 'rule-based' }>` | yes | public |  | 117 |
| `generateImage` | `(prompt: string): Promise<{ imageUrl: string; provider: 'ai' \| 'fallback' }>` | yes | public |  | 194 |
| `generateVideo` | `(prompt: string): Promise<{ videoUrl?: string; storyboard: string; provider: 'ai' \| 'fallback' }>` | yes | public |  | 235 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
