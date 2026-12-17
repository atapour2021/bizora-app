# InvoicesModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/invoices/invoices.module.ts`](../../../../src/modules/invoices/invoices.module.ts) (123 lines)

## Purpose

Feature module containing `InvoicesController`, `InvoicesService`, `RecordPaymentDto`, and invoice/payment entities.

## Structure

## Class `RecordPaymentDto`

Source line 23 in `src/modules/invoices/invoices.module.ts` (123 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `amount` | `number` | `@ApiProperty()` `@IsInt()` `@Min(1)` | `` |
| `method` | `string` | `@ApiProperty()` `@IsString()` | `` |

## Class `InvoicesService`

Source line 28 in `src/modules/invoices/invoices.module.ts` (123 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Invoice>`, `Repository<Order>`, `Repository<Payment>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `findAll` | `(orgId: string): Promise<Invoice[]>` | no | public |  | 36 |
| `createFromOrder` | `(orderId: string, orgId: string): Promise<Invoice>` | yes | public |  | 40 |
| `recordPayment` | `(id: string, dto: RecordPaymentDto, orgId: string): Promise<Invoice>` | yes | public |  | 73 |

## Class `InvoicesController`

Source line 102 in `src/modules/invoices/invoices.module.ts` (123 lines in file).

**Decorators**: `@ApiTags('Invoices')`, `@Controller('invoices')`

**Constructor dependencies**: `InvoicesService`

**Routes** (base path: `/api/v1/invoices`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/invoices` | `findAll` | authenticated (JWT) | `(user: CurrentUserData)` | `Promise<Invoice[]>` | 107 |
| POST | `/api/v1/invoices/from-order/:orderId` | `createFromOrder` | authenticated (JWT) | `(user: CurrentUserData, orderId: string)` | `Promise<Invoice>` | 110 |
| POST | `/api/v1/invoices/:id/payments` | `recordPayment` | authenticated (JWT) | `(user: CurrentUserData, id: string, dto: RecordPaymentDto)` | `Promise<Invoice>` | 113 |

## Class `InvoicesModule`

Source line 118 in `src/modules/invoices/invoices.module.ts` (123 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ controllers: [InvoicesController], providers: [InvoicesService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
