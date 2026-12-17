# Customer DTOs

[Documentation index](../../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/customers/dto/customers.dto.ts`](../../../../../src/modules/customers/dto/customers.dto.ts) (26 lines)

## Purpose

CreateCustomerDto, UpdateCustomerDto (partial), and AddCustomerNoteDto (`note` string). Fields are validated with class-validator and documented with Swagger.

## Structure

## Class `CreateCustomerDto`

Source line 4 in `src/modules/customers/dto/customers.dto.ts` (26 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `name` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `phone` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `email` | `string` | `@ApiProperty()` `@IsEmail()` | `` |
| `company` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `address` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `type` | `'vip' \| 'regular' \| 'new' \| 'wholesale' \| 'inactive'` | `@ApiPropertyOptional()` `@IsOptional()` `@IsIn(['vip', 'regular', 'new', 'wholesale', 'inactive'])` | `` |

## Class `UpdateCustomerDto`

Source line 13 in `src/modules/customers/dto/customers.dto.ts` (26 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `name` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `phone` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `email` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsEmail()` | `` |
| `company` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `address` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `type` | `'vip' \| 'regular' \| 'new' \| 'wholesale' \| 'inactive'` | `@ApiPropertyOptional()` `@IsOptional()` `@IsIn(['vip', 'regular', 'new', 'wholesale', 'inactive'])` | `` |
| `status` | `'active' \| 'inactive'` | `@ApiPropertyOptional()` `@IsOptional()` `@IsIn(['active', 'inactive'])` | `` |

## Class `AddCustomerNoteDto`

Source line 23 in `src/modules/customers/dto/customers.dto.ts` (26 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `note` | `string` | `@ApiProperty()` `@IsString()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
