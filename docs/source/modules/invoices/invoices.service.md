# InvoicesService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/invoices/invoices.module.ts`](../../../../src/modules/invoices/invoices.module.ts) (123 lines)
- **Classes covered**: `InvoicesService`

## Purpose

`createFromOrder` validates the order belongs to the org and is not cancelled, rejects duplicate invoices for the same order, builds invoice number `INV-xxxx` (random 4 digits), sets issue date today and due date +10 days, copies order total, items, and paid state. `recordPayment` validates remaining amount, inserts a Payment, and updates `paidAmount`, `paymentStatus`, and `status`.

## Notes

- P1: `recordPayment` is not wrapped in a transaction (read-modify-write race).
- P1: no unique constraint on invoice `orderId`; duplicate check is application-level only.
- Payments do not update `Order.paymentStatus`; invoice statuses `overdue` and `cancelled` are never set.
- Invoice line items do not carry line discounts or tax breakdown (description, quantity, unitPrice only).
- Invoice number has no collision check.

## Structure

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

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
