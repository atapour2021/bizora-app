# UsersService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/users/users.service.ts`](../../../../src/modules/users/users.service.ts) (62 lines)

## Purpose

User and role persistence: lookup by email with password hash and role relation, lookup by id, list all users, ensure role exists, and create user.

## Notes

- `createUser` defaults role name to `manager` (display name مدیر فروشگاه); `admin` gets نمایش مدیر کل. All self-registered users therefore become managers.
- Email is lowercased on create. If `organizationId` is empty, it is set to the new user id (single-user organization).
- `findAll` has no org filtering; used by admin billing reports.
- No user management endpoints (invite, change role, deactivate) exist.

## Structure

## Class `UsersService`

Source line 7 in `src/modules/users/users.service.ts` (62 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<User>`, `Repository<Role>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `findByEmailWithPassword` | `(email: string): Promise<User \| null>` | yes | public |  | 14 |
| `findById` | `(id: string): Promise<User \| null>` | yes | public |  | 23 |
| `findAll` | `(): Promise<User[]>` | yes | public |  | 27 |
| `ensureRole` | `(name: string, displayName: string): Promise<Role>` | yes | public |  | 31 |
| `createUser` | `(params: { fullName: string; email: string; passwordHash: string; businessName?: string; roleName?: string; }): Promise<User>` | yes | public |  | 37 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
