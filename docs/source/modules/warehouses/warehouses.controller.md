# WarehousesController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/warehouses/warehouses.module.ts`](../../../../src/modules/warehouses/warehouses.module.ts) (61 lines)
- **Classes covered**: `WarehousesController`

## Purpose

`GET /warehouses` lists org warehouses. `POST /warehouses` checks the plan warehouse cap (`assertCanCreateWarehouse`) then creates a warehouse.

## Notes

- Frontend uses only `GET /warehouses`; the store has an unused `addWarehouse` method.

## Structure

## Class `WarehousesController`

Source line 34 in `src/modules/warehouses/warehouses.module.ts` (61 lines in file).

**Decorators**: `@ApiTags('Warehouses')`, `@Controller('warehouses')`

**Constructor dependencies**: `WarehousesService`, `SubscriptionsService`

**Routes** (base path: `/api/v1/warehouses`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/warehouses` | `findAll` | authenticated (JWT) | `(user: CurrentUserData)` | `Promise<Warehouse[]>` | 42 |
| POST | `/api/v1/warehouses` | `create` | authenticated (JWT) | `(user: CurrentUserData, dto: CreateWarehouseDto)` | `Promise<Warehouse>` | 47 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
