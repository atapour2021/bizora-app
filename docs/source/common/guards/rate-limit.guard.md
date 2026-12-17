# RateLimitGuard

[Documentation index](../../README.md)

- **Kind**: guard
- **Source**: [`src/common/guards/rate-limit.guard.ts`](../../../../src/common/guards/rate-limit.guard.ts) (60 lines)

## Purpose

In-memory fixed-window rate limiter (60 seconds). Allows 20 requests/minute on auth paths and 120 requests/minute otherwise. Bucket key is `ip:path`.

## Notes

- Exempt paths include the root path and `/health`; see source for the exact list.
- The key includes the exact path, so per-id endpoints get separate buckets.
- State is per process and is not shared across instances.

## Structure

**Interface `Bucket`**

| Field | Type | Optional |
|---|---|---|
| `count` | `number` | no |
| `resetAt` | `number` | no |

## Class `RateLimitGuard`

Source line 15 in `src/common/guards/rate-limit.guard.ts` (60 lines in file).

**Decorators**: `@Injectable()`

**Inheritance**: `implements CanActivate`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `buckets` | `` |  | `new Map<string, Bucket>()` |
| `windowMs` | `` |  | `60_000` |
| `maxAuthRequests` | `` |  | `20` |
| `maxRequests` | `` |  | `120` |
| `lastCleanup` | `` |  | `Date.now()` |

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `canActivate` | `(context: ExecutionContext): boolean` | no | public |  | 23 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
