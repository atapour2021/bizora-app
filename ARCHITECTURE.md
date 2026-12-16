# Bizora Backend Architecture & Database ER Diagram

## Modular Architecture
- `CommonModule`: Global exception filter, monetary decimal utilities (`roundToman`), pagination/query DTOs.
- `DatabaseModule`: SQLite + TypeORM configuration and idempotent initial seed service.
- `AuthModule` & `UsersModule`: JWT access/refresh token rotation, bcrypt password hashing, `User`, `Role`, `RefreshToken`.
- `BusinessRulesModule`: Deterministic rule engine for customer segmentation, insights generation, and threshold evaluation.
- Domain Modules: `CustomersModule`, `ProductsModule`, `WarehousesModule`, `InventoryModule`, `OrdersModule`, `QuotationsModule`, `InvoicesModule`, `DashboardModule`, `AnalyticsModule`, `AssistantModule`, `ContentStudioModule`, `SettingsModule`, `NotificationsModule`.

## Entity-Relationship Diagram

```mermaid
erDiagram
  Role ||--o{ User : has
  User ||--o{ RefreshToken : owns
  Customer ||--o{ CustomerAddress : has
  Customer ||--o{ CustomerContact : has
  Customer ||--o{ Order : places
  Customer ||--o{ Quotation : receives
  ProductCategory ||--o{ Product : categorizes
  Product ||--o{ ProductVariant : has
  Product ||--o{ Stock : tracked_in
  Warehouse ||--o{ Stock : stores
  Product ||--o{ StockMovement : moves
  Order ||--|{ OrderItem : contains
  Order ||--o{ OrderTimeline : logs
  Order ||--o| Invoice : generates
  Quotation ||--|{ QuotationItem : contains
  Invoice ||--|{ InvoiceItem : contains
  Invoice ||--o{ Payment : receives
```
