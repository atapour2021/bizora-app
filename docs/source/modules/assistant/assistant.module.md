# AssistantModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/assistant/assistant.module.ts`](../../../../src/modules/assistant/assistant.module.ts) (326 lines)

## Purpose

Feature module with `AssistantController`, `RuleBasedAssistantProvider`, and DTOs. Uses global `AiGatewayService` and `SubscriptionsService`.

## Notes

- No import of `AiModule` or `SubscriptionsModule` because both are global.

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

## Class `RuleBasedAssistantProvider`

Source line 59 in `src/modules/assistant/assistant.module.ts` (326 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Order>`, `Repository<Product>`, `Repository<Customer>`, `Repository<Invoice>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `normalizeFa` | `(text: string): string` | no | private/protected |  | 68 |
| `matchEntities` | `(message: string, customers: Customer[], products: Product[]): { customer?: Customer; product?: Product; note: string }` | no | private/protected |  | 78 |
| `executeTools` | `(message: string, orgId: string): Promise<{ context: string; toolsUsed: string[]; pendingAction?: PendingAssistantAction; }>` | yes | public |  | 101 |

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

## Class `AssistantModule`

Source line 321 in `src/modules/assistant/assistant.module.ts` (326 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ controllers: [AssistantController], providers: [RuleBasedAssistantProvider], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
