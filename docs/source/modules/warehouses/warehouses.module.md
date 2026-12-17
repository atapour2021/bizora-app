# WarehousesModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/warehouses/warehouses.module.ts`](../../../../src/modules/warehouses/warehouses.module.ts) (61 lines)

## Purpose

Feature module with `WarehousesController`, `WarehousesService`, `CreateWarehouseDto`, and Warehouse repository. File includes all classes.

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

## Class `WarehousesService`

Source line 17 in `src/modules/warehouses/warehouses.module.ts` (61 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Warehouse>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `findAll` | `(orgId: string): Promise<Warehouse[]>` | no | public |  | 23 |
| `create` | `(dto: CreateWarehouseDto, orgId: string): Promise<Warehouse>` | yes | public |  | 27 |

## Class `WarehousesController`

Source line 34 in `src/modules/warehouses/warehouses.module.ts` (61 lines in file).

**Decorators**: `@ApiTags('Warehouses')`, `@Controller('warehouses')`

**Constructor dependencies**: `WarehousesService`, `SubscriptionsService`

**Routes** (base path: `/api/v1/warehouses`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/warehouses` | `findAll` | authenticated (JWT) | `(user: CurrentUserData)` | `Promise<Warehouse[]>` | 42 |
| POST | `/api/v1/warehouses` | `create` | authenticated (JWT) | `(user: CurrentUserData, dto: CreateWarehouseDto)` | `Promise<Warehouse>` | 47 |

## Class `WarehousesModule`

Source line 55 in `src/modules/warehouses/warehouses.module.ts` (61 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ controllers: [WarehousesController], providers: [WarehousesService], exports: [WarehousesService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
