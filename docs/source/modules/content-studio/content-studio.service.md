# ContentStudioService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/content-studio/content-studio.module.ts`](../../../../src/modules/content-studio/content-studio.module.ts) (234 lines)
- **Classes covered**: `ContentStudioService`

## Purpose

Builds product/topic context, prompts `AiGatewayService.completeChat` for Persian marketing copy, saves a `ContentRecord`; builds studio image prompts for generated images; handles bundle modes text/image/text_image/video; supports org-scoped update and delete.

## Notes

- Text record fields: title `${type} برای ${subject}`, body from AI/fallback, hashtags `#بیزورا #فروش_هوشمند #<subject>`, fixed CTA.
- Image results are not saved to the database; video results (URL/storyboard) are also not saved.
- Video mode uses `generateVideo`; text mode in bundle ignores `tone` when calling generate? It passes tone default `حرفه‌ای و صمیمی`.
- Product lookup is always org-scoped; missing product falls back to topic text.

## Structure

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

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
