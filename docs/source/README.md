# Bizora Backend — Per-File Documentation Index

One Markdown file for each backend module, controller, service, provider, DTO, entity, guard, decorator, strategy, utility, and configuration section. Structural sections (routes, methods, fields) are extracted from the TypeScript source. Source paths are relative to `bizora-app/`.

Total files: **120**.

[Back to main documentation index](../../../docs/README.md)

## Bootstrap & Root

| Document | Kind | Source file(s) |
|---|---|---|
| [main.ts (Bootstrap)](main.md) | bootstrap | `src/main.ts` |
| [AppModule](app.module.md) | module | `src/app.module.ts` |
| [AppController](app.controller.md) | controller | `src/app.controller.ts` |
| [AppService](app.service.md) | service | `src/app.service.ts` |
| [DatabaseModule](database/database.module.md) | module | `src/database/database.module.ts` |
| [SeedService](database/seed.service.md) | service | `src/database/seed.service.ts` |

## Common

| Document | Kind | Source file(s) |
|---|---|---|
| [CurrentUser decorator](common/decorators/current-user.decorator.md) | decorator | `src/common/decorators/current-user.decorator.ts` |
| [PaginationQueryDto](common/dto/pagination-query.dto.md) | dto | `src/common/dto/pagination-query.dto.ts` |
| [GlobalHttpExceptionFilter](common/filters/http-exception.filter.md) | filter | `src/common/filters/http-exception.filter.ts` |
| [RateLimitGuard](common/guards/rate-limit.guard.md) | guard | `src/common/guards/rate-limit.guard.ts` |
| [HealthController](common/health.controller.md) | controller | `src/common/health.controller.ts` |
| [jalali.util](common/utils/jalali.util.md) | util | `src/common/utils/jalali.util.ts` |
| [money.util](common/utils/money.util.md) | util | `src/common/utils/money.util.ts` |

## Configuration & Tests

| Document | Kind | Source file(s) |
|---|---|---|
| [Backend configuration files](sections/config.md) | config | `package.json`, `tsconfig.json` (+3) |
| [Backend tests](sections/tests.md) | test | `src/app.controller.spec.ts`, `src/common/utils/money.util.spec.ts` (+3) |

## Modules / Accounting

| Document | Kind | Source file(s) |
|---|---|---|
| [AccountingModule](modules/accounting/accounting.module.md) | module | `src/modules/accounting/accounting.module.ts` |
| [AccountingController](modules/accounting/accounting.controller.md) | controller | `src/modules/accounting/accounting.module.ts` |
| [AccountingService](modules/accounting/accounting.service.md) | service | `src/modules/accounting/accounting.module.ts` |
| [Accounting DTOs](modules/accounting/accounting.dto.md) | dto | `src/modules/accounting/accounting.module.ts` |

## Modules / AI

| Document | Kind | Source file(s) |
|---|---|---|
| [AiModule](modules/ai/ai.module.md) | module | `src/modules/ai/ai.module.ts` |
| [AiGatewayService](modules/ai/ai-gateway.service.md) | service | `src/modules/ai/ai-gateway.service.ts` |

## Modules / Analytics

| Document | Kind | Source file(s) |
|---|---|---|
| [AnalyticsModule](modules/analytics/analytics.module.md) | module | `src/modules/analytics/analytics.module.ts` |
| [AnalyticsController](modules/analytics/analytics.controller.md) | controller | `src/modules/analytics/analytics.module.ts` |
| [AnalyticsService](modules/analytics/analytics.service.md) | service | `src/modules/analytics/analytics.module.ts` |
| [Analytics DTOs](modules/analytics/analytics.dto.md) | dto | `src/modules/analytics/analytics.module.ts` |

## Modules / Assistant

| Document | Kind | Source file(s) |
|---|---|---|
| [AssistantModule](modules/assistant/assistant.module.md) | module | `src/modules/assistant/assistant.module.ts` |
| [AssistantController](modules/assistant/assistant.controller.md) | controller | `src/modules/assistant/assistant.module.ts` |
| [RuleBasedAssistantProvider](modules/assistant/rule-based-assistant.provider.md) | provider | `src/modules/assistant/assistant.module.ts` |
| [Assistant DTOs and interfaces](modules/assistant/assistant.dto.md) | dto | `src/modules/assistant/assistant.module.ts` |

## Modules / Auth

| Document | Kind | Source file(s) |
|---|---|---|
| [AuthModule](modules/auth/auth.module.md) | module | `src/modules/auth/auth.module.ts` |
| [AuthController](modules/auth/auth.controller.md) | controller | `src/modules/auth/auth.controller.ts` |
| [AuthService](modules/auth/auth.service.md) | service | `src/modules/auth/auth.service.ts` |
| [Auth DTOs](modules/auth/dto/auth.dto.md) | dto | `src/modules/auth/dto/auth.dto.ts` |
| [RefreshToken entity](modules/auth/entities/refresh-token.entity.md) | entity | `src/modules/auth/entities/refresh-token.entity.ts` |
| [Public decorator](modules/auth/decorators/public.decorator.md) | decorator | `src/modules/auth/decorators/public.decorator.ts` |
| [Roles decorator](modules/auth/decorators/roles.decorator.md) | decorator | `src/modules/auth/decorators/roles.decorator.ts` |
| [JwtAuthGuard](modules/auth/guards/jwt-auth.guard.md) | guard | `src/modules/auth/guards/jwt-auth.guard.ts` |
| [RolesGuard](modules/auth/guards/roles.guard.md) | guard | `src/modules/auth/guards/roles.guard.ts` |
| [JwtStrategy](modules/auth/strategies/jwt.strategy.md) | strategy | `src/modules/auth/strategies/jwt.strategy.ts` |

## Modules / Business Rules

| Document | Kind | Source file(s) |
|---|---|---|
| [BusinessRulesModule](modules/business-rules/business-rules.module.md) | module | `src/modules/business-rules/business-rules.module.ts` |
| [BusinessRulesService](modules/business-rules/business-rules.service.md) | service | `src/modules/business-rules/business-rules.module.ts` |

## Modules / Content Studio

| Document | Kind | Source file(s) |
|---|---|---|
| [ContentStudioModule](modules/content-studio/content-studio.module.md) | module | `src/modules/content-studio/content-studio.module.ts` |
| [ContentStudioController](modules/content-studio/content-studio.controller.md) | controller | `src/modules/content-studio/content-studio.module.ts` |
| [ContentStudioService](modules/content-studio/content-studio.service.md) | service | `src/modules/content-studio/content-studio.module.ts` |
| [Content Studio DTOs](modules/content-studio/content-studio.dto.md) | dto | `src/modules/content-studio/content-studio.module.ts` |
| [ContentRecord entity](modules/content-studio/entities/content-record.entity.md) | entity | `src/modules/content-studio/entities/content-record.entity.ts` |

## Modules / Customers

| Document | Kind | Source file(s) |
|---|---|---|
| [CustomersModule](modules/customers/customers.module.md) | module | `src/modules/customers/customers.module.ts` |
| [CustomersController](modules/customers/customers.controller.md) | controller | `src/modules/customers/customers.controller.ts` |
| [CustomersService](modules/customers/customers.service.md) | service | `src/modules/customers/customers.service.ts` |
| [Customer DTOs](modules/customers/dto/customers.dto.md) | dto | `src/modules/customers/dto/customers.dto.ts` |
| [Customer entity](modules/customers/entities/customer.entity.md) | entity | `src/modules/customers/entities/customer.entity.ts` |
| [CustomerAddress entity](modules/customers/entities/customer-address.entity.md) | entity | `src/modules/customers/entities/customer-address.entity.ts` |
| [CustomerContact entity](modules/customers/entities/customer-contact.entity.md) | entity | `src/modules/customers/entities/customer-contact.entity.ts` |

## Modules / Dashboard

| Document | Kind | Source file(s) |
|---|---|---|
| [DashboardModule](modules/dashboard/dashboard.module.md) | module | `src/modules/dashboard/dashboard.module.ts` |
| [DashboardController](modules/dashboard/dashboard.controller.md) | controller | `src/modules/dashboard/dashboard.module.ts` |
| [DashboardService](modules/dashboard/dashboard.service.md) | service | `src/modules/dashboard/dashboard.module.ts` |

## Modules / Inventory

| Document | Kind | Source file(s) |
|---|---|---|
| [InventoryModule](modules/inventory/inventory.module.md) | module | `src/modules/inventory/inventory.module.ts` |
| [InventoryController](modules/inventory/inventory.controller.md) | controller | `src/modules/inventory/inventory.module.ts` |
| [InventoryService](modules/inventory/inventory.service.md) | service | `src/modules/inventory/inventory.service.ts` |
| [AdjustStockDto](modules/inventory/dto/inventory.dto.md) | dto | `src/modules/inventory/dto/inventory.dto.ts` |
| [StockMovement entity](modules/inventory/entities/stock-movement.entity.md) | entity | `src/modules/inventory/entities/stock-movement.entity.ts` |
| [Stock entity](modules/inventory/entities/stock.entity.md) | entity | `src/modules/inventory/entities/stock.entity.ts` |

## Modules / Invoices

| Document | Kind | Source file(s) |
|---|---|---|
| [InvoicesModule](modules/invoices/invoices.module.md) | module | `src/modules/invoices/invoices.module.ts` |
| [InvoicesController](modules/invoices/invoices.controller.md) | controller | `src/modules/invoices/invoices.module.ts` |
| [InvoicesService](modules/invoices/invoices.service.md) | service | `src/modules/invoices/invoices.module.ts` |
| [Invoice DTOs](modules/invoices/invoices.dto.md) | dto | `src/modules/invoices/invoices.module.ts` |
| [Invoice entity](modules/invoices/entities/invoice.entity.md) | entity | `src/modules/invoices/entities/invoice.entity.ts` |
| [InvoiceItem entity](modules/invoices/entities/invoice-item.entity.md) | entity | `src/modules/invoices/entities/invoice-item.entity.ts` |
| [Payment entity](modules/invoices/entities/payment.entity.md) | entity | `src/modules/invoices/entities/payment.entity.ts` |

## Modules / Notifications

| Document | Kind | Source file(s) |
|---|---|---|
| [NotificationsModule](modules/notifications/notifications.module.md) | module | `src/modules/notifications/notifications.module.ts` |
| [NotificationsController](modules/notifications/notifications.controller.md) | controller | `src/modules/notifications/notifications.module.ts` |
| [NotificationsService](modules/notifications/notifications.service.md) | service | `src/modules/notifications/notifications.module.ts` |
| [Notification entity](modules/notifications/entities/notification.entity.md) | entity | `src/modules/notifications/entities/notification.entity.ts` |
| [NotificationPreference entity](modules/notifications/entities/notification-preference.entity.md) | entity | `src/modules/notifications/entities/notification-preference.entity.ts` |

## Modules / Orders

| Document | Kind | Source file(s) |
|---|---|---|
| [OrdersModule](modules/orders/orders.module.md) | module | `src/modules/orders/orders.module.ts` |
| [OrdersController](modules/orders/orders.controller.md) | controller | `src/modules/orders/orders.module.ts` |
| [OrdersService](modules/orders/orders.service.md) | service | `src/modules/orders/orders.service.ts` |
| [Order DTOs](modules/orders/dto/orders.dto.md) | dto | `src/modules/orders/dto/orders.dto.ts` |
| [Order entity](modules/orders/entities/order.entity.md) | entity | `src/modules/orders/entities/order.entity.ts` |
| [OrderItem entity](modules/orders/entities/order-item.entity.md) | entity | `src/modules/orders/entities/order-item.entity.ts` |
| [OrderTimeline entity](modules/orders/entities/order-timeline.entity.md) | entity | `src/modules/orders/entities/order-timeline.entity.ts` |

## Modules / Products

| Document | Kind | Source file(s) |
|---|---|---|
| [ProductsModule](modules/products/products.module.md) | module | `src/modules/products/products.module.ts` |
| [ProductsController](modules/products/products.controller.md) | controller | `src/modules/products/products.controller.ts` |
| [ProductsService](modules/products/products.service.md) | service | `src/modules/products/products.service.ts` |
| [Product DTOs](modules/products/dto/products.dto.md) | dto | `src/modules/products/dto/products.dto.ts` |
| [Product entity](modules/products/entities/product.entity.md) | entity | `src/modules/products/entities/product.entity.ts` |
| [ProductCategory entity](modules/products/entities/product-category.entity.md) | entity | `src/modules/products/entities/product-category.entity.ts` |
| [ProductVariant entity](modules/products/entities/product-variant.entity.md) | entity | `src/modules/products/entities/product-variant.entity.ts` |

## Modules / Quotations

| Document | Kind | Source file(s) |
|---|---|---|
| [QuotationsModule](modules/quotations/quotations.module.md) | module | `src/modules/quotations/quotations.module.ts` |
| [QuotationsController](modules/quotations/quotations.controller.md) | controller | `src/modules/quotations/quotations.module.ts` |
| [QuotationsService](modules/quotations/quotations.service.md) | service | `src/modules/quotations/quotations.module.ts` |
| [Quotation DTOs](modules/quotations/quotations.dto.md) | dto | `src/modules/quotations/quotations.module.ts` |
| [Quotation entity](modules/quotations/entities/quotation.entity.md) | entity | `src/modules/quotations/entities/quotation.entity.ts` |
| [QuotationItem entity](modules/quotations/entities/quotation-item.entity.md) | entity | `src/modules/quotations/entities/quotation-item.entity.ts` |

## Modules / Settings

| Document | Kind | Source file(s) |
|---|---|---|
| [SettingsModule](modules/settings/settings.module.md) | module | `src/modules/settings/settings.module.ts` |
| [SettingsController](modules/settings/settings.controller.md) | controller | `src/modules/settings/settings.module.ts` |
| [SettingsService](modules/settings/settings.service.md) | service | `src/modules/settings/settings.module.ts` |
| [UpdateSettingsDto](modules/settings/settings.dto.md) | dto | `src/modules/settings/settings.module.ts` |
| [BusinessProfile entity](modules/settings/entities/business-profile.entity.md) | entity | `src/modules/settings/entities/business-profile.entity.ts` |
| [BusinessSetting entity](modules/settings/entities/business-setting.entity.md) | entity | `src/modules/settings/entities/business-setting.entity.ts` |

## Modules / Subscriptions

| Document | Kind | Source file(s) |
|---|---|---|
| [SubscriptionsModule](modules/subscriptions/subscriptions.module.md) | module | `src/modules/subscriptions/subscriptions.module.ts` |
| [SubscriptionsController](modules/subscriptions/subscriptions.controller.md) | controller | `src/modules/subscriptions/subscriptions.module.ts` |
| [SubscriptionsService](modules/subscriptions/subscriptions.service.md) | service | `src/modules/subscriptions/subscriptions.module.ts` |
| [Subscription DTOs](modules/subscriptions/subscriptions.dto.md) | dto | `src/modules/subscriptions/subscriptions.module.ts` |
| [Plan entity](modules/subscriptions/entities/plan.entity.md) | entity | `src/modules/subscriptions/entities/plan.entity.ts` |
| [UserSubscription entity](modules/subscriptions/entities/user-subscription.entity.md) | entity | `src/modules/subscriptions/entities/user-subscription.entity.ts` |
| [Wallet entity](modules/subscriptions/entities/wallet.entity.md) | entity | `src/modules/subscriptions/entities/wallet.entity.ts` |
| [WalletTransaction entity](modules/subscriptions/entities/wallet-transaction.entity.md) | entity | `src/modules/subscriptions/entities/wallet-transaction.entity.ts` |
| [AiUsageLog entity](modules/subscriptions/entities/ai-usage-log.entity.md) | entity | `src/modules/subscriptions/entities/ai-usage-log.entity.ts` |

## Modules / Uploads

| Document | Kind | Source file(s) |
|---|---|---|
| [UploadsModule](modules/uploads/uploads.module.md) | module | `src/modules/uploads/uploads.module.ts` |
| [UploadsController](modules/uploads/uploads.controller.md) | controller | `src/modules/uploads/uploads.module.ts` |

## Modules / Users

| Document | Kind | Source file(s) |
|---|---|---|
| [UsersModule](modules/users/users.module.md) | module | `src/modules/users/users.module.ts` |
| [UsersService](modules/users/users.service.md) | service | `src/modules/users/users.service.ts` |
| [User entity](modules/users/entities/user.entity.md) | entity | `src/modules/users/entities/user.entity.ts` |
| [Role entity](modules/users/entities/role.entity.md) | entity | `src/modules/users/entities/role.entity.ts` |

## Modules / Warehouses

| Document | Kind | Source file(s) |
|---|---|---|
| [WarehousesModule](modules/warehouses/warehouses.module.md) | module | `src/modules/warehouses/warehouses.module.ts` |
| [WarehousesController](modules/warehouses/warehouses.controller.md) | controller | `src/modules/warehouses/warehouses.module.ts` |
| [WarehousesService](modules/warehouses/warehouses.service.md) | service | `src/modules/warehouses/warehouses.module.ts` |
| [CreateWarehouseDto](modules/warehouses/warehouses.dto.md) | dto | `src/modules/warehouses/warehouses.module.ts` |
| [Warehouse entity](modules/warehouses/entities/warehouse.entity.md) | entity | `src/modules/warehouses/entities/warehouse.entity.ts` |

See also [BACKEND_CODEBASE.md](../BACKEND_CODEBASE.md) for the consolidated reference, and [the main documentation index](../../../docs/README.md).
