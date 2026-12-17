# Content Studio DTOs

[Documentation index](../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/content-studio/content-studio.module.ts`](../../../../src/modules/content-studio/content-studio.module.ts) (234 lines)
- **Classes covered**: `GenerateContentDto`, `GenerateImageDto`, `GenerateBundleDto`, `UpdateContentDto`

## Purpose

Request DTOs for text generation, image generation, bundle generation (`mode` in text/image/video/text_image), and editing title/body.

## Structure

## Class `GenerateContentDto`

Source line 12 in `src/modules/content-studio/content-studio.module.ts` (234 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `type` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `productId` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `topic` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `tone` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `targetAudience` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `campaignGoal` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `keywords` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `additionalInstructions` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

## Class `GenerateImageDto`

Source line 23 in `src/modules/content-studio/content-studio.module.ts` (234 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `productId` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `prompt` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

## Class `GenerateBundleDto`

Source line 28 in `src/modules/content-studio/content-studio.module.ts` (234 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `mode` | `'text' \| 'image' \| 'video' \| 'text_image'` | `@ApiProperty({ enum: ['text', 'image', 'video', 'text_image'] })` `@IsIn(['text', 'image', 'video', 'text_image'])` | `` |
| `productId` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `topic` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `description` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `campaignGoal` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `platform` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `tone` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

## Class `UpdateContentDto`

Source line 41 in `src/modules/content-studio/content-studio.module.ts` (234 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `title` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `body` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
