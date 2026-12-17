# RolesGuard

[Documentation index](../../../README.md)

- **Kind**: guard
- **Source**: [`src/modules/auth/guards/roles.guard.ts`](../../../../../src/modules/auth/guards/roles.guard.ts) (22 lines)

## Purpose

Global authorization guard. Reads `@Roles(...)` metadata and compares it with `request.user.role`; allows the request when no roles metadata exists.

## Notes

- Because registration gives every new user the `manager` role, every `@Roles("admin","manager")` route is available to all self-registered users.

## Structure

## Class `RolesGuard`

Source line 5 in `src/modules/auth/guards/roles.guard.ts` (22 lines in file).

**Decorators**: `@Injectable()`

**Inheritance**: `implements CanActivate`

**Constructor dependencies**: `Reflector`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `canActivate` | `(context: ExecutionContext): boolean` | no | public |  | 9 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
