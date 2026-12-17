# JwtAuthGuard

[Documentation index](../../../README.md)

- **Kind**: guard
- **Source**: [`src/modules/auth/guards/jwt-auth.guard.ts`](../../../../../src/modules/auth/guards/jwt-auth.guard.ts) (23 lines)

## Purpose

Global authentication guard extending `AuthGuard("jwt")`. Skips routes marked `@Public()`; otherwise requires a valid Bearer access token via `JwtStrategy`.

## Notes

- Registered as `APP_GUARD` after `RateLimitGuard` and before `RolesGuard`.

## Structure

## Class `JwtAuthGuard`

Source line 6 in `src/modules/auth/guards/jwt-auth.guard.ts` (23 lines in file).

**Decorators**: `@Injectable()`

**Inheritance**: `extends AuthGuard('jwt')`

**Constructor dependencies**: `Reflector`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `canActivate` | `(context: ExecutionContext)` | no | public |  | 12 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
