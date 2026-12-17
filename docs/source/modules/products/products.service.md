# ProductsService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/products/products.service.ts`](../../../../src/modules/products/products.service.ts) (54 lines)

## Purpose

Org-scoped product CRUD. Enforces SKU uniqueness per organization on create and update (Conflict 409), supports search on name/SKU, and hard deletes products.

## Notes

- Uniqueness is application-level only (no DB unique index).
- Deleting a product does not affect existing orders/invoices which keep snapshots; COGS fallback uses 70% of unit price.

## Structure

## Class `ProductsService`

Source line 7 in `src/modules/products/products.service.ts` (54 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Product>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `findAll` | `(orgId: string, search?: string): Promise<Product[]>` | no | public |  | 13 |
| `findOne` | `(id: string, orgId: string): Promise<Product>` | yes | public |  | 26 |
| `create` | `(dto: CreateProductDto, orgId: string): Promise<Product>` | yes | public |  | 32 |
| `update` | `(id: string, dto: UpdateProductDto, orgId: string): Promise<Product>` | yes | public |  | 38 |
| `remove` | `(id: string, orgId: string): Promise<{ deleted: boolean }>` | yes | public |  | 48 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
