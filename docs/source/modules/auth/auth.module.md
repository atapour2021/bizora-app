# AuthModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/auth/auth.module.ts`](../../../../src/modules/auth/auth.module.ts) (23 lines)

## Purpose

Auth feature module. Imports `UsersModule`, `PassportModule`, an empty `JwtModule.register({})` (secrets are passed per sign call), and `RefreshToken` repository. Provides `AuthService` and `JwtStrategy`; exports `AuthService`.

## Structure

## Class `AuthModule`

Source line 11 in `src/modules/auth/auth.module.ts` (23 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ imports: [ UsersModule, PassportModule, JwtModule.register({}), TypeOrmModule.forFeature([RefreshToken]), ], controllers: [AuthController], providers: [AuthService, JwtStrategy], exports: [AuthService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
