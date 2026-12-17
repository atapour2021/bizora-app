# UploadsModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/uploads/uploads.module.ts`](../../../../src/modules/uploads/uploads.module.ts) (72 lines)

## Purpose

Upload module with `UploadsController`. Stores product images on local disk in `uploads/` with a 5 MB limit and MIME allowlist (PNG, JPEG, WEBP, GIF).

## Notes

- `mkdirSync("uploads")` runs at module import time.
- No `@Roles` guard: any authenticated user can upload.
- Files are served publicly by `main.ts` at `/uploads/...` with no org isolation or cleanup.

## Structure

## Class `UploadsController`

Source line 25 in `src/modules/uploads/uploads.module.ts` (72 lines in file).

**Decorators**: `@ApiTags('Uploads')`, `@Controller('uploads')`

**Routes** (base path: `/api/v1/uploads`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| POST | `/api/v1/uploads/image` | `uploadImage` | authenticated (JWT) | `(file?: { filename: string })` | `{ url: string; filename: string }` | 28 |

## Class `UploadsModule`

Source line 68 in `src/modules/uploads/uploads.module.ts` (72 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ controllers: [UploadsController], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
