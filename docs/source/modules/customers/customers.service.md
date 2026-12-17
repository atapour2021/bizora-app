# CustomersService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/customers/customers.service.ts`](../../../../src/modules/customers/customers.service.ts) (64 lines)

## Purpose

Org-scoped customer persistence. `findAll` filters by name/phone/email search and type; `create` defaults type to `new`, status `active`, notes `[]`; `addNote` prepends to notes; delete is hard delete of the row only.

## Notes

- Orders store a customer snapshot (`customerId`/`customerName`), so deleting a customer leaves orders intact but without a customer record.
- No unique constraint on phone/email.

## Structure

## Class `CustomersService`

Source line 7 in `src/modules/customers/customers.service.ts` (64 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Customer>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `findAll` | `(orgId: string, search?: string, type?: string): Promise<Customer[]>` | no | public |  | 13 |
| `findOne` | `(id: string, orgId: string): Promise<Customer>` | yes | public |  | 29 |
| `create` | `(dto: CreateCustomerDto, orgId: string): Promise<Customer>` | no | public |  | 35 |
| `update` | `(id: string, dto: UpdateCustomerDto, orgId: string): Promise<Customer>` | yes | public |  | 46 |
| `addNote` | `(id: string, note: string, orgId: string): Promise<Customer>` | yes | public |  | 52 |
| `remove` | `(id: string, orgId: string): Promise<{ deleted: boolean }>` | yes | public |  | 58 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
