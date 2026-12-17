# QuotationsModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/quotations/quotations.module.ts`](../../../../src/modules/quotations/quotations.module.ts) (256 lines)

## Purpose

Feature module importing `OrdersModule` and containing `QuotationsController`, `QuotationsService`, and DTOs. File also defines the `Quotation` repository usage, AI draft builder, and conversion to orders.

## Structure

## Class `QuotationItemDto`

Source line 16 in `src/modules/quotations/quotations.module.ts` (256 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `productId` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `productName` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `quantity` | `number` | `@ApiProperty()` `@IsInt()` `@Min(1)` | `` |
| `unitPrice` | `number` | `@ApiProperty()` `@IsInt()` `@Min(0)` | `` |
| `discountPercent` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` `@Max(100)` | `` |

## Class `CreateQuotationDto`

Source line 24 in `src/modules/quotations/quotations.module.ts` (256 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `customerId` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `customerName` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `issueDate` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `expiryDate` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `items` | `QuotationItemDto[]` | `@ApiProperty({ type: [QuotationItemDto] })` `@IsArray()` `@ValidateNested({ each: true })` `@Type(() => QuotationItemDto)` | `` |
| `taxPercent` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `shippingCost` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `description` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `terms` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

## Class `DraftPromptDto`

Source line 40 in `src/modules/quotations/quotations.module.ts` (256 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `prompt` | `string` | `@ApiProperty()` `@IsString()` | `` |

## Class `QuotationsService`

Source line 44 in `src/modules/quotations/quotations.module.ts` (256 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Quotation>`, `Repository<Customer>`, `Repository<Product>`, `OrdersService`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `findAll` | `(orgId: string): Promise<Quotation[]>` | no | public |  | 53 |
| `findOne` | `(id: string, orgId: string): Promise<Quotation>` | yes | public |  | 57 |
| `create` | `(dto: CreateQuotationDto, orgId?: string): Promise<Quotation>` | no | public |  | 63 |
| `duplicate` | `(id: string, orgId: string): Promise<Quotation>` | yes | public |  | 89 |
| `convertToOrder` | `(id: string, orgId: string): Promise<Order>` | yes | public |  | 115 |
| `normalizeFa` | `(text: string): string` | no | private/protected |  | 146 |
| `buildDeterministicDraft` | `(prompt: string, orgId: string): Promise<{ customerId: string; customerName: string; productId: string; productName: string; unitPrice: number; quantity: number; discountPercent: number; taxPercent: number; matched: { customer: boolean; product: boolean }; note?: string; }>` | yes | public |  | 156 |
| `remove` | `(id: string, orgId: string): Promise<{ deleted: boolean }>` | yes | public |  | 215 |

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

## Class `QuotationsModule`

Source line 250 in `src/modules/quotations/quotations.module.ts` (256 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ imports: [OrdersModule], controllers: [QuotationsController], providers: [QuotationsService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
