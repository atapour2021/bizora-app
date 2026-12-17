# WarehousesService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/warehouses/warehouses.module.ts`](../../../../src/modules/warehouses/warehouses.module.ts) (61 lines)
- **Classes covered**: `WarehousesService`

## Purpose

Org-scoped warehouse list (createdAt ascending) and create with duplicate-name check per org (409). Warehouses are metadata and are not linked to stock movements or product stock buckets.

## Notes

- Uniqueness is application-level only.

## Structure

## Class `WarehousesService`

Source line 17 in `src/modules/warehouses/warehouses.module.ts` (61 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Warehouse>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `findAll` | `(orgId: string): Promise<Warehouse[]>` | no | public |  | 23 |
| `create` | `(dto: CreateWarehouseDto, orgId: string): Promise<Warehouse>` | yes | public |  | 27 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
