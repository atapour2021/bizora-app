# JwtStrategy

[Documentation index](../../../README.md)

- **Kind**: strategy
- **Source**: [`src/modules/auth/strategies/jwt.strategy.ts`](../../../../../src/modules/auth/strategies/jwt.strategy.ts) (34 lines)

## Purpose

Passport JWT strategy. Extracts the Bearer token, verifies it with `JWT_ACCESS_SECRET`, and maps the payload to `request.user` (`userId`, `orgId`, `role`, `email`, `fullName`).

## Structure

**Interface `JwtPayload`**

| Field | Type | Optional |
|---|---|---|
| `sub` | `string` | no |
| `email` | `string` | no |
| `role` | `string` | no |
| `orgId` | `string` | yes |
| `fullName` | `string` | yes |

## Class `JwtStrategy`

Source line 14 in `src/modules/auth/strategies/jwt.strategy.ts` (34 lines in file).

**Decorators**: `@Injectable()`

**Inheritance**: `extends PassportStrategy(Strategy)`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `validate` | `(payload: JwtPayload)` | no | public |  | 24 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
