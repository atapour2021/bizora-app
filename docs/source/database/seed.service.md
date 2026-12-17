# SeedService

[Documentation index](../README.md)

- **Kind**: service
- **Source**: [`src/database/seed.service.ts`](../../../src/database/seed.service.ts) (435 lines)

## Purpose

Idempotent seed logic run in `onApplicationBootstrap`: creates roles, bootstrap admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD` or dev defaults, demo data in non-production, and organization-id backfills.

## Notes

- Demo data includes customers, products, warehouses, orders, quotations, invoices, and notifications for the demo user.
- Backfill logic is hardcoded to the demo admin email (see PROJECT_STATUS P2-15).
- Seed orders set timeline `date`, so seeded data hides the P0 timeline bug.

## Structure

## Class `SeedService`

Source line 20 in `src/database/seed.service.ts` (435 lines in file).

**Decorators**: `@Injectable()`

**Inheritance**: `implements OnApplicationBootstrap`

**Constructor dependencies**: `ConfigService`, `UsersService`, `Repository<Customer>`, `Repository<ProductCategory>`, `Repository<Product>`, `Repository<Warehouse>`, `Repository<StockMovement>`, `Repository<Order>`, `Repository<Quotation>`, `Repository<Invoice>`, `Repository<Notification>`, `Repository<NotificationPreference>`, `Repository<BusinessProfile>`, `Repository<BusinessSetting>`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `logger` | `` |  | `new Logger(SeedService.name)` |

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `onApplicationBootstrap` | `(): Promise<void>` | yes | public |  | 41 |
| `seedBootstrapAdmin` | `(): Promise<void>` | yes | private/protected |  | 59 |
| `backfillOrgIds` | `(): Promise<void>` | yes | private/protected |  | 78 |
| `seedUsers` | `(): Promise<void>` | yes | private/protected |  | 105 |
| `seedSettings` | `(): Promise<void>` | yes | private/protected |  | 121 |
| `seedCustomers` | `(): Promise<void>` | yes | private/protected |  | 133 |
| `seedProductsAndWarehouses` | `(): Promise<void>` | yes | private/protected |  | 190 |
| `seedOrdersQuotationsInvoices` | `(): Promise<void>` | yes | private/protected |  | 289 |
| `seedNotifications` | `(): Promise<void>` | yes | private/protected |  | 415 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
