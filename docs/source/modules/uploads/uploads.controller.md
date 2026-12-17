# UploadsController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/uploads/uploads.module.ts`](../../../../src/modules/uploads/uploads.module.ts) (72 lines)
- **Classes covered**: `UploadsController`

## Purpose

`POST /uploads/image` accepts multipart field `file`, validates MIME type and size, names files `<timestamp>-<random>.<ext>` based on MIME, and returns `{url: "/uploads/<filename>", filename}`.

## Notes

- Missing file returns 400. Client-side uploader accepts any `image/*` with a 5 MB check, so some files rejected by the server (for example SVG) fail only on submit.

## Structure

## Class `UploadsController`

Source line 25 in `src/modules/uploads/uploads.module.ts` (72 lines in file).

**Decorators**: `@ApiTags('Uploads')`, `@Controller('uploads')`

**Routes** (base path: `/api/v1/uploads`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| POST | `/api/v1/uploads/image` | `uploadImage` | authenticated (JWT) | `(file?: { filename: string })` | `{ url: string; filename: string }` | 28 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
