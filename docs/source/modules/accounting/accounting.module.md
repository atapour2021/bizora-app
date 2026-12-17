# AccountingModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/accounting/accounting.module.ts`](../../../../src/modules/accounting/accounting.module.ts) (183 lines)

## Purpose

Feature module that wires `AccountingController` and `AccountingService`. The file contains DTOs, service, controller, and module together.

## Notes

- Does not import `SubscriptionsModule` or `AiModule` because both are `@Global()`.
- Controller performs plan feature checks before both routes.

## Structure

**Interface `ChartAccountItem`**

| Field | Type | Optional |
|---|---|---|
| `code` | `string` | no |
| `name` | `string` | no |
| `category` | `'asset' \| 'liability' \| 'equity' \| 'revenue' \| 'expense'` | no |
| `balance` | `number` | no |

**Interface `JournalEntryView`**

| Field | Type | Optional |
|---|---|---|
| `id` | `string` | no |
| `date` | `string` | no |
| `reference` | `string` | no |
| `description` | `string` | no |
| `debitAccount` | `string` | no |
| `creditAccount` | `string` | no |
| `amount` | `number` | no |

## Class `OcrReceiptDto`

Source line 14 in `src/modules/accounting/accounting.module.ts` (183 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `fileName` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `rawTextHint` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

## Class `AccountingService`

Source line 36 in `src/modules/accounting/accounting.module.ts` (183 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Order>`, `Repository<Invoice>`, `Repository<Product>`, `AiGatewayService`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `getOverview` | `(orgId: string)` | yes | public |  | 45 |
| `extractReceiptOcr` | `(dto: OcrReceiptDto)` | yes | public |  | 132 |

## Class `AccountingController`

Source line 157 in `src/modules/accounting/accounting.module.ts` (183 lines in file).

**Decorators**: `@ApiTags('Accounting')`, `@Controller('accounting')`

**Constructor dependencies**: `AccountingService`, `SubscriptionsService`

**Routes** (base path: `/api/v1/accounting`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/accounting/overview` | `getOverview` | authenticated (JWT) | `(user: CurrentUserData)` | `` | 165 |
| POST | `/api/v1/accounting/ocr` | `ocrReceipt` | authenticated (JWT) | `(user: CurrentUserData, dto: OcrReceiptDto)` | `` | 171 |

## Class `AccountingModule`

Source line 178 in `src/modules/accounting/accounting.module.ts` (183 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ controllers: [AccountingController], providers: [AccountingService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
