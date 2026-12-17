# InventoryService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/inventory/inventory.service.ts`](../../../../src/modules/inventory/inventory.service.ts) (69 lines)

## Purpose

`findMovements` reads org movements newest first. `adjustStock` runs a transaction: checks product in org, computes selected bucket (`central`/`store`/`other`) plus delta, blocks negative stock unless settings allow it, saves product, and inserts a `StockMovement` of type `in` or `out` with a fa-IR formatted date and the acting user name.

## Notes

- Warehouse labels: central = انبار مرکزی, store = انبار فروشگاه, other = انبار غرب.
- Stock lives on Product counters; the `stocks` table and Warehouse records are not linked to this logic.
- Movement date uses `Intl.DateTimeFormat("fa-IR")`, different from `toJalaliDate` used elsewhere.

## Structure

## Class `InventoryService`

Source line 9 in `src/modules/inventory/inventory.service.ts` (69 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `DataSource`, `Repository<Product>`, `Repository<StockMovement>`, `Repository<BusinessSetting>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `findMovements` | `(orgId: string): Promise<StockMovement[]>` | no | public |  | 18 |
| `adjustStock` | `(dto: AdjustStockDto, orgId: string, userName): Promise<Product>` | yes | public |  | 22 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
