# Assistant DTOs and interfaces

[Documentation index](../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/assistant/assistant.module.ts`](../../../../src/modules/assistant/assistant.module.ts) (326 lines)
- **Classes covered**: `HistoryItemDto`, `AssistantChatDto`

## Purpose

Request DTOs: `HistoryItemDto` (`role` user/assistant, `content`) and `AssistantChatDto` (`message`, optional validated `history`). Interfaces `PendingAssistantAction` and `AssistantResponse` define response shapes.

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

## Class `HistoryItemDto`

Source line 17 in `src/modules/assistant/assistant.module.ts` (326 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `role` | `'user' \| 'assistant'` | `@ApiProperty({ enum: ['user', 'assistant'] })` `@IsIn(['user', 'assistant'])` | `` |
| `content` | `string` | `@ApiProperty()` `@IsString()` | `` |

## Class `AssistantChatDto`

Source line 27 in `src/modules/assistant/assistant.module.ts` (326 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `message` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `history` | `HistoryItemDto[]` | `@ApiPropertyOptional({ type: [HistoryItemDto] })` `@IsOptional()` `@IsArray()` `@ValidateNested({ each: true })` `@Type(() => HistoryItemDto)` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
