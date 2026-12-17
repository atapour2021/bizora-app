# PaginationQueryDto

[Documentation index](../../README.md)

- **Kind**: dto
- **Source**: [`src/common/dto/pagination-query.dto.ts`](../../../../src/common/dto/pagination-query.dto.ts) (26 lines)

## Purpose

Shared pagination/filter query DTO (`page`, `limit`, `search` with validation).

## Notes

- Not used by any controller. List endpoints return full arrays without pagination.

## Structure

## Class `PaginationQueryDto`

Source line 5 in `src/common/dto/pagination-query.dto.ts` (26 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `page` | `` | `@ApiPropertyOptional({ default: 1 })` `@IsOptional()` `@Type(() => Number)` `@IsInt()` `@Min(1)` | `1` |
| `limit` | `` | `@ApiPropertyOptional({ default: 50 })` `@IsOptional()` `@Type(() => Number)` `@IsInt()` `@Min(1)` `@Max(200)` | `50` |
| `search` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
