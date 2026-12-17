# ProductsController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/products/products.controller.ts`](../../../../src/modules/products/products.controller.ts) (50 lines)

## Purpose

`/products` routes: list with optional `search` (name/SKU), get by id, create with plan product cap check (`assertCanCreateProduct`), update, delete (`@Roles("admin","manager")`).

## Notes

- Plan cap check loads all org products and compares count with the plan limit before create.

## Structure

## Class `ProductsController`

Source line 10 in `src/modules/products/products.controller.ts` (50 lines in file).

**Decorators**: `@ApiTags('Products')`, `@Controller('products')`

**Constructor dependencies**: `ProductsService`, `SubscriptionsService`

**Routes** (base path: `/api/v1/products`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/products` | `findAll` | authenticated (JWT) | `(user: CurrentUserData, search?: string)` | `Promise<Product[]>` | 18 |
| GET | `/api/v1/products/:id` | `findOne` | authenticated (JWT) | `(user: CurrentUserData, id: string)` | `Promise<Product>` | 23 |
| POST | `/api/v1/products` | `create` | authenticated (JWT) | `(user: CurrentUserData, dto: CreateProductDto)` | `Promise<Product>` | 28 |
| PATCH | `/api/v1/products/:id` | `update` | authenticated (JWT) | `(user: CurrentUserData, id: string, dto: UpdateProductDto)` | `Promise<Product>` | 35 |
| DELETE | `/api/v1/products/:id` | `remove` | `@Roles('admin', 'manager')` | `(user: CurrentUserData, id: string)` | `Promise<{ deleted: boolean }>` | 44 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
