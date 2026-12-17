# Auth DTOs

[Documentation index](../../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/auth/dto/auth.dto.ts`](../../../../../src/modules/auth/dto/auth.dto.ts) (40 lines)

## Purpose

LoginDto, RegisterDto, and RefreshTokenDto with class-validator rules. `LoginDto.identifier` is matched against email only.

## Structure

## Class `LoginDto`

Source line 4 in `src/modules/auth/dto/auth.dto.ts` (40 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `identifier` | `string` | `@ApiProperty({ example: 'sara@bizora.ai' })` `@IsString()` | `` |
| `password` | `string` | `@ApiProperty({ example: '123456' })` `@IsString()` `@MinLength(6)` | `` |

## Class `RegisterDto`

Source line 15 in `src/modules/auth/dto/auth.dto.ts` (40 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `fullName` | `string` | `@ApiProperty({ example: 'سارا محمدی' })` `@IsString()` | `` |
| `businessName` | `string` | `@ApiPropertyOptional({ example: 'فروشگاه دیجی‌آرتا' })` `@IsOptional()` `@IsString()` | `` |
| `email` | `string` | `@ApiProperty({ example: 'sara@bizora.ai' })` `@IsEmail()` | `` |
| `password` | `string` | `@ApiProperty({ minLength: 6 })` `@IsString()` `@MinLength(6)` | `` |

## Class `RefreshTokenDto`

Source line 35 in `src/modules/auth/dto/auth.dto.ts` (40 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `refreshToken` | `string` | `@ApiProperty()` `@IsString()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
