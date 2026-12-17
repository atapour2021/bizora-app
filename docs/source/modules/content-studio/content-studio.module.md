# ContentStudioModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/content-studio/content-studio.module.ts`](../../../../src/modules/content-studio/content-studio.module.ts) (234 lines)

## Purpose

Feature module with `ContentStudioController`, `ContentStudioService`, DTOs, and `ContentRecord` entity. Generates Persian marketing text, images, videos, and bundles with AI plus deterministic fallbacks.

## Notes

- Plan feature flag `contentStudio` is not enforced by this module; only AI quota checks are used.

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

## Class `ContentStudioService`

Source line 46 in `src/modules/content-studio/content-studio.module.ts` (234 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<ContentRecord>`, `Repository<Product>`, `AiGatewayService`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `findHistory` | `(orgId: string): Promise<ContentRecord[]>` | no | public |  | 54 |
| `generate` | `(dto: GenerateContentDto, orgId: string): Promise<ContentRecord>` | yes | public |  | 58 |
| `generateImage` | `(dto: GenerateImageDto, orgId: string)` | yes | public |  | 111 |
| `generateBundle` | `(dto: GenerateBundleDto, orgId: string)` | yes | public |  | 123 |
| `update` | `(id: string, dto: UpdateContentDto, orgId: string): Promise<ContentRecord>` | yes | public |  | 167 |
| `remove` | `(id: string, orgId: string): Promise<{ deleted: boolean }>` | yes | public |  | 175 |

## Class `ContentStudioController`

Source line 182 in `src/modules/content-studio/content-studio.module.ts` (234 lines in file).

**Decorators**: `@ApiTags('Content Studio')`, `@Controller('content-studio')`

**Constructor dependencies**: `ContentStudioService`, `SubscriptionsService`

**Routes** (base path: `/api/v1/content-studio`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/content-studio/history` | `findHistory` | authenticated (JWT) | `(user: CurrentUserData)` | `Promise<ContentRecord[]>` | 190 |
| POST | `/api/v1/content-studio/generate` | `generate` | authenticated (JWT) | `(user: CurrentUserData, dto: GenerateContentDto)` | `Promise<ContentRecord>` | 194 |
| POST | `/api/v1/content-studio/generate-image` | `generateImage` | authenticated (JWT) | `(user: CurrentUserData, dto: GenerateImageDto)` | `` | 202 |
| POST | `/api/v1/content-studio/generate-bundle` | `generateBundle` | authenticated (JWT) | `(user: CurrentUserData, dto: GenerateBundleDto)` | `` | 210 |
| PATCH | `/api/v1/content-studio/:id` | `update` | authenticated (JWT) | `(user: CurrentUserData, id: string, dto: UpdateContentDto)` | `Promise<ContentRecord>` | 219 |
| DELETE | `/api/v1/content-studio/:id` | `remove` | authenticated (JWT) | `(user: CurrentUserData, id: string)` | `Promise<{ deleted: boolean }>` | 224 |

## Class `ContentStudioModule`

Source line 229 in `src/modules/content-studio/content-studio.module.ts` (234 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ controllers: [ContentStudioController], providers: [ContentStudioService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
