# CurrentUser decorator

[Documentation index](../../README.md)

- **Kind**: decorator
- **Source**: [`src/common/decorators/current-user.decorator.ts`](../../../../src/common/decorators/current-user.decorator.ts) (17 lines)

## Purpose

Custom parameter decorator `@CurrentUser()` that returns `request.user` populated by `JwtStrategy` (fields: `userId`, `orgId`, `role`, `email`, `fullName`).

## Notes

- Controllers use the `CurrentUserData` interface for org-scoped queries.
- For self-registered users, `orgId` equals the user id.

## Structure

**Exported values**

- `CurrentUser = createParamDecorator( (_data: unknown, ctx: ExecutionContext): CurrentUserData => { const req = ctx.switchToHttp().getRequest<{ user?: CurrentU...`

**Interface `CurrentUserData`**

| Field | Type | Optional |
|---|---|---|
| `userId` | `string` | no |
| `orgId` | `string` | no |
| `role` | `string` | no |
| `email` | `string` | no |
| `fullName` | `string` | no |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
