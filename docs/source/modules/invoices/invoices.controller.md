# InvoicesController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/invoices/invoices.module.ts`](../../../../src/modules/invoices/invoices.module.ts) (123 lines)
- **Classes covered**: `InvoicesController`

## Purpose

Routes: `GET /invoices` (org list), `POST /invoices/from-order/:orderId`, `POST /invoices/:id/payments` (record payment). No roles decorator on payment route; any authenticated user can record payments.

## Notes

- The payment endpoint has no frontend caller (no payment UI).

## Structure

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

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
