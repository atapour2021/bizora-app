# DatabaseModule

[Documentation index](../README.md)

- **Kind**: module
- **Source**: [`src/database/database.module.ts`](../../../src/database/database.module.ts) (95 lines)

## Purpose

Global TypeORM module. Registers SQLite via `better-sqlite3` using `DATABASE_PATH` or `data/bizora.sqlite`, `synchronize: true`, and exports `TypeOrmModule.forFeature(ALL_ENTITIES)` for all 30 entities.

## Notes

- `ALL_ENTITIES` lists every entity. A new entity must be added there.
- Runs `SeedService` on module init.
- No migrations exist; schema changes apply on restart.

## Structure

## Class `DatabaseModule`

Source line 72 in `src/database/database.module.ts` (95 lines in file).

**Decorators**: `@Global()`

**Module metadata**

```ts
{ imports: [ TypeOrmModule.forRootAsync({ inject: [ConfigService], useFactory: (config: ConfigService): TypeOrmModuleOptions => { const dbPath = config.get<string>('DATABASE_PATH', 'data/bizora.sqlite'); mkdirSync(dirname(dbPath), { recursive: true }); return { type: 'better-sqlite3', database: dbPath, entities: ALL_ENTITIES, synchronize: true, }; }, }), TypeOrmModule.forFeature(ALL_ENTITIES), UsersModule, ], providers: [SeedService], exports: [TypeOrmModule], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
