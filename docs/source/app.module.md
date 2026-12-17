# AppModule

[Documentation index](./README.md)

- **Kind**: module
- **Source**: [`src/app.module.ts`](../../src/app.module.ts) (66 lines)

## Purpose

Root module. Imports config, database, AI, subscriptions, and all domain modules. Registers global guards in order: `RateLimitGuard`, `JwtAuthGuard`, `RolesGuard`.

## Notes

- Global guard order means rate limiting runs before authentication.
- AppController and HealthController are registered at root level.

## Structure

## Class `AppModule`

Source line 32 in `src/app.module.ts` (66 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ imports: [ ConfigModule.forRoot({ isGlobal: true }), DatabaseModule, AiModule, UsersModule, AuthModule, BusinessRulesModule, CustomersModule, ProductsModule, WarehousesModule, InventoryModule, OrdersModule, QuotationsModule, InvoicesModule, DashboardModule, AnalyticsModule, AssistantModule, ContentStudioModule, SettingsModule, NotificationsModule, AccountingModule, UploadsModule, SubscriptionsModule, ], controllers: [AppController, HealthController], providers: [ AppService, { provide: APP_GUARD, useClass: RateLimitGuard }, { provide: APP_GUARD, useClass: JwtAuthGuard }, { provide: APP_GUARD, useClass: RolesGuard }, ], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
