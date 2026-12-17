# AuthService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/auth/auth.service.ts`](../../../../src/modules/auth/auth.service.ts) (167 lines)

## Purpose

Implements login (email + bcrypt compare), register (email conflict check, bcrypt hash rounds 10, creates user with default manager role, new orgId equals user id), refresh token rotation, logout revocation, and token issuing.

## Notes

- Access token payload: `{sub, email, role, orgId, fullName}` signed with `JWT_ACCESS_SECRET` (dev default exists) and `JWT_ACCESS_EXPIRES_IN` (default `15m`).
- Refresh tokens are 48 random bytes hex; only the SHA-256 hash is stored in `refresh_tokens` with expiry parsed from `JWT_REFRESH_EXPIRES_IN` (default `7d`).
- Reuse of a revoked refresh token revokes all active tokens for that user. The used token is revoked before a new one is issued. Expired tokens older than 24 hours are deleted.
- `JWT_REFRESH_SECRET` is not used here (only validated at startup in production).
- Auth response user object includes `organizationId`; the frontend model omits it.

## Structure

**Interface `AuthResponse`**

| Field | Type | Optional |
|---|---|---|
| `accessToken` | `string` | no |
| `refreshToken` | `string` | no |
| `user` | `{ id: string; fullName: string; email: string; businessName?: string; role: string; organizationId?: string; }` | no |

## Class `AuthService`

Source line 25 in `src/modules/auth/auth.service.ts` (167 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `UsersService`, `JwtService`, `ConfigService`, `Repository<RefreshToken>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `login` | `(dto: LoginDto): Promise<AuthResponse>` | yes | public |  | 34 |
| `register` | `(dto: RegisterDto): Promise<AuthResponse>` | yes | public |  | 49 |
| `refresh` | `(rawToken: string): Promise<AuthResponse>` | yes | public |  | 71 |
| `logout` | `(rawToken: string): Promise<{ success: boolean }>` | yes | public |  | 113 |
| `issueTokens` | `(userId: string, email: string, fullName: string, businessName: string \| undefined, role: string, organizationId: string): Promise<AuthResponse>` | yes | private/protected |  | 119 |
| `hashToken` | `(token: string): string` | no | private/protected |  | 154 |
| `parseDurationMs` | `(value: string, fallbackMs: number): number` | no | private/protected |  | 158 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
