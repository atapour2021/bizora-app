# main.ts (Bootstrap)

[Documentation index](./README.md)

- **Kind**: bootstrap
- **Source**: [`src/main.ts`](../../src/main.ts) (92 lines)

## Purpose

Nest bootstrap file. Creates the application, enforces production JWT secrets, adds security headers, CORS, JSON/static uploads, global validation, global exception filter, prefix `api/v1`, Swagger `/api/docs`, and starts listening.

## Notes

- ValidationPipe uses `whitelist: true`, `transform: true`, `forbidNonWhitelisted: true`. Extra request fields cause HTTP 400.
- Port is `process.env.PORT || 3000`, host default `0.0.0.0`; the frontend dev proxy expects port `3001`.
- Swagger is on unless `NODE_ENV=production` and `ENABLE_SWAGGER` is not `true`.
- Static `/uploads/` serves `uploads/` from the process working directory; `mkdirSync` runs at startup.
- Production fails fast if JWT access/refresh secrets are shorter than 32 characters or equal the dev defaults.

## Structure

**Exported functions**

| Function | Signature | Async |
|---|---|---|
| `bootstrap` | `(): Promise<void>` | yes |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
