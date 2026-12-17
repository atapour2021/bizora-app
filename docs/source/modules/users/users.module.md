# UsersModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/users/users.module.ts`](../../../../src/modules/users/users.module.ts) (13 lines)

## Purpose

Provides and exports `UsersService`; registers User/Role repositories. Has no controller.

## Structure

## Class `UsersModule`

Source line 7 in `src/modules/users/users.module.ts` (13 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ imports: [TypeOrmModule.forFeature([User, Role])], providers: [UsersService], exports: [UsersService, TypeOrmModule], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
