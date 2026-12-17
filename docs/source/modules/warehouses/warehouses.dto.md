# CreateWarehouseDto

[Documentation index](../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/warehouses/warehouses.module.ts`](../../../../src/modules/warehouses/warehouses.module.ts) (61 lines)
- **Classes covered**: `CreateWarehouseDto`

## Purpose

Request DTO: required name, location, manager, and capacity percent between 0 and 100.

## Structure

## Class `CreateWarehouseDto`

Source line 10 in `src/modules/warehouses/warehouses.module.ts` (61 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `name` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `location` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `manager` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `capacityPercent` | `number` | `@ApiProperty()` `@IsInt()` `@Min(0)` `@Max(100)` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
