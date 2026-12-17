# AuthController

[Documentation index](../../README.md)

- **Kind**: controller
- **Source**: [`src/modules/auth/auth.controller.ts`](../../../../src/modules/auth/auth.controller.ts) (44 lines)

## Purpose

Public auth controller (`@Public()` at class level): `POST /auth/login`, `/register`, `/refresh`, `/logout`, `/forgot-password`.

## Notes

- `forgot-password` always throws 501 NotImplemented with a Persian message; it checks only whether `SMTP_HOST` or `RESEND_API_KEY` is present.
- Requests are rate limited as auth paths (20/min).

## Structure

## Class `AuthController`

Source line 7 in `src/modules/auth/auth.controller.ts` (44 lines in file).

**Decorators**: `@ApiTags('Auth')`, `@Public()`, `@Controller('auth')`

**Constructor dependencies**: `AuthService`

**Routes** (base path: `/api/v1/auth`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| POST | `/api/v1/auth/login` | `login` | authenticated (JWT) | `(dto: LoginDto)` | `Promise<AuthResponse>` | 13 |
| POST | `/api/v1/auth/register` | `register` | authenticated (JWT) | `(dto: RegisterDto)` | `Promise<AuthResponse>` | 18 |
| POST | `/api/v1/auth/refresh` | `refresh` | authenticated (JWT) | `(dto: RefreshTokenDto)` | `Promise<AuthResponse>` | 23 |
| POST | `/api/v1/auth/logout` | `logout` | authenticated (JWT) | `(dto: RefreshTokenDto)` | `Promise<{ success: boolean }>` | 28 |
| POST | `/api/v1/auth/forgot-password` | `forgotPassword` | authenticated (JWT) | `()` | `never` | 33 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
