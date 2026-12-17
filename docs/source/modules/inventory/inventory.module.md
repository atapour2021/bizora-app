# InventoryModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/inventory/inventory.module.ts`](../../../../src/modules/inventory/inventory.module.ts) (33 lines)

## Purpose

Feature module with `InventoryController`, `InventoryService`, `AdjustStockDto`, and stock movement entities.

## Structure

## Class `InventoryController`

Source line 10 in `src/modules/inventory/inventory.module.ts` (33 lines in file).

**Decorators**: `@ApiTags('Inventory')`, `@Controller('inventory')`

**Constructor dependencies**: `InventoryService`

**Routes** (base path: `/api/v1/inventory`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/inventory/movements` | `findMovements` | authenticated (JWT) | `(user: CurrentUserData)` | `Promise<StockMovement[]>` | 15 |
| POST | `/api/v1/inventory/adjust` | `adjust` | `@Roles('admin', 'manager')` | `(user: CurrentUserData, dto: AdjustStockDto)` | `Promise<Product>` | 20 |

## Class `InventoryModule`

Source line 27 in `src/modules/inventory/inventory.module.ts` (33 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ controllers: [InventoryController], providers: [InventoryService], exports: [InventoryService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
