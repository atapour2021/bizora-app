# CustomersController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/customers/customers.controller.ts`](../../../../src/modules/customers/customers.controller.ts) (57 lines)

## Purpose

CRUD controller for `/customers`: list with optional `search` and `type` query filters, get by id, create, update, prepend note (`POST /:id/notes`), and delete (`@Roles("admin","manager")`).

## Notes

- Create uses strict `CreateCustomerDto`; the frontend currently posts extra `status` and `notes` fields and gets 400 (PROJECT_STATUS P1-1).

## Structure

## Class `CustomersController`

Source line 9 in `src/modules/customers/customers.controller.ts` (57 lines in file).

**Decorators**: `@ApiTags('Customers')`, `@Controller('customers')`

**Constructor dependencies**: `CustomersService`

**Routes** (base path: `/api/v1/customers`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/customers` | `findAll` | authenticated (JWT) | `(user: CurrentUserData, search?: string, type?: string)` | `Promise<Customer[]>` | 14 |
| GET | `/api/v1/customers/:id` | `findOne` | authenticated (JWT) | `(user: CurrentUserData, id: string)` | `Promise<Customer>` | 23 |
| POST | `/api/v1/customers` | `create` | authenticated (JWT) | `(user: CurrentUserData, dto: CreateCustomerDto)` | `Promise<Customer>` | 28 |
| PATCH | `/api/v1/customers/:id` | `update` | authenticated (JWT) | `(user: CurrentUserData, id: string, dto: UpdateCustomerDto)` | `Promise<Customer>` | 33 |
| POST | `/api/v1/customers/:id/notes` | `addNote` | authenticated (JWT) | `(user: CurrentUserData, id: string, dto: AddCustomerNoteDto)` | `Promise<Customer>` | 42 |
| DELETE | `/api/v1/customers/:id` | `remove` | `@Roles('admin', 'manager')` | `(user: CurrentUserData, id: string)` | `Promise<{ deleted: boolean }>` | 51 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
