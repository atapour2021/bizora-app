# Bizora AI — Backend Codebase Documentation (`bizora-app`)

> Scope: actual implementation in `bizora-app/src` as of 2026-12-17. Everything below is verified from source code; incomplete or broken behavior is explicitly marked. No secrets are reproduced here.

---

## A. Backend Overview

### A.1 Purpose and architecture

`bizora-app` is a NestJS 11 REST API for **Bizora AI**, a Persian-language business management platform (sales, customers, products, inventory, quotations, invoices, accounting, analytics, AI assistant, content generation, subscriptions, wallets).

Architecture style:
- Modular NestJS monolith: one folder per domain under `src/modules/`.
- Several modules are single-file modules (`*.module.ts` containing controller + service + DTOs + module in one file): `accounting`, `analytics`, `assistant`, `content-studio`, `dashboard`, `invoices`, `notifications`, `orders`, `quotations`, `settings`, `subscriptions`, `uploads`, `warehouses`. Multi-file modules: `auth`, `users`, `customers`, `products`, `inventory`, `auth` guards/strategies, `ai`.
- TypeORM with SQLite (`better-sqlite3` driver), `synchronize: true` (no migrations).
- Multi-tenant by `orgId` field copied from the JWT payload onto business entities and used in every domain query.
- Auth: global `JwtAuthGuard` + `RolesGuard` + `RateLimitGuard` registered as `APP_GUARD` in `src/app.module.ts`. Public routes use `@Public()`.
- AI: `AiGatewayService` (global module) talks to any OpenAI-compatible REST API; every AI feature has a deterministic fallback so the platform works without an API key.
- Money: all amounts are integers in **Toman**; helpers in `src/common/utils/money.util.ts`.
- Billing/quota: per-user `UserSubscription`, `Wallet`, `WalletTransaction`, `AiUsageLog`; `SubscriptionsService` is exported from a `@Global()` module and called by products, warehouses, assistant, content studio, and accounting.

### A.2 Technology stack (from `bizora-app/package.json`)

| Area | Technology / version |
|---|---|
| Runtime | Node.js, TypeScript ^5.7.3 |
| Framework | `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express` ^11, `@nestjs/config` ^12, `@nestjs/swagger` ^11 |
| Auth | `@nestjs/jwt` ^12, `@nestjs/passport` ^12, `passport-jwt` ^4, `bcryptjs` ^3 |
| ORM / DB | `typeorm` ^1.1.4, `better-sqlite3` ^13.2.0 (`sqlite3` ^6 listed but driver used is `better-sqlite3`) |
| Validation | `class-validator` ^0.14.4, `class-transformer` ^0.5.1 |
| Upload | `multer` via `@nestjs/platform-express` `FileInterceptor` (`diskStorage`) |
| HTTP client | native `fetch` (Node 18+) in `AiGatewayService` |
| Tests | Jest 30 + `ts-jest` (unit), supertest (e2e) |

### A.3 Entry points and lifecycle

| File | Role |
|---|---|
| `src/main.ts` | Bootstrap: creates `NestExpressApplication`, prod JWT secret fail-fast, `trust proxy` when `TRUST_PROXY=true`, security headers, static `/uploads` from `<cwd>/uploads`, global prefix `api/v1`, CORS, global `ValidationPipe`, global exception filter, Swagger (`/api/docs`) unless production without `ENABLE_SWAGGER=true`, listens on `PORT` (default `3000`) and `HOST` (default `0.0.0.0`). |
| `src/app.module.ts` | Root module. Imports `ConfigModule.forRoot({ isGlobal: true })`, `DatabaseModule`, all domain modules, `AiModule`. Controllers: `AppController`, `HealthController`. Global guards: `RateLimitGuard`, `JwtAuthGuard`, `RolesGuard` (in this order). |
| `src/database/database.module.ts` | `@Global()` module. `TypeOrmModule.forRootAsync` builds DB path from `DATABASE_PATH` (default `data/bizora.sqlite`), creates parent directory, registers all 30 entities, `synchronize: true`. Imports `UsersModule`; provides `SeedService`; exports `TypeOrmModule`. |
| `src/database/seed.service.ts` | `OnApplicationBootstrap`: bootstrap admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD`; if `NODE_ENV=production` and `SEED_DEMO!=='true'` stops; otherwise seeds demo user `sara@bizora.ai` (password from code default, not documented here), backfills `orgId` for demo data, seeds default settings, customers, products/warehouses/movements, orders/quotations/invoices, notifications. All seed steps are guarded by "table count is 0" checks. |
| `src/modules/subscriptions/subscriptions.module.ts` | `SubscriptionsService.onModuleInit` seeds 3 plans (`starter`, `pro`, `enterprise`) if `plans` table is empty. |
| `src/modules/notifications/notifications.module.ts` | `NotificationsService.onModuleInit` runs `evaluateBusinessAlerts()` immediately and every 60 minutes via `setInterval`; interval cleared on module destroy. |

Lifecycle order effectively: TypeORM init → module init (plans seed, notification timer) → application bootstrap (demo/bootstrap seed) → HTTP listening.

### A.4 Global configuration

From `src/main.ts` and `src/app.module.ts`:

- **Prefix**: `app.setGlobalPrefix('api/v1')`. Every controller route lives under `/api/v1/...`. Swagger UI is at `/api/docs` (not under the prefix). Static files at `/uploads/...`.
- **ValidationPipe** (global): `whitelist: true`, `transform: true`, `forbidNonWhitelisted: true`. Unknown properties in any DTO-bound body/query produce `400`. Query params not declared with `@Query()` are not validated by DTOs (most controllers accept plain `@Query('name')` strings).
- **Exception filter** (`src/common/filters/http-exception.filter.ts`, `@Catch()`): all errors become `{ statusCode, timestamp, path, message }`. `message` is the `HttpException` response `message` (string or string[] from class-validator), else the raw `Error.message` for non-HTTP errors, else `'خطای داخلی سرور'`. 5xx errors are logged with stack.
- **Security headers middleware**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-XSS-Protection: 0`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`; `Strict-Transport-Security` added only when `NODE_ENV=production`. `x-powered-by` disabled.
- **CORS**: production → `origin` = comma-separated `CORS_ORIGIN` list (default `http://localhost:4200,http://127.0.0.1:4200`); non-production → `origin: true`. `credentials: true`; methods `GET, HEAD, PUT, PATCH, POST, DELETE, OPTIONS`; allowed headers `Content-Type, Authorization`.
- **Prod JWT fail-fast**: if `NODE_ENV=production`, both `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` must be ≥32 chars and not the dev defaults, otherwise `process.exit(1)`.
- **Swagger**: enabled when `NODE_ENV!=='production'` or `ENABLE_SWAGGER==='true'`; title "Bizora AI Backend API", Bearer auth.
- **Rate limit** (`src/common/guards/rate-limit.guard.ts`): in-memory `Map<ip:path, {count, resetAt}>`, 60s window, 20 requests/min for paths starting `/api/v1/auth` or `/auth`, otherwise 120/min. Key includes the full path (so each distinct `:id` URL has its own bucket). 429 message in Persian.
- **Auth guards**: `JwtAuthGuard` skips routes with `@Public()` on handler/class; otherwise requires Bearer access token via `passport-jwt` (`JWT_ACCESS_SECRET`, `ignoreExpiration: false`). `RolesGuard` checks `@Roles(...)` metadata against `req.user.role`; routes without `@Roles` are allowed for any authenticated role.

### A.5 Environment variables (names and purpose only)

| Variable | Purpose |
|---|---|
| `NODE_ENV` | `production` toggles prod JWT checks, CORS allowlist, HSTS, Swagger off, demo seeding off, wallet self-charge block. |
| `PORT` | HTTP port (default `3000`; `.env.example` uses `3001`; frontend dev proxy targets `3001`). |
| `HOST` | Bind address (default `0.0.0.0`; `.env.example` uses `127.0.0.1`). |
| `CORS_ORIGIN` | Comma-separated allowed origins in production. |
| `DATABASE_PATH` | SQLite file path (default `data/bizora.sqlite`). |
| `JWT_ACCESS_SECRET` | HS256 secret for access tokens (prod requires ≥32 chars, non-default). |
| `JWT_REFRESH_SECRET` | Validated in production, but **not used** anywhere else: refresh tokens are opaque random hex strings stored as SHA-256 hashes. |
| `JWT_ACCESS_EXPIRES_IN` | Access token TTL (default `15m`). |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL parsed by `parseDurationMs` (`s`/`m`/`h`/`d`; default `7d`). |
| `AI_API_KEY` | OpenAI-compatible API key; empty or `your-api-key-here` disables AI calls (fallback only). |
| `AI_API_URL` | Base URL of chat/image/video API (e.g. `https://api.openai.com/v1`). |
| `AI_CHAT_MODEL` | Explicit chat model override. |
| `AI_MODEL` | Fallback chat model (default `gpt-4o-mini`; if it contains `image`, chat resolves to `gpt-4o-mini`). |
| `AI_PREVIEW_MODEL` | Image model (code default `gpt-image-2`; `.env.example` shows `gpt-image-1`). |
| `AI_VIDEO_MODEL` | Video model (code default `sora-2`). |
| `AI_TIMEOUT_MS` | Chat request timeout (default `15000`). |
| `AI_PREVIEW_TIMEOUT_MS` | Image/video request timeout (default `60000`). |
| `SEED_DEMO` | `'true'` allows demo seeding even in production. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Bootstrap admin account created at startup if set and email not present. |
| `ENABLE_SWAGGER` | `'true'` enables Swagger in production. |
| `TRUST_PROXY` | `'true'` enables Express `trust proxy = 1`. |
| `ALLOW_MANUAL_WALLET_CHARGE` | `'true'` in non-production enables `POST /subscriptions/wallet/charge`. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `RESEND_API_KEY` | Checked only for presence by `POST /auth/forgot-password`; email sending is not implemented. |

---

## B. Complete Folder Structure

```
bizora-app/
├── .env.example                 # Template of environment variables (no secret values)
├── API_MAPPING.md               # Older frontend→backend mapping (partially outdated, see docs/API_INTEGRATION_MAP.md)
├── ARCHITECTURE.md              # Older architecture/ER summary (incomplete)
├── README.md                    # NestJS default starter readme
├── data/                        # SQLite files (bizora.sqlite at runtime)
├── dist/                        # Compiled JS output of `nest build`
├── uploads/                     # Runtime image uploads served at /uploads
├── test/app.e2e-spec.ts         # E2E test suite (see Testing)
└── src/
    ├── main.ts
    ├── app.module.ts
    ├── app.controller.ts / app.service.ts   # GET / → "Hello World!"
    ├── common/
    │   ├── decorators/current-user.decorator.ts   # @CurrentUser() → { userId, orgId, role, email, fullName }
    │   ├── dto/pagination-query.dto.ts             # Defined but NOT used by any controller
    │   ├── filters/http-exception.filter.ts        # Global error envelope
    │   ├── guards/rate-limit.guard.ts              # Global in-memory rate limiter
    │   ├── health.controller.ts                    # GET /health (public)
    │   └── utils/
    │       ├── jalali.util.ts                      # toJalaliDate() → fa-IR-u-ca-persian string
    │       ├── money.util.ts                       # toTomanInt, calcPercentageAmount, calcOrderTotals
    │       ├── money.util.spec.ts                  # 3 unit tests
    │       └── jalali.util.spec.ts                 # 1 unit test
    ├── database/
    │   ├── database.module.ts                      # SQLite TypeORM config + ALL_ENTITIES
    │   └── seed.service.ts                         # Idempotent demo/admin seeding and orgId backfill
    └── modules/
        ├── accounting/accounting.module.ts         # AccountingController/Service (derived financials + OCR)
        ├── ai/ai.module.ts, ai-gateway.service.ts  # Global OpenAI-compatible gateway + fallbacks
        ├── analytics/analytics.module.ts           # AnalyticsController/Service
        ├── assistant/assistant.module.ts           # AssistantController, RuleBasedAssistantProvider
        ├── auth/                                   # auth.controller/service/module, dto, entities, guards, strategies
        ├── business-rules/business-rules.module.ts # BusinessRulesService → dashboard insights
        ├── content-studio/                         # content-studio.module.ts + entities/content-record.entity.ts
        ├── customers/                              # controller, service, dto, 3 entities
        ├── dashboard/dashboard.module.ts           # DashboardController/Service
        ├── inventory/                              # controller+module, service, dto, stock and stock-movement entities
        ├── invoices/                               # controller+service+module, 3 entities
        ├── notifications/                          # controller+service+module, 2 entities
        ├── orders/                                 # controller+module, service, dto, 3 entities
        ├── products/                               # controller, service, dto, 3 entities
        ├── quotations/                             # controller+service+module, 2 entities
        ├── settings/                               # controller+service+module, 2 entities
        ├── subscriptions/                          # controller+service+module, 5 entities
        ├── uploads/uploads.module.ts               # POST /uploads/image
        ├── users/                                  # service + entities (User, Role) — NO controller
        └── warehouses/                             # controller+service+module, warehouse entity
```

Shared utilities/services:
- `@CurrentUser()` (`src/common/decorators/current-user.decorator.ts`) extracts the `JwtStrategy.validate()` object: `userId` (JWT `sub`), `orgId` (JWT `orgId` fallback `sub`), `role`, `email`, `fullName`.
- `money.util.ts` — integer Toman arithmetic used by orders (and `calcPercentageAmount` by quotations and its convert).
- `jalali.util.ts` — `toJalaliDate()` used by orders (default date), invoices, accounting OCR fallback. Inventory uses raw `Intl.DateTimeFormat('fa-IR')` instead (inconsistent format).
- `SubscriptionsService` — global; quota/plan/wallet enforcement for other modules.
- `AiGatewayService` — global; all AI/fallback calls.
- `PaginationQueryDto` — exists but unused; no endpoint paginates.
- No migrations directory and no seed scripts directory; seeding is code-driven.

---

## C. Module Documentation

### C.1 App / Common / Database

- **AppController** (`src/app.controller.ts`): `@Public() @Controller()`; `GET /` → string `"Hello World!"`.
- **HealthController** (`src/common/health.controller.ts`): `@Public() @Controller('health')`; `GET /health` runs `SELECT 1` and returns DB status, AI key configured flag, uptime.
- **Global providers**: `RateLimitGuard`, `JwtAuthGuard`, `RolesGuard`, `GlobalHttpExceptionFilter`.
- **DatabaseModule**: registers all entities listed in section E with `synchronize: true`. No repositories are exported individually, but `TypeOrmModule.forFeature(ALL_ENTITIES)` is exported so any module can inject any repository.
- **SeedService**: described in A.3. Important: in non-production it always seeds demo data (sara@bizora.ai) when tables are empty; it is **not** a full multi-tenant fixture.

### C.2 AI (`src/modules/ai`)

- `AiGatewayService` (global, no controller):
  - `completeChat(systemPrompt, userPrompt, fallback)` — increments in-memory stats; if `AI_API_KEY`/`AI_API_URL` missing or key equals `your-api-key-here` → fallback. Otherwise POST `{AI_API_URL}/chat/completions` (OpenAI schema `model`, `messages`), timeout via `AbortController`, retries once on HTTP ≥500 or network error, falls back on non-OK/empty content. Tracks prompt/completion/total tokens in memory only.
  - `streamChat(messages, onChunk, fallback)` — POST `/chat/completions` with `stream: true`; parses SSE `data:` lines; on failure/absence of content emits fallback text word-by-word through `onChunk`.
  - `generateImage(prompt)` — POST `/images/generations` `{model: AI_PREVIEW_MODEL, prompt, size: '1024x1024'}`; returns URL or base64 data URL; fallback = inline SVG data URI labelled "Bizora AI Studio" (provider `fallback`).
  - `generateVideo(prompt)` — POST `/videos/generations` `{model: AI_VIDEO_MODEL, prompt}`; if no URL/failure → calls `completeChat` for a 3-scene Persian storyboard with a static fallback (provider `fallback`, no `videoUrl`).
  - `getUsageStats()` — in-memory counters only (reset on restart).
- No DB entities.

### C.3 Auth & Users (`src/modules/auth`, `src/modules/users`)

- **UsersModule**: `UsersService` only (no controller). `findByEmailWithPassword` (case-insensitive, explicitly selects `passwordHash`), `findById`, `findAll`, `ensureRole`, `createUser` (defaults role `manager`; display names `مدیر کل` for admin, `مدیر فروشگاه` otherwise; sets `organizationId = saved.id` if empty).
- **AuthModule**: `AuthController`, `AuthService`, `JwtStrategy`, `RefreshToken` repository.
- **Entities**: `User` (`users`), `Role` (`roles`), `RefreshToken` (`refresh_tokens`).
- **Guards/decorators/strategy**: `@Public()`, `@Roles(...)`, `JwtAuthGuard`, `RolesGuard`, `JwtStrategy` (Bearer token; returns `{userId, orgId: payload.orgId || payload.sub, role, email, fullName}`).
- **DTOs**: `LoginDto`, `RegisterDto`, `RefreshTokenDto` (`src/modules/auth/dto/auth.dto.ts`).
- **Business rules**: see section F.
- No organization entity and no user-management/organization endpoints exist.

### C.4 Customers (`src/modules/customers`)

- Controller `CustomersController` (`/customers`), service `CustomersService`, DTOs in `dto/customers.dto.ts`, entities `Customer`, `CustomerAddress`, `CustomerContact`.
- All reads/writes are org-scoped; search across name/phone/email; type filter (`all` ignored).
- `create` sets `orgId`, default `type='new'`, `status='active'`, `notes=[]`. `addNote` prepends to `notes` simple-json array.
- `addresses` and `contacts` relations exist with cascade but are never written or exposed by any endpoint.
- Frontend pages: `/customers`, `/customers/new`, `/customers/:id`, `/customers/:id/edit`.

### C.5 Products (`src/modules/products`)

- Controller `ProductsController` (`/products`), service `ProductsService`, DTOs `CreateProductDto`/`UpdateProductDto`, entities `Product`, `ProductCategory`, `ProductVariant`.
- Tenant-scoped list/search by name/SKU, get one, create (SKU duplicate check per org, app-level → 409), update (SKU duplicate check when changed), hard delete (roles admin/manager).
- `ProductsController.create` calls `SubscriptionsService.assertCanCreateProduct(user.userId, user.role, currentProductCount)`.
- `ProductVariant` relation is cascade-enabled but no code writes variants. `categoryEntity` relation is never set by API (only seed sets it); `category` string is the effective field.
- Frontend pages: `/products`, `/products/new`, `/products/:id`, `/products/:id/edit`, product selection in order/quotation/content studio.

### C.6 Warehouses (`src/modules/warehouses`)

- `WarehousesController` (`/warehouses`) + `WarehousesService` + `CreateWarehouseDto` + entity `Warehouse`.
- `GET /warehouses` org-scoped ordered by `createdAt ASC`; `POST /warehouses` checks duplicate name per org (409), enforces `assertCanCreateWarehouse`, validates `capacityPercent` 0–100.
- Warehouses are metadata only; product stock is stored on `Product.stockCentral/stockStore/stockOther`, not linked to `Warehouse` rows. `Stock` entity/table is unused.
- Frontend: displayed in `/inventory` "انبارها" tab (read-only); no create-warehouse UI.

### C.7 Inventory (`src/modules/inventory`)

- `InventoryController` (`/inventory`) + `InventoryService` + `AdjustStockDto` + entities `Stock` (unused), `StockMovement`.
- `GET /inventory/movements` org-scoped audit list.
- `POST /inventory/adjust` (roles admin/manager): adjusts one of `central|store|other` by signed integer `delta` in a DB transaction; honours `BusinessSetting.allowNegativeStock`; writes a `StockMovement` (`type: delta >= 0 ? 'in' : 'out'`, source label, date formatted with `Intl.DateTimeFormat('fa-IR')`, user = `fullName || email`, description default).
- No transfer or overview endpoints exist, although `bizora-app/API_MAPPING.md` mentions them.
- Frontend: `/inventory` quick adjust; `BizoraDataService.adjustProductStock` refetches movements.

### C.8 Orders (`src/modules/orders`)

- `OrdersController` (`/orders`) + `OrdersService` + DTOs + entities `Order`, `OrderItem`, `OrderTimeline`. Controller and module share one file.
- Supports list/get/create/update/status/delete; all org-scoped. Uses `dataSource.transaction` for create/update/status/delete.
- Server-authoritative pricing: product loaded by id+org; `unitPrice`/`productName`/`customerName` from client are ignored in create; totals recomputed with `calcOrderTotals`; stock is reserved central→store→other and `salesCount` incremented.
- **Known blocking bug**: `create()` inserts `timeline: [{ status, note }]` without the non-null `OrderTimeline.date` column, and `updateStatus()` sets `timestamp` instead of `date`. SQLite rejects the write (`NOT NULL constraint failed: order_timeline.date`); verified in isolation against the compiled entities. `POST /orders`, `PATCH /orders/:id/status`, and `POST /quotations/:id/convert` therefore fail inside their transactions.
- Frontend pages: `/orders`, `/orders/new`, `/orders/:id`, `/orders/:id/edit`; assistant confirmation; quotation conversion.

### C.9 Quotations (`src/modules/quotations`)

- Single-file module: `QuotationsController` (`/quotations`), `QuotationsService`, DTOs `QuotationItemDto`, `CreateQuotationDto`, `DraftPromptDto`, entities `Quotation`, `QuotationItem`. Imports `OrdersModule`.
- List/get org-scoped. `create` computes totals from **client-supplied** `unitPrice` and `discountPercent`; random `QT-<1200..6199>` number; default dates hardcoded; **does not persist `orgId`** (parameter accepted but not written), so newly created quotations are not returned by org-scoped GET.
- `duplicate` copies the quotation with status `draft`, hardcoded issue date, **also omits `orgId`**.
- `buildDeterministicDraft` is a pure rule-based Persian matcher (no AI gateway, no quota). Used by `POST /quotations/ai-draft`.
- `convertToOrder` validates status, calls `OrdersService.create` (channel forced `ai_assistant`), then marks quotation `accepted` (not in one transaction; order creation currently fails on the timeline bug).
- `remove` hard delete.
- No endpoint changes status to `rejected`/`expired`.
- Frontend pages: `/quotations`, `/quotations/new`, `/quotations/:id`; assistant quotation creation.

### C.10 Invoices (`src/modules/invoices`)

- Single-file module: `InvoicesController` (`/invoices`), `InvoicesService`, `RecordPaymentDto`, entities `Invoice`, `InvoiceItem`, `Payment`.
- `createFromOrder`: validates order in org, not cancelled, no existing invoice for `orderId`; builds invoice number `INV-<1000..9999>`, Jalali issue date today, due date +10 days, amount = order total, copies items (description = productName), sets paid state only from `order.paymentStatus === 'paid'`.
- `recordPayment`: validates remaining balance and amount range, inserts `Payment` row, updates `paidAmount`/`status`/`paymentStatus`; **not transactional**, does not update `Order.paymentStatus`.
- `status='overdue'` and `'cancelled'` exist in the type but are never assigned.
- Frontend: `/invoices` list and create-from-first-order; payment endpoint has no frontend caller.

### C.11 Dashboard & Business Rules

- `BusinessRulesModule`: `BusinessRulesService.evaluateInsights(orgId)` loads products/orders/customers/invoices/quotations for the org and produces up to 5 deterministic insights (`sales_growth`, `low_stock`, `overdue_invoice`, `expiring_quotation`, `customer_segment`) with severity, action label/route/icon. No AI, no configured thresholds (uses `stock <= minStock`, `paymentStatus !== 'paid'`, `status==='pending'`, `type==='vip'`).
- `DashboardModule`: `DashboardController` (`GET /dashboard/summary`) + `DashboardService.getSummary(orgId)`. Loads all orders (with eager items/timeline), products, customers, and insights, then aggregates in memory (see section G and BUSINESS_LOGIC).
- Frontend: `/dashboard`.

### C.12 Analytics (`src/modules/analytics`)

- Single-file module: `AnalyticsController` (`GET /analytics/summary`, `POST /analytics/ask`), `AnalyticsService`, `AskAnalyticsDto`.
- `getSummary` loads all org orders/products/customers and computes revenue, COGS, net profit, margin, average order value, category share, top products, 6-month series, channel share. `range` query is echoed in the response but **not applied**.
- `answerQuestion` always returns a fixed Persian sentence built from the summary; it does not call `AiGatewayService` and does not record usage (despite the "analytics" module type existing in `AiUsageLog`).
- Frontend: `/analytics`.

### C.13 Assistant (`src/modules/assistant`)

- Single-file module: `AssistantController` (`/assistant`), `RuleBasedAssistantProvider`, DTOs `AssistantChatDto`/`HistoryItemDto`.
- `RuleBasedAssistantProvider.executeTools(message, orgId)` matches Persian/English keywords, reads org-scoped DB data, returns `{ context, toolsUsed, pendingAction? }`. It is used as the data/context source and as the deterministic fallback.
- `AssistantController`:
  - `GET /assistant/suggestions` — 6 fixed strings.
  - `GET /assistant/usage` — `AiGatewayService.getUsageStats()`.
  - `POST /assistant/chat` — quota check → tools → `completeChat` → `recordUsage` → `{ reply, provider, toolsUsed, pendingAction }`. History is accepted but ignored.
  - `POST /assistant/stream` — quota check → SSE headers → tools → emits `meta` → `streamChat` with last 8 history messages → emits `chunk`/`done` → `recordUsage`.
- Pending actions are suggestions only; the frontend creates the quotation/order after explicit confirmation.
- Frontend: `/assistant` via `AssistantService` (stream endpoint) and `AssistantPage.confirmAction`.

### C.14 Content Studio (`src/modules/content-studio`)

- Single-file module: `ContentStudioController` (`/content-studio`), `ContentStudioService`, DTOs `GenerateContentDto`, `GenerateImageDto`, `GenerateBundleDto`, `UpdateContentDto`, entity `ContentRecord`.
- `GET /content-studio/history` org-scoped; `POST /generate` text → saved record; `POST /generate-image` → image URL (not persisted); `POST /generate-bundle` → orchestrates text/image/video per `mode`; `PATCH /:id` edits title/body; `DELETE /:id` removes record.
- Quota: controller checks `assertCanUseAi` (image flag for image/text_image modes) and calls `recordUsage` once per request (module `content_studio`; provider reported as `'ai'`, tokens 350 text / 800 image / 900 bundle-with-image).
- Frontend: `/content-studio` (uses only `history`, `generate-bundle`, `DELETE`; `PATCH` is unused by the UI).

### C.15 Settings (`src/modules/settings`)

- Single-file module: `SettingsController` (`GET /settings`, `PUT /settings` role admin/manager), `SettingsService`, `UpdateSettingsDto`, entities `BusinessProfile` (`business_profiles`), `BusinessSetting` (`business_settings`).
- `getAll(orgId)` returns existing rows or unsaved `repo.create({ orgId })` defaults (defaults come from column defaults). `update` mutates whitelisted fields and saves both rows.
- Fields stored but not consumed anywhere in code: `defaultDiscountPercent`, `invoicePrefix`, `currency`, `calendar`, `aiTone`, `vipThresholdToman`, `inactiveCustomerDays`.
- Frontend: `/settings`.

### C.16 Notifications (`src/modules/notifications`)

- Single-file module: `NotificationsController` (`/notifications`), `NotificationsService`, entities `Notification`, `NotificationPreference` (unused table).
- `GET /notifications` org-scoped DESC; `POST /notifications/evaluate` org-scoped alert generation; `PATCH /:id/read` and `PATCH /read-all`.
- `evaluateBusinessAlerts(orgId?)` generates up to three Persian alerts (low stock, unpaid invoices, pending quotations), deduplicated by exact title among unread notifications. When called with no `orgId` (hourly timer / module init), it scans **all organizations** and writes rows with `orgId` undefined → those rows are invisible to every org-filtered list and block title-based dedupe globally.
- Seed notifications are created without `orgId` and later backfilled to the demo admin org only in demo mode.
- Frontend: header notification menu.

### C.17 Accounting (`src/modules/accounting`)

- Single-file module: `AccountingController` (`/accounting`), `AccountingService`, DTO `OcrReceiptDto`.
- `GET /accounting/overview` — requires plan feature `accounting` via `assertCanUseFeature`; derives P&L, cash flow, 7 chart-of-accounts rows, journal entries (from invoices/payments), receivable invoices, and `schemaNote`. Read-only, not persisted.
- `POST /accounting/ocr` — requires plan feature `ocr`; sends filename and hint text to `AiGatewayService.completeChat` asking for JSON; parses result or fallback; returns `{ draft, provider, autoPosted: false }`. No file content is read, no upload, no DB write, no usage recording.
- Frontend: `/accounting`.

### C.18 Subscriptions (`src/modules/subscriptions`)

- Single-file `@Global()` module: `SubscriptionsController` (`/subscriptions`), `SubscriptionsService`, DTOs, entities `Plan`, `UserSubscription`, `AiUsageLog`, `Wallet`, `WalletTransaction`. Uses `@Req()` rather than `@CurrentUser()`.
- Seeds plans in `onModuleInit`. Subscription is per **user** (`userId` unique), not per organization. Admin users bypass product/warehouse/feature/AI limits; new admins get `enterprise`, others `starter`.
- Monthly usage reset: if `periodStart` UTC year/month differs from now, `tokensUsed=0`, `imagesUsed=0`, `periodStart=now`.
- Wallet: per-user unique; `charge`/`admin_adjust`/`plan_purchase`/`token_recharge` transactions; admin adjust rejects negative balance.
- Full endpoint list in section D.
- Frontend: `/plans`, sidebar credit widget, login/register prefetch, assistant reload.

### C.19 Uploads (`src/modules/uploads`)

- `UploadsController` (`POST /uploads/image`), no service, no entity. Multer `diskStorage` to `uploads/` in cwd, 5 MB limit, MIME allowlist PNG/JPEG/WEBP/GIF, extension derived from MIME map, filename `${timestamp}-${random}${ext}`. Returns `{ url: '/uploads/<file>', filename }`. Not org-scoped. Files served publicly by `app.useStaticAssets`.
- Frontend: `FileUploaderComponent` on product form.

---

## D. Complete API Reference

### D.0 Conventions

- **Base URL**: `/api/v1`. Dev frontend proxy maps `/api` → `http://127.0.0.1:3001` (`Bizora-Client/proxy.conf.json`), so the backend usually runs on port 3001 there.
- **Authentication header**: `Authorization: Bearer <accessToken>` (15m default). Refresh via request body, not header.
- **Authorization**: only routes explicitly marked with `@Roles(...)` enforce roles (`admin`, `manager`). All other routes are open to any authenticated user. Registration creates role `manager`, so in practice every self-registered user passes `admin|manager` checks.
- **Public routes**: `/`, `/health`, all `/auth/*`.
- **Validation**: global `ValidationPipe` (`whitelist`, `transform`, `forbidNonWhitelisted`). Undeclared body properties cause 400. Body must be JSON; only `/uploads/image` accepts multipart.
- **Pagination/filtering**: no endpoint uses `PaginationQueryDto`; list endpoints return full arrays. Filters exist only as plain query strings: `GET /customers?search=&type=`, `GET /products?search=`, `GET /analytics/summary?range=`.
- **Error format**: `{ "statusCode": number, "timestamp": ISO string, "path": string, "message": string | string[] }` for every error (including validation arrays). Success responses are raw entities/objects; lists return arrays.
- **Interceptors**: none registered in the backend (no serialization interceptor). `@Res()` is used by `POST /assistant/stream` (SSE) and bypasses normal response serialization.
- **Webhooks/external callbacks**: none implemented.
- **File uploads**: `POST /api/v1/uploads/image` (multipart `file`); static GET `/uploads/<filename>`.
- **Swagger**: `/api/docs` in non-production or when `ENABLE_SWAGGER=true`.

### D.1 App & Health

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/api/v1` | App | Public | — | — | `"Hello World!"` | — | — | Placeholder root | none |
| GET | `/api/v1/health` | Common | Public | — | — | `{status:'ok'\|'degraded', database, aiConfigured, uptimeSeconds, timestamp}` | — | `SELECT 1` | Reports DB connectivity and whether `AI_API_KEY` is set | none |

### D.2 Auth (`/api/v1/auth`, all `@Public()`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| POST | `/auth/login` | Auth | No | — | `{identifier: string, password: string}` | `AuthResponse` `{accessToken, refreshToken, user{id, fullName, email, businessName?, role, organizationId}}` | `identifier` string; `password` string min 6 | reads `users`+`roles`, inserts `refresh_tokens` | Lookup by email (case-insensitive); bcrypt compare; issues JWT + opaque refresh token (SHA-256 hash stored); 401 on mismatch | `AuthService.login` (login page) |
| POST | `/auth/register` | Auth | No | — | `{fullName: string, businessName?: string, email: email, password: string}` | 201 `AuthResponse` | `fullName` string; `email` `@IsEmail`; `password` min 6; `businessName?` | reads `users`; inserts `roles` if missing, `users` (organizationId = id), `refresh_tokens` | 409 if email exists; bcrypt hash cost 10; role `manager`; immediately logged in | `AuthService.register` (register page) |
| POST | `/auth/refresh` | Auth | No | — | `{refreshToken: string}` | `AuthResponse` | string | reads/updates `refresh_tokens`, reads `users`+`roles` | Hash lookup; 401 if unknown/revoked/expired; **reuse of a revoked token revokes all active tokens of that user**; rotates token (old revoked), deletes tokens expired >24h ago, issues new pair | `AuthService.refresh`, auth interceptor |
| POST | `/auth/logout` | Auth | No | — | `{refreshToken: string}` | `{success: true}` | string | updates `refresh_tokens.revoked=true` | Idempotent; access token remains valid until expiry | `AuthService.logout` |
| POST | `/auth/forgot-password` | Auth | No | — | body ignored (no DTO) | always 501 `NotImplementedException` with Persian message | none | — | Checks presence of `SMTP_HOST` or `RESEND_API_KEY` only to choose message; never sends mail | `ForgotPasswordPage` |

### D.3 Customers (`/api/v1/customers`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/customers?search=&type=` | Customers | Yes | any authenticated | query `search?`, `type?` | `Customer[]` | none (raw query) | `customers` | orgId filter; `search` LIKE name/phone/email; `type !== 'all'` equality | `BizoraDataService.refreshAll`, header search fallback |
| GET | `/customers/:id` | Customers | Yes | any | path `id` | `Customer` | — | `customers` | orgId-scoped; 404 `مشتری یافت نشد.` | none directly (store-based detail) |
| POST | `/customers` | Customers | Yes | any | `CreateCustomerDto {name, phone, email, company?, address?, type?}` | 201 `Customer` | name/phone/email (`@IsEmail`) required; type in `vip\|regular\|new\|wholesale\|inactive` | inserts `customers` | Sets `orgId`, defaults `type='new'`, `status='active'`, `notes=[]`. **Frontend sends extra `status`/`notes` → rejected 400 by `forbidNonWhitelisted`** | `CustomerFormPage` via `BizoraDataService.addCustomer` |
| PATCH | `/customers/:id` | Customers | Yes | any | `UpdateCustomerDto {name?, phone?, email?, company?, address?, type?, status?}` | `Customer` | optional fields; email `@IsEmail`; type enum; status `active\|inactive` | updates `customers` | `Object.assign` after org-scoped find; 404 | `CustomerFormPage` via `updateCustomer` |
| POST | `/customers/:id/notes` | Customers | Yes | any | `{note: string}` | `Customer` | `note` string | updates `customers.notes` | Prepends note to JSON array | `CustomerDetailPage` via `addCustomerNote` |
| DELETE | `/customers/:id` | Customers | Yes | `admin`, `manager` | path `id` | `{deleted: true}` | — | deletes `customers` (cascades addresses/contacts) | Hard delete; related orders/quotations keep customer snapshot strings and are not deleted | `CustomersListPage` via `deleteCustomer` |

### D.4 Products (`/api/v1/products`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/products?search=` | Products | Yes | any | query `search?` | `Product[]` | none | `products` | orgId; search name/SKU; order createdAt DESC | `BizoraDataService.refreshAll`, header search |
| GET | `/products/:id` | Products | Yes | any | path `id` | `Product` | — | `products` | orgId; 404 `محصول یافت نشد.` | `ContentStudioPage.onProductSelect` |
| POST | `/products` | Products | Yes | any (plan limit) | `CreateProductDto {name, sku, category?, description?, purchasePrice, sellingPrice, minStock?, stockCentral?, stockStore?, stockOther?, active?, imageUrl?}` | 201 `Product` | name/sku strings; prices int ≥0; stock/minStock ints ≥0; active boolean | reads `products`; inserts `products`; reads subscription/plan for quota | `assertCanCreateProduct` (admin bypass; `currentCount >= plan.maxProducts` → 403); duplicate SKU in org → 409 | `ProductFormPage` via `addProduct` |
| PATCH | `/products/:id` | Products | Yes | any | `UpdateProductDto {name?, sku?, category?, description?, purchasePrice?, sellingPrice?, minStock?, stockCentral?, active?, imageUrl?}` | `Product` | optional; ints ≥0 | reads/updates `products` | orgId find; duplicate SKU check if changed; **no `stockStore`/`stockOther` accepted** | `ProductFormPage`, `ContentStudioPage.applyAsProductImage` |
| DELETE | `/products/:id` | Products | Yes | `admin`, `manager` | path `id` | `{deleted: true}` | — | deletes `products` | Hard delete; variants/stocks cascade; order/quotation items keep product snapshots | `ProductsListPage` via `deleteProduct` |

### D.5 Warehouses (`/api/v1/warehouses`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/warehouses` | Warehouses | Yes | any | — | `Warehouse[]` | — | `warehouses` | orgId; order createdAt ASC | `BizoraDataService.refreshAll` |
| POST | `/warehouses` | Warehouses | Yes | any (plan limit) | `{name, location, manager, capacityPercent}` | 201 `Warehouse` | strings required; capacityPercent int 0–100 | reads/inserts `warehouses` | `assertCanCreateWarehouse`; duplicate name in org → 409 | none (service method `addWarehouse` exists but no UI calls it) |

### D.6 Inventory (`/api/v1/inventory`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/inventory/movements` | Inventory | Yes | any | — | `StockMovement[]` | — | `stock_movements` | orgId; createdAt DESC | `BizoraDataService.refreshAll` and after `adjustProductStock` |
| POST | `/inventory/adjust` | Inventory | Yes | `admin`, `manager` | `{productId, warehouse: 'central'\|'store'\|'other', delta: int, description?}` | `Product` (updated) | productId string; warehouse enum; delta int (signed); description optional | reads `business_settings`; transaction: reads/updates `products`, inserts `stock_movements` | Rejects negative resulting stock unless `allowNegativeStock` (400); maps warehouse label; movement type `in`/`out`; date `Intl.DateTimeFormat('fa-IR')` | `InventoryPage.adjust` (+5/−1 central) via `adjustProductStock` |

### D.7 Orders (`/api/v1/orders`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/orders` | Orders | Yes | any | — | `Order[]` with eager `items` and `timeline` | — | `orders` (+items, timeline) | orgId; createdAt DESC | `BizoraDataService.refreshAll`, header search |
| GET | `/orders/:id` | Orders | Yes | any | path `id` | `Order` | — | `orders` | orgId; 404 `سفارش یافت نشد.` | none (detail uses store) |
| POST | `/orders` | Orders | Yes | any | `CreateOrderDto {customerId, customerName, date?, channel?, items:[{productId, productName, quantity, unitPrice, discount?}] (min 1), discount?, taxPercent?, shipping?, notes?}` | 201 `Order` | customerId/customerName strings; channel in `website\|instagram\|ai_assistant\|in_person\|phone`; items array min 1 nested; quantity int ≥1; unitPrice int ≥0; discount/shipping/taxPercent int ≥0 | transaction: reads `customers`, `products`, `business_settings`; updates `products` (stock, salesCount); updates `customers` (counts/totals/lastPurchaseDate); inserts `orders`, `order_items`, `order_timeline` | Reserves stock central→store→other (or allows negative), ignores client `unitPrice`/`customerName`; `calcOrderTotals`; default date `toJalaliDate(now)`; random `ORD-1000..9999` unique per org; status `pending_confirmation`, `unpaid`. **Currently fails: timeline row omits required `date` → SQLite NOT NULL error → rollback (500).** Frontend also sends non-DTO fields (`orderStatus`, `paymentStatus`, `tax`, `totalAmount`) → 400 before service runs | `OrderFormPage.addOrder` (DTO mismatch → 400), `AssistantPage.confirmAction` (reaches service → 500) |
| PATCH | `/orders/:id` | Orders | Yes | any | `UpdateOrderDto {customerId?, customerName?, channel?, paymentStatus?, items?, discount?, taxPercent?, shipping?, notes?}` | `Order` | same item/enum rules, all optional; items min 1 when present | transaction: reads/updates `orders`, `products`, `customers`, `order_items`, `business_settings` | Rejects if cancelled; if `items` present: restores old stock to central & decrements salesCount, deletes old items, re-reserves; recomputes totals (taxPercent defaults to settings/default 10 when omitted); updates customer aggregates and handles customer change | `OrderFormPage` edit via `updateOrder` (single item only) |
| PATCH | `/orders/:id/status` | Orders | Yes | any | `{status: 'pending_confirmation'\|'processing'\|'shipped'\|'delivered'\|'cancelled', note?}` | `Order` | status enum; note optional | transaction: updates `orders`, `products`, `customers`, inserts `order_timeline` | Transition table `ALLOWED_TRANSITIONS`; invalid → 400; cancel restores stock (central) and customer aggregates; adds timeline entry. **Currently fails: sets `timestamp` instead of non-null `date` on `OrderTimeline`** | `OrdersListPage.changeStatus/cancelOrder`, `OrderDetailPage.onStatusChange` |
| DELETE | `/orders/:id` | Orders | Yes | `admin`, `manager` | path `id` | `{deleted: true}` | — | transaction: `orders` (+cascade items/timeline), `products`, `customers` | If not cancelled: restores stock, decrements customer aggregates; hard delete | none in UI |

### D.8 Quotations (`/api/v1/quotations`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/quotations` | Quotations | Yes | any | — | `Quotation[]` (eager items) | — | `quotations` | orgId; createdAt DESC | `BizoraDataService.refreshAll` |
| GET | `/quotations/:id` | Quotations | Yes | any | path `id` | `Quotation` | — | `quotations` | orgId; 404 | none |
| POST | `/quotations` | Quotations | Yes | any | `CreateQuotationDto {customerId, customerName, issueDate?, expiryDate?, items:[{productId, productName, quantity, unitPrice, discountPercent?}], taxPercent?, shippingCost?, description?, terms?}` | 201 `Quotation` | customerId/customerName strings; items array nested (no min size); quantity int ≥1; unitPrice int ≥0; discountPercent int 0–100 | inserts `quotations` + `quotation_items` | Uses **client unitPrice**; subtotal per line after percent discount; tax on subtotal; total = subtotal+tax+shipping; `QT-1200..6199` random; default dates hardcoded. **Does not persist `orgId` → invisible in GET list.** Frontend sends extra `status`/`totalAmount` → 400. No customer/product existence check | `QuotationFormPage` (400 due to extras), `AssistantPage.confirmAction` (201 but orgId null) |
| POST | `/quotations/ai-draft` | Quotations | Yes | any | `{prompt: string}` | `{customerId, customerName, productId, productName, unitPrice, quantity, discountPercent, taxPercent:10, matched:{customer:boolean, product:boolean}, note?}` | prompt string | reads `customers`, `products` (org-scoped) | Normalizes Persian text; matches customer name/company, product name/SKU/category; defaults to first row; parses `N%|٪|درصد` discount and next number as quantity; 400 if no customers/products | `QuotationFormPage.generateWithAi` |
| POST | `/quotations/:id/duplicate` | Quotations | Yes | any | path `id` | 201 `Quotation` | — | reads original, inserts copy | Copies items/totals, status `draft`, issueDate hardcoded, new random number; **orgId not set** | `QuotationsListPage` via `duplicateQuotation` |
| POST | `/quotations/:id/convert` | Quotations | Yes | any | path `id` | 201 `Order` | — | reads quotation; calls `OrdersService.create`; updates quotation status | Blocks accepted/rejected/expired (400); channel `ai_assistant`; converts percent discount to amount; sets status `accepted`. Not transactional; currently fails inside order creation (timeline bug) | `QuotationsListPage.convert` |
| DELETE | `/quotations/:id` | Quotations | Yes | any | path `id` | `{deleted: true}` | — | deletes quotation (cascade items) | orgId find; 404 | `QuotationsListPage.remove` / `deleteQuotation` |

### D.9 Invoices (`/api/v1/invoices`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/invoices` | Invoices | Yes | any | — | `Invoice[]` with eager `items` and `payments` | — | `invoices` | orgId; createdAt DESC | `BizoraDataService.refreshAll` |
| POST | `/invoices/from-order/:orderId` | Invoices | Yes | any | path `orderId` | 201 `Invoice` | — | reads `orders`; reads/inserts `invoices` (+items) | 404 order; 400 if cancelled; 409 if invoice exists for order (app check, no unique DB constraint); amount = order total; due +10 days; paid state copied from `order.paymentStatus === 'paid'` | `InvoicesPage.createFromFirstOrder` (uses orders()[0]) |
| POST | `/invoices/:id/payments` | Invoices | Yes | any | `{amount: int ≥1, method: string}` | `Invoice` | amount int ≥1; method string | reads `invoices`; inserts `payments`; updates `invoices` | 404; 400 if already paid or amount > remaining; records payment with Jalali date; sets paid/partially_paid. Not transactional; does not update order | none in frontend |

### D.10 Dashboard (`/api/v1/dashboard`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/dashboard/summary` | Dashboard | Yes | any | — | `{totalSales, netProfit, profitMargin, totalOrders, totalCustomers, inventoryValue, salesSeries:[{label, amount}], recentOrders, alertProducts, topProducts, recentCustomers, insights}` | — | reads `orders`, `products`, `customers` + `evaluateInsights` | Aggregates active (non-cancelled) orders in memory; COGS per item = product.purchasePrice or `round(unitPrice*0.7)`; `salesSeries` = last 7 active orders reversed with amount in millions; alerts = total stock ≤ minStock; top 4 by salesCount | `BizoraDataService.refreshAll` (uses insights, salesSeries, netProfit, profitMargin) |

### D.11 Analytics (`/api/v1/analytics`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/analytics/summary?range=` | Analytics | Yes | any (plan `analytics` NOT enforced) | query `range?` | `{range, revenue, cogs, netProfit, profitMargin, avgOrderValue, ordersCount, customersCount, categoryShare:[{name,y}], topProducts, monthlySeries:[{label, revenue, profit, orders}], channelShare:[{channel,label,revenue,count,percent}]}` | none | reads `orders`, `products`, `customers` | In-memory aggregation; 6 calendar months by `order.createdAt`; category share = Σ `salesCount * sellingPrice`; channel share percent of revenue; `range` echoed only | `AnalyticsPage.loadSummary` |
| POST | `/analytics/ask` | Analytics | Yes | any | `{question: string}` | `{answer: string}` | question string | reads orders/products/customers again | Always returns template answer with total revenue, order count, top product; no AI call, no usage log | `AnalyticsPage.askAi` |

### D.12 Assistant (`/api/v1/assistant`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/assistant/suggestions` | Assistant | Yes | any | — | `string[]` (6 prompts) | — | — | Static list | none (UI has its own 5 prompts) |
| GET | `/assistant/usage` | Assistant | Yes | any | — | `{totalRequests, aiRequests, fallbackRequests, promptTokens, completionTokens, totalTokens}` | — | — | In-memory gateway counters | none |
| POST | `/assistant/chat` | Assistant | Yes | any (+ AI quota) | `{message: string, history?: [{role:'user'\|'assistant', content}]}` | `{reply, provider:'ai'\|'rule-based', toolsUsed, pendingAction?}` | message string; history optional nested array with role enum | reads orders/products/customers/invoices via tools; inserts `ai_usage_logs`; updates `user_subscriptions` | `assertCanUseAi`; rule tools produce context + optional pending action; AI chat with system prompt + context, fallback returns context; `recordUsage` (assistant, estimated `max(120, (len(msg)+len(reply))/3)`) | none |
| POST | `/assistant/stream` | Assistant | Yes | any (+ AI quota) | same as `/chat` | SSE stream: `event: meta` `{toolsUsed, pendingAction}`, `event: chunk` `{delta}`, `event: done` `{provider, fullText}` | same | same as `/chat` | SSE; tools; system prompt + last 8 history + user; streaming AI or word-by-word fallback; records usage after stream | `AssistantService.sendMessageStream` |

### D.13 Content Studio (`/api/v1/content-studio`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/content-studio/history` | Content Studio | Yes | any | — | `ContentRecord[]` | — | `content_records` | orgId; createdAt DESC | `ContentStudioPage.ngOnInit` |
| POST | `/content-studio/generate` | Content Studio | Yes | any (+ AI quota) | `{type, productId?, topic?, tone, targetAudience?, campaignGoal?, keywords?, additionalInstructions?}` | 201 `ContentRecord` | type/tone strings; others optional strings | reads `products`; inserts `content_records`, `ai_usage_logs`; updates `user_subscriptions` | Builds Persian marketing prompt from product or topic; AI chat or deterministic fallback; saves record with fixed hashtags/CTA; records 350 tokens (provider reported `'ai'` regardless of actual provider) | none directly (used internally by bundle) |
| POST | `/content-studio/generate-image` | Content Studio | Yes | any (+ AI + image quota) | `{productId?, prompt?}` | `{imageUrl, provider:'ai'\|'fallback'}` | optional strings | reads `products`; inserts `ai_usage_logs`; updates `user_subscriptions` | Builds English studio product prompt; image generation with SVG fallback; records 800 tokens, `isImage=true` | none directly |
| POST | `/content-studio/generate-bundle` | Content Studio | Yes | any (+ AI/image quota) | `{mode: 'text'\|'image'\|'video'\|'text_image', productId?, topic?, description?, campaignGoal?, platform?, tone?}` | `{record?, imageUrl?, videoUrl?, videoStoryboard?}` | mode enum required | inserts `content_records` (text modes), `ai_usage_logs`, updates `user_subscriptions` | Runs generate/generateImage/generateVideo per mode; single usage record: 900 tokens if image/text_image else 350, `isImage` accordingly | `ContentStudioPage.generate` |
| PATCH | `/content-studio/:id` | Content Studio | Yes | any | `{title?, body?}` | `ContentRecord` | optional strings | updates `content_records` | orgId find; 404 | none (UI edits only local state) |
| DELETE | `/content-studio/:id` | Content Studio | Yes | any | path `id` | `{deleted: true}` | — | deletes `content_records` | orgId delete; 404 if not affected | `ContentStudioPage.deleteHistory` |

### D.14 Settings (`/api/v1/settings`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/settings` | Settings | Yes | any | — | `{profile: BusinessProfile, settings: BusinessSetting}` | — | reads `business_profiles`, `business_settings` | orgId; returns unsaved default objects when rows missing | `SettingsPage.ngOnInit` |
| PUT | `/settings` | Settings | Yes | `admin`, `manager` | `UpdateSettingsDto {businessName?, phone?, email?, address?, currency?, calendar?, defaultTaxPercent?, defaultDiscountPercent?, allowNegativeStock?, invoicePrefix?, aiTone?}` | 200 `{profile, settings}` | all optional; strings/ints/boolean only (no ranges, no email format) | inserts/updates both tables | Creates rows on first save (via getAll defaults); ignores unlisted fields | `SettingsPage.save` |

### D.15 Notifications (`/api/v1/notifications`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/notifications` | Notifications | Yes | any | — | `Notification[]` | — | `notifications` | orgId; createdAt DESC | `HeaderComponent.ngOnInit` |
| POST | `/notifications/evaluate` | Notifications | Yes | any | — | `{created: number}` | — | reads products/invoices/quotations/notifications; inserts notifications | Generates low-stock, unpaid-invoice, open-quotation alerts for current org with exact-title dedupe among unread | none |
| PATCH | `/notifications/:id/read` | Notifications | Yes | any | path `id` | `{success: true}` | — | updates `notifications` | `update({id, orgId}, {read:true})`; always returns success even if no row matched | `HeaderComponent.markAsRead` |
| PATCH | `/notifications/read-all` | Notifications | Yes | any | — | `{success: true}` | — | updates `notifications` | Marks all rows of the org read | `HeaderComponent.markAllAsRead` |

### D.16 Accounting (`/api/v1/accounting`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/accounting/overview` | Accounting | Yes | plan feature `accounting` (admin bypass; starter → 403) | — | `{pnl:{totalRevenue, cogs, totalDiscounts, grossProfit, netProfit}, cashFlow:{cashInflow, receivables, inventoryAsset}, accounts:[{code,name,category,balance}], journalEntries:[{id,date,reference,description,debitAccount,creditAccount,amount}], receivableInvoices:[...], schemaNote}` | — | reads `orders`, `invoices`, `products` | Derived values only: revenue/discounts/tax from active orders; COGS as elsewhere; cashInflow = Σ invoice.paidAmount; receivables = Σ max(0, amount−paidAmount); inventory asset; journal entries generated from invoices and paid invoices; accounts list static codes | `AccountingPage.ngOnInit` |
| POST | `/accounting/ocr` | Accounting | Yes | plan feature `ocr` (admin bypass; starter → 403) | `{fileName: string, rawTextHint?: string}` | `{draft: object, provider, autoPosted: false}` | fileName string; hint optional | — | AI chat asking for JSON `{vendor, date, items[], totalAmount}`; strips code fences; parses JSON or returns deterministic fallback; no persistence, no usage log | `AccountingPage.runOcr` |

### D.17 Uploads (`/api/v1/uploads`)

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| POST | `/uploads/image` | Uploads | Yes | any | `multipart/form-data`, field `file` | `{url: '/uploads/<filename>', filename}` | MIME must be `image/png\|jpeg\|webp\|gif` (400 otherwise); max 5 MB; no file → 400 | writes to filesystem `uploads/` | Disk storage, unique name, extension from MIME map; returns relative URL; served at `/uploads` | `FileUploaderComponent` (product form) |

### D.18 Subscriptions (`/api/v1/subscriptions`)

All endpoints require authentication. `userId` is read from `req.user.userId ?? req.user.sub`. Roles enforced only where noted.

| Method | Endpoint | Module | Auth | Authorization | Request | Response | Validation | Database | Business Logic | Frontend Usage |
|---|---|---|---|---|---|---|---|---|---|---|
| GET | `/subscriptions/plans` | Subscriptions | Yes | any | — | `Plan[]` ordered by price ASC | — | `plans` | Seeds exist from onModuleInit | `SubscriptionService.loadPlans` |
| GET | `/subscriptions/me` | Subscriptions | Yes | any | — | `UserSubscription` + eager `plan` + `totalLimit`, `remainingTokens`, `usagePercent`, `needsRecharge` | — | reads/creates/updates `user_subscriptions`, `plans` | Auto-creates subscription (admin → enterprise, others → starter); resets usage on new UTC month; `needsRecharge` if non-admin and usage ≥80% | `loadMySubscription` (sidebar, plans, auth pages) |
| POST | `/subscriptions/upgrade` | Subscriptions | Yes | any | `{planCode: 'starter'\|'pro'\|'enterprise'}` | summary (as `/me`) | planCode enum | transaction on `wallets`+`wallet_transactions` for non-admin if price>0; updates `user_subscriptions` | Non-admin must have wallet with balance ≥ plan price; deducts price, logs `plan_purchase`; assigns plan and status active; admin upgrades free. Wallet charge and subscription save are separate operations (not one transaction) | `PlansPage.upgrade` |
| POST | `/subscriptions/recharge` | Subscriptions | Yes | any | `{tokens: int ≥1000}` | summary | tokens int ≥1000 | transaction on `wallets`+`wallet_transactions`; updates `user_subscriptions` | Non-admin: cost = `tokens` Toman deducted from wallet (`token_recharge`), must exist and cover cost; adds to `bonusTokens`; admin free. Wallet deduction and bonus add are separate operations | `PlansPage.recharge` (+50k/+200k) |
| GET | `/subscriptions/admin/usage` | Subscriptions | Yes | `admin` | — | `[{userId, fullName, email, role, planName, tokensUsed, tokenLimit, imagesUsed}]` | — | reads all `users`, `user_subscriptions` | Admin report; `tokenLimit` = plan limit + bonus (default 10000) | `loadAdminUsage` (plans page admin tab) |
| PATCH | `/subscriptions/plans/:id` | Subscriptions | Yes | `admin` | `{priceToman?, monthlyTokenLimit?, monthlyImageLimit?}` | `Plan` | optional ints (min 0 / 1000 / 1) | reads/updates `plans` | Cannot edit `maxProducts`, `maxWarehouses`, `features` via this DTO | none |
| POST | `/subscriptions/admin/recharge/:userId` | Subscriptions | Yes | `admin` | `{tokens: int ≥1000}` | summary for target user | tokens int ≥1000 | reads/updates `user_subscriptions` (+creates via `getOrCreateSubscription(userId,'admin')` → enterprise if missing) | Adds bonus tokens with no wallet charge | `PlansPage.adminRecharge` (fixed 50,000) |
| GET | `/subscriptions/wallet/me` | Subscriptions | Yes | any | — | `{wallet:{id,userId,balanceToman}, transactions: WalletTransaction[] (last 20 desc)}` | — | reads/creates `wallets`; reads `wallet_transactions` | Wallet auto-created with balance 0 | `loadMyWallet` |
| POST | `/subscriptions/wallet/charge` | Subscriptions | Yes | any, but **always 403** unless non-production and `ALLOW_MANUAL_WALLET_CHARGE=true` | `{amountToman: int ≥1000, description?}` | `{wallet, transactions}` | amountToman int ≥1000 | transaction on `wallets`+`wallet_transactions` | When enabled: credits wallet and logs `charge` | `SubscriptionService.chargeWallet` (unused in UI) |
| GET | `/subscriptions/admin/wallets` | Subscriptions | Yes | `admin` | — | `[{userId, fullName, email, role, balanceToman}]` | — | reads all `users` and `wallets` | Defaults missing wallets to 0 | `loadAdminWallets` |
| POST | `/subscriptions/admin/wallets/:userId/adjust` | Subscriptions | Yes | `admin` | `{amountToman: int (signed), description?}` | `{wallet, transactions}` for target | amountToman int (no sign restriction) | transaction on `wallets`+`wallet_transactions` | Adds signed amount; 400 if result < 0; logs `admin_adjust` | `PlansPage.adminAdjust` (+500,000 / −100,000 fixed) |

**Endpoint count**: 73 route handlers in total. Endpoints with no frontend consumer: `GET /` (App), `GET /health`, `GET /customers/:id`, `GET /orders/:id`, `GET /quotations/:id`, `POST /warehouses`, `DELETE /orders/:id`, `POST /quotations/:id`? (used), `PATCH /orders/:id/status` (used), `POST /invoices/:id/payments`, `GET /assistant/suggestions`, `GET /assistant/usage`, `POST /assistant/chat`, `POST /content-studio/generate`, `POST /content-studio/generate-image`, `PATCH /content-studio/:id`, `POST /notifications/evaluate`, `PATCH /subscriptions/plans/:id`, `POST /subscriptions/wallet/charge`. (Details in `docs/API_INTEGRATION_MAP.md`.)

---

## E. Database Documentation

Database: SQLite file at `DATABASE_PATH` (default `data/bizora.sqlite`). Schema is generated by TypeORM `synchronize: true` from entity decorators; there are no migrations and no soft-delete columns (`DeleteDateColumn` is not used anywhere). All primary keys are UUID strings (`@PrimaryGeneratedColumn('uuid')`) except where noted. `simple-json` columns are stored as TEXT JSON. "Enum" types are plain `varchar` columns validated only by TypeScript/DTOs (except SQLite check constraints, none exist).

### E.1 Entity/table catalogue

#### `roles` — `Role` (`src/modules/users/entities/role.entity.ts`)
| Column | Type | Nullable | Default / Constraints |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `name` | varchar | no | unique (`admin`, `manager`, ...) |
| `displayName` | varchar | no | |

Relations: `users` OneToMany → `users.roleId`.

#### `users` — `User` (`src/modules/users/entities/user.entity.ts`)
| Column | Type | Nullable | Default / Constraints |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `fullName` | varchar | no | |
| `email` | varchar | no | unique; stored lowercased on create |
| `businessName` | varchar | yes | |
| `organizationId` | varchar | yes | indexed; self-references the first user's id (no FK) |
| `passwordHash` | varchar | no | `select: false` (bcrypt hash) |
| `isActive` | boolean | no | default `true` (never checked in auth) |
| `roleId` | varchar FK | yes(?) | ManyToOne eager → `roles.id` (no onDelete) |
| `createdAt`, `updatedAt` | datetime | no | CreateDateColumn / UpdateDateColumn |

Relations: `role`, `refreshTokens`.

#### `refresh_tokens` — `RefreshToken` (`src/modules/auth/entities/refresh-token.entity.ts`)
| Column | Type | Nullable | Default / Constraints |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `tokenHash` | varchar | no | unique (SHA-256 of raw token) |
| `expiresAt` | datetime | no | |
| `revoked` | boolean | no | default `false` |
| `userId` | varchar FK | yes(?) | ManyToOne → `users.id` **ON DELETE CASCADE** |
| `createdAt` | datetime | no | |

#### `customers` — `Customer` (`src/modules/customers/entities/customer.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orgId` | varchar | yes | indexed |
| `name`, `phone`, `email` | varchar | no | |
| `company`, `address` | varchar | yes | |
| `type` | varchar | no | `'new'`; values `vip\|regular\|new\|wholesale\|inactive` |
| `status` | varchar | no | `'active'`; values `active\|inactive` |
| `totalPurchases` | integer | no | `0` |
| `ordersCount` | integer | no | `0` |
| `lastPurchaseDate` | varchar | no | `'-'` |
| `registrationDate` | varchar | no | `'۱۴۰۵/۰۹/۲۵'` (hardcoded Jalali default!) |
| `notes` | simple-json | no | `'[]'` (string array) |
| `createdAt`, `updatedAt` | datetime | no | |

Relations: `addresses` OneToMany (cascade), `contacts` OneToMany (cascade).

#### `customer_addresses` — `CustomerAddress` (`src/modules/customers/entities/customer-address.entity.ts`) — **unused by code**
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `label`, `fullAddress` | varchar | no | |
| `isDefault` | boolean | no | `false` |
| `customerId` | varchar FK | yes(?) | → `customers.id` ON DELETE CASCADE |

#### `customer_contacts` — `CustomerContact` (`src/modules/customers/entities/customer-contact.entity.ts`) — **unused by code**
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `contactName`, `phone` | varchar | no | |
| `email` | varchar | yes | |
| `customerId` | varchar FK | yes(?) | → `customers.id` ON DELETE CASCADE |

#### `product_categories` — `ProductCategory` (`src/modules/products/entities/product-category.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `name` | varchar | no | unique (global, not per-org) |
| `description` | varchar | yes | |

Relation: `products` OneToMany. Only the seed writes categories; no API manages them.

#### `products` — `Product` (`src/modules/products/entities/product.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orgId` | varchar | yes | indexed |
| `name` | varchar | no | |
| `sku` | varchar | no | **not unique in DB**; uniqueness checked in service per org |
| `category` | varchar | no | `'عمومی'` |
| `categoryEntityId` | varchar FK | yes | → `product_categories.id` **ON DELETE SET NULL** |
| `description` | varchar | no | `''` |
| `purchasePrice` | integer | no | `0` |
| `sellingPrice` | integer | no | `0` |
| `minStock` | integer | no | `5` |
| `stockCentral` | integer | no | `0` |
| `stockStore` | integer | no | `0` |
| `stockOther` | integer | no | `0` |
| `active` | boolean | no | `true` |
| `imageUrl` | varchar | no | `'assets/icon/favicon.png'` |
| `salesCount` | integer | no | `0` |
| `createdAt`, `updatedAt` | datetime | no | |

Relations: `categoryEntity` ManyToOne; `variants` OneToMany cascade.

#### `product_variants` — `ProductVariant` (`src/modules/products/entities/product-variant.entity.ts`) — **unused**
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `name` | varchar | no | |
| `sku` | varchar | no | unique (global) |
| `priceDelta` | integer | no | `0` |
| `productId` | varchar FK | yes(?) | → `products.id` ON DELETE CASCADE |

#### `warehouses` — `Warehouse` (`src/modules/warehouses/entities/warehouse.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orgId` | varchar | yes | indexed |
| `name`, `location`, `manager` | varchar | no | |
| `capacityPercent` | integer | no | `0` |
| `createdAt` | datetime | no | |

#### `stocks` — `Stock` (`src/modules/inventory/entities/stock.entity.ts`) — **unused table**
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `productId` | varchar FK | yes(?) | → `products.id` ON DELETE CASCADE, eager |
| `warehouseId` | varchar FK | yes(?) | → `warehouses.id` ON DELETE CASCADE, eager |
| `quantity` | integer | no | `0` |

Constraint: `@Unique(['product', 'warehouse'])`.

#### `stock_movements` — `StockMovement` (`src/modules/inventory/entities/stock-movement.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orgId` | varchar | yes | indexed |
| `productId`, `productName` | varchar | no | snapshot (no FK) |
| `type` | varchar | no | `'in' \| 'out' \| 'transfer' \| 'adjustment'` |
| `quantity` | integer | no | |
| `sourceWarehouse`, `destinationWarehouse`, `date`, `user` | varchar | no | |
| `description` | varchar | no | `''` |
| `createdAt` | datetime | no | |

#### `orders` — `Order` (`src/modules/orders/entities/order.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orgId` | varchar | yes | indexed |
| `orderNumber` | varchar | no | not unique in DB |
| `customerId` | varchar | no | indexed; plain string, no FK |
| `customerName` | varchar | no | snapshot |
| `date` | varchar | no | Jalali string |
| `channel` | varchar | no | `'website'`; enum `website\|instagram\|ai_assistant\|in_person\|phone` |
| `orderStatus` | varchar | no | `'pending_confirmation'`; enum `pending_confirmation\|processing\|shipped\|delivered\|cancelled` |
| `paymentStatus` | varchar | no | `'unpaid'`; enum `paid\|partially_paid\|unpaid\|refunded` |
| `discount`, `tax`, `shipping`, `totalAmount` | integer | no | `0` |
| `notes` | varchar | yes | |
| `createdAt`, `updatedAt` | datetime | no | |

Relations: `items` OneToMany eager cascade; `timeline` OneToMany eager cascade.

#### `order_items` — `OrderItem` (`src/modules/orders/entities/order-item.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orderId` | varchar FK | yes(?) | → `orders.id` ON DELETE CASCADE |
| `productId`, `productName` | varchar | no | snapshot |
| `quantity`, `unitPrice` | integer | no | |
| `discount` | integer | no | `0` (absolute Toman per line) |

#### `order_timeline` — `OrderTimeline` (`src/modules/orders/entities/order-timeline.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orderId` | varchar FK | yes(?) | → `orders.id` ON DELETE CASCADE |
| `status` | varchar | no | |
| `date` | varchar | **no, no default** | required (source of the order-creation bug) |
| `note` | varchar | no | |

#### `quotations` — `Quotation` (`src/modules/quotations/entities/quotation.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orgId` | varchar | yes | indexed |
| `quotationNumber` | varchar | no | not unique |
| `customerId`, `customerName` | varchar | no | snapshot, no FK |
| `issueDate`, `expiryDate` | varchar | no | |
| `status` | varchar | no | `'pending'`; enum `pending\|accepted\|rejected\|expired\|draft` |
| `taxPercent`, `shippingCost`, `totalAmount` | integer | no | `10`, `0`, `0` |
| `description`, `terms` | varchar | yes | |
| `createdAt`, `updatedAt` | datetime | no | |

Relation: `items` OneToMany eager cascade.

#### `quotation_items` — `QuotationItem` (`src/modules/quotations/entities/quotation-item.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `quotationId` | varchar FK | yes(?) | → `quotations.id` ON DELETE CASCADE |
| `productId`, `productName` | varchar | no | snapshot |
| `quantity`, `unitPrice` | integer | no | |
| `discountPercent` | integer | no | `0` |

#### `invoices` — `Invoice` (`src/modules/invoices/entities/invoice.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orgId` | varchar | yes | indexed |
| `invoiceNumber` | varchar | no | not unique |
| `orderId` | varchar | yes | indexed; plain string, no FK |
| `customerName` | varchar | no | snapshot |
| `issueDate`, `dueDate` | varchar | no | |
| `amount`, `paidAmount` | integer | no | `0` |
| `status` | varchar | no | `'issued'`; enum `issued\|paid\|overdue\|cancelled` |
| `paymentStatus` | varchar | no | `'unpaid'`; same union as order |
| `createdAt`, `updatedAt` | datetime | no | |

Relations: `items` OneToMany eager cascade; `payments` OneToMany eager cascade.

#### `invoice_items` — `InvoiceItem` (`src/modules/invoices/entities/invoice-item.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `invoiceId` | varchar FK | yes(?) | → `invoices.id` ON DELETE CASCADE |
| `description` | varchar | no | product name |
| `quantity`, `unitPrice` | integer | no | |

#### `payments` — `Payment` (`src/modules/invoices/entities/payment.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `invoiceId` | varchar FK | yes(?) | → `invoices.id` ON DELETE CASCADE |
| `amount` | integer | no | |
| `method` | varchar | no | `'card'` |
| `date` | varchar | no | Jalali string |
| `createdAt` | datetime | no | |

#### `notifications` — `Notification` (`src/modules/notifications/entities/notification.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orgId` | varchar | yes | indexed |
| `title`, `description`, `time` | varchar | no | |
| `read` | boolean | no | `false` |
| `icon` | varchar | no | `'notifications'` |
| `createdAt` | datetime | no | |

#### `notification_preferences` — `NotificationPreference` (`src/modules/notifications/entities/notification-preference.entity.ts`) — **unused**
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orgId` | varchar | yes | indexed |
| `newOrderAlert`, `lowStockAlert`, `overdueInvoiceAlert` | boolean | no | `true` |

#### `business_profiles` — `BusinessProfile` (`src/modules/settings/entities/business-profile.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orgId` | varchar | yes | indexed |
| `businessName` | varchar | no | `'فروشگاه دیجی‌آرتا'` |
| `phone` | varchar | no | `'021-88776655'` |
| `email` | varchar | no | `'info@digiarta.ir'` |
| `address` | varchar | no | `'تهران، خیابان ولیعصر'` |

#### `business_settings` — `BusinessSetting` (`src/modules/settings/entities/business-setting.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orgId` | varchar | yes | indexed |
| `currency` | varchar | no | `'toman'` |
| `calendar` | varchar | no | `'jalali'` |
| `defaultTaxPercent` | integer | no | `10` |
| `defaultDiscountPercent` | integer | no | `0` |
| `allowNegativeStock` | boolean | no | `false` |
| `invoicePrefix` | varchar | no | `'INV'` |
| `aiTone` | varchar | no | `'pro'` |
| `vipThresholdToman` | integer | no | `50000000` (unused) |
| `inactiveCustomerDays` | integer | no | `45` (unused) |

#### `content_records` — `ContentRecord` (`src/modules/content-studio/entities/content-record.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `orgId` | varchar | yes | indexed |
| `type`, `topic`, `tone`, `title`, `hashtags`, `cta` | varchar | no | |
| `body` | text | no | |
| `createdAt` | datetime | no | |

#### `plans` — `Plan` (`src/modules/subscriptions/entities/plan.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `code` | varchar | no | unique (`starter\|pro\|enterprise`) |
| `name` | varchar | no | |
| `priceToman` | integer | no | `0` |
| `monthlyTokenLimit` | integer | no | `10000` |
| `monthlyImageLimit` | integer | no | `5` |
| `maxProducts` | integer | no | `50` |
| `maxWarehouses` | integer | no | `1` |
| `features` | simple-json | no | `{ocr, contentStudio, analytics, accounting}` booleans |

Seeded values: starter (0 Toman, 10,000 tokens, 5 images, 50 products, 1 warehouse, features ocr=false, contentStudio=true, analytics=true, accounting=false); pro (490,000, 150,000 tokens, 50 images, 10,000 products, 3 warehouses, all features true); enterprise (1,490,000, 1,000,000 tokens, 9,999 images, 100,000 products, 100 warehouses, all true).

#### `user_subscriptions` — `UserSubscription` (`src/modules/subscriptions/entities/user-subscription.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `userId` | varchar | no | unique (no FK) |
| `planId` | varchar FK | yes(?) | ManyToOne eager → `plans.id` (no onDelete) |
| `status` | varchar | no | `'active'`; enum `active\|expired\|pending` |
| `tokensUsed`, `imagesUsed`, `bonusTokens` | integer | no | `0` |
| `periodStart` | datetime | yes | |
| `createdAt`, `updatedAt` | datetime | no | |

#### `ai_usage_logs` — `AiUsageLog` (`src/modules/subscriptions/entities/ai-usage-log.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `userId` | varchar | no | no FK |
| `module` | varchar | no | `assistant\|content_studio\|ocr\|analytics` |
| `provider` | varchar | no | `'rule-based'`; enum `ai\|rule-based\|fallback` |
| `totalTokens` | integer | no | `0` |
| `isImage` | boolean | no | `false` |
| `createdAt` | datetime | no | |

#### `wallets` — `Wallet` (`src/modules/subscriptions/entities/wallet.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `userId` | varchar | no | unique |
| `balanceToman` | integer | no | `0` |
| `createdAt`, `updatedAt` | datetime | no | |

#### `wallet_transactions` — `WalletTransaction` (`src/modules/subscriptions/entities/wallet-transaction.entity.ts`)
| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | varchar PK | no | uuid |
| `userId` | varchar | no | no FK |
| `type` | varchar | no | `charge\|plan_purchase\|token_recharge\|admin_adjust` |
| `amountToman` | integer | no | signed (negative for purchases) |
| `description` | varchar | no | |
| `createdAt` | datetime | no | |

### E.2 ER diagram (actual tables)

```mermaid
erDiagram
  Role ||--o{ User : "has (roleId)"
  User ||--o{ RefreshToken : "owns (CASCADE)"
  User ||--o| UserSubscription : "userId (logical)"
  Plan ||--o{ UserSubscription : "planId"
  User ||--o| Wallet : "userId (logical)"
  User ||--o{ WalletTransaction : "userId (logical)"
  User ||--o{ AiUsageLog : "userId (logical)"

  Customer ||--o{ CustomerAddress : "customerId (CASCADE)"
  Customer ||--o{ CustomerContact : "customerId (CASCADE)"
  Customer ||--o{ Order : "customerId (logical, no FK)"
  Customer ||--o{ Quotation : "customerId (logical, no FK)"

  ProductCategory ||--o{ Product : "categoryEntityId (SET NULL)"
  Product ||--o{ ProductVariant : "productId (CASCADE)"
  Product ||--o{ Stock : "productId (CASCADE, table unused)"
  Warehouse ||--o{ Stock : "warehouseId (CASCADE, table unused)"
  Product ||--o{ StockMovement : "productId (logical snapshot)"
  Product ||--o{ OrderItem : "productId (logical snapshot)"
  Product ||--o{ QuotationItem : "productId (logical snapshot)"

  Order ||--|{ OrderItem : "orderId (CASCADE)"
  Order ||--o{ OrderTimeline : "orderId (CASCADE)"
  Order ||--o| Invoice : "orderId (logical, no FK)"

  Quotation ||--|{ QuotationItem : "quotationId (CASCADE)"
  Invoice ||--|{ InvoiceItem : "invoiceId (CASCADE)"
  Invoice ||--o{ Payment : "invoiceId (CASCADE)"

  User {
    uuid id PK
    string fullName
    string email UK
    string organizationId
    string passwordHash
    boolean isActive
    uuid roleId FK
  }
  OrganizationPlaceholder["o r g a n i z a t i o n (no table; organizationId = first user id)"]
  Order {
    uuid id PK
    string orgId
    string orderNumber
    string customerId
    string customerName
    string date
    string channel
    string orderStatus
    string paymentStatus
    int discount
    int tax
    int shipping
    int totalAmount
  }
  OrderTimeline {
    uuid id PK
    uuid orderId FK
    string status
    string date
    string note
  }
  Quotation {
    uuid id PK
    string orgId
    string quotationNumber
    string customerId
    string customerName
    string issueDate
    string expiryDate
    string status
    int taxPercent
    int shippingCost
    int totalAmount
  }
  Invoice {
    uuid id PK
    string orgId
    string invoiceNumber
    string orderId
    string customerName
    string issueDate
    string dueDate
    int amount
    int paidAmount
    string status
    string paymentStatus
  }
  Product {
    uuid id PK
    string orgId
    string name
    string sku
    string category
    int purchasePrice
    int sellingPrice
    int minStock
    int stockCentral
    int stockStore
    int stockOther
    int salesCount
  }
  Customer {
    uuid id PK
    string orgId
    string name
    string phone
    string email
    string type
    string status
    int totalPurchases
    int ordersCount
  }
  BusinessProfile {
    uuid id PK
    string orgId
    string businessName
    string phone
    string email
    string address
  }
  BusinessSetting {
    uuid id PK
    string orgId
    string currency
    string calendar
    int defaultTaxPercent
    int defaultDiscountPercent
    boolean allowNegativeStock
    string invoicePrefix
    string aiTone
  }
```

### E.3 Indexes, unique constraints, and cascade summary

- Indexed (`@Index`): `users.organizationId`; `orgId` on `products`, `customers`, `warehouses`, `stocks? (no)`, `stock_movements`, `orders`, `quotations`, `invoices`, `notifications`, `notification_preferences`, `business_profiles`, `business_settings`, `content_records`; `orders.customerId`; `invoices.orderId`.
- Unique: `roles.name`, `users.email`, `refresh_tokens.tokenHash`, `product_categories.name`, `product_variants.sku`, `plans.code`, `user_subscriptions.userId`, `wallets.userId`, and `stocks (productId, warehouseId)`.
- Not unique (app-checked only, race-prone): `products.sku` (per org), `warehouses.name` (per org), `orders.orderNumber`, `quotations.quotationNumber`, `invoices.invoiceNumber`, `invoices.orderId`.
- Cascades: `refresh_tokens`, `customer_addresses`, `customer_contacts`, `product_variants`, `stocks`, `order_items`, `order_timeline`, `quotation_items`, `invoice_items`, `payments` → parent CASCADE; `products.categoryEntityId` → SET NULL. All other relations (orders→customers, invoices→orders, subscriptions→users, wallets→users, usage logs) are plain strings without FK constraints.
- Soft deletion: not implemented.

### E.4 Entity ↔ workflow map

- Order creation touches `orders`, `order_items`, `order_timeline`, `products` (stock/salesCount), `customers` (aggregates), and reads `business_settings`.
- Quotation conversion reads `quotations`/`quotation_items`, calls order creation, updates `quotations.status`.
- Invoice creation reads `orders`/`order_items` and writes `invoices`/`invoice_items`; payments write `payments` and update `invoices`.
- Inventory adjust writes `products` stock columns and `stock_movements`.
- AI features read domain tables for context and write `content_records` (text) and `ai_usage_logs` + `user_subscriptions`; billing writes `wallets`/`wallet_transactions` and `user_subscriptions`.
- Dashboard/analytics/accounting are read-only projections over `orders`/`order_items`/`products`/`customers`/`invoices`.

---

## F. Authentication and Authorization

### F.1 Registration (`POST /api/v1/auth/register`)

1. `AuthService.register` checks `usersService.findByEmailWithPassword(dto.email)`; conflict → 409.
2. `bcrypt.hash(password, 10)`.
3. `UsersService.createUser`: ensures role (`roleName ?? 'manager'`), lowercases email, saves user, then if `organizationId` empty sets it to the new user's own `id` (so each registered user is their own organization).
4. Issues tokens immediately.

### F.2 Login (`POST /api/v1/auth/login`)

- Lookup is by **email only**, case-insensitive (`identifier` is not checked against phone despite UI wording).
- bcrypt compare; failure → 401 `نام کاربری یا رمز عبور اشتباه است.`
- `isActive` is not checked.
- Issues `AuthResponse`: `user.organizationId = user.organizationId || user.id`.

### F.3 Tokens

- **Access token**: JWT HS256 signed with `JWT_ACCESS_SECRET` (dev fallback `'bizora-dev-access-secret-2026'` in non-prod), payload `{sub, email, role, orgId, fullName}`, TTL `JWT_ACCESS_EXPIRES_IN` (default `15m`). Verified by `JwtStrategy` (Bearer header).
- **Refresh token**: `randomBytes(48).toString('hex')`; only its SHA-256 hash is stored in `refresh_tokens` with `expiresAt` computed from `JWT_REFRESH_EXPIRES_IN` (default 7d). The raw token is returned to the client once.
- **Rotation**: `refresh()` finds by hash, rejects unknown/revoked/expired (401), marks the presented token revoked, cleans up tokens expired >24h ago, issues a new pair.
- **Reuse detection**: presenting a revoked token revokes **all** non-revoked refresh tokens of that user and returns 401.
- **Logout**: revokes the presented refresh token only. Access token stays valid until expiry. No token blacklist.
- No refresh-token cookie; body-based. `JWT_REFRESH_SECRET` is never used.

### F.4 Password storage and recovery

- bcryptjs, cost 10. `passwordHash` column is `select: false`; queried explicitly in `findByEmailWithPassword`.
- Password recovery is **not implemented**. `POST /auth/forgot-password` always throws 501 (`NotImplementedException`); it only checks `SMTP_HOST`/`RESEND_API_KEY` presence to choose the Persian message. No reset tokens, no mailer.

### F.5 Guards, roles, permissions

- Global guards: `RateLimitGuard` → `JwtAuthGuard` → `RolesGuard`.
- `@Public()` bypasses JWT (and rate limit still applies). `@Roles('admin','manager')` is used on: `DELETE /customers/:id`, `DELETE /products/:id`, `DELETE /orders/:id`, `PATCH /inventory/adjust`, `POST /inventory/adjust`, `PUT /settings`, and admin subscription endpoints (`admin/usage`, `admin/recharge/:userId`, `admin/wallets`, `admin/wallets/:userId/adjust`, `PATCH plans/:id`, `admin` role only).
- Role names come from `roles.name`. System creates only `admin` (bootstrap/env seed and demo seed) and `manager` (all self-registrations). `RolesGuard` compares JWT `role` string. No granular permission system.
- Feature/limit checks are separate, in `SubscriptionsService`: `assertCanUseAi` (quota), `assertCanUseFeature` (`ocr`/`accounting`), `assertCanCreateProduct`, `assertCanCreateWarehouse`. Admin role bypasses all.
- No endpoint exposes user management, role assignment, organization management, or membership. `UsersService.findAll` is used only by admin subscription reports.

### F.6 Organization membership and isolation

- There is no `Organization` table. `organizationId` is a string on `User`, set to the user's own id at registration (existing members cannot be added to another org).
- JWT carries `orgId` (user's `organizationId`); `@CurrentUser()` returns `orgId: payload.orgId || payload.sub`. All domain queries filter `orgId = user.orgId`.
- Isolation gaps/bugs are listed in section H of `docs/PROJECT_STATUS.md`; the main ones: `POST /quotations` and `duplicate` omit `orgId`; scheduler-created notifications have null `orgId`; uploads are unscoped; subscription/wallet data are per-user rather than per-org; admin endpoints are global by design.

### F.7 Session handling (backend perspective)

Stateless access tokens; stateful refresh tokens in DB. No server-side session. The frontend stores tokens in `localStorage` or `sessionStorage`.

### F.8 Security limitations and risks (summary)

- Default dev JWT secret fallback if env is unset in non-production; prod fail-fast covers only production.
- Weak refresh secret handling (env validated but unused), no refresh-token family/id beyond per-user revocation on reuse.
- No rate-limit persistence (per process, per `ip:path`).
- Default demo credentials seeded in non-production (`SEED_DEMO` logic); docs deliberately omit them.
- Registration allows role `manager` by default, which passes most `@Roles('admin','manager')` checks.
- No password reset, no email verification, no account lockout, no `isActive` enforcement.
- Uploaded files are publicly accessible under `/uploads` and are not org-scoped.
- Swagger can be enabled in prod via env flag.
- All validation error details are returned to clients (acceptable, noted).

---

## G. Backend Business Logic (actual implementation)

### G.1 Organizations and users
Implemented only as user-level `organizationId` and role assignment. No organization CRUD, invitations, or multi-user org membership. Registration creates an isolated tenant per user.

### G.2 Products and inventory
- Product CRUD (`products.service.ts`), SKU conflict per org, plan product-count cap for non-admins.
- Stock is denormalized into three counters on `Product` (`stockCentral`, `stockStore`, `stockOther`). Warehouses are separate metadata records; the `stocks` table is unused.
- Inventory adjustment (`inventory.service.ts`) changes one counter atomically in a transaction and logs a `StockMovement`. Negative result blocked unless `BusinessSetting.allowNegativeStock`.
- Order stock reservation drains central → store → other; restore puts everything back into `central` (not the original buckets).
- Low-stock condition everywhere: `stockCentral + stockStore + stockOther <= minStock`.

### G.3 Customers
- CRUD + notes. `type` is manually selected (no automatic segmentation despite older docs claiming rule-based segmentation; `BusinessRulesService` only counts `type === 'vip'`).
- Aggregate fields `ordersCount`, `totalPurchases`, `lastPurchaseDate` are maintained by order create/update/status/delete; not recalculated from orders.
- Customer delete is hard; orders/quotations retain `customerId`/`customerName` snapshots.

### G.4 Orders
- Create: transaction with customer/product/settings lookups, stock reservation, server-side pricing (`calcOrderTotals`), order number generation, customer aggregate update, timeline entry. **Broken at timeline insert** (missing `date`).
- Update: blocks cancelled orders; optional item replacement (restore + re-reserve); recomputes totals; adjusts customer aggregates including customer change.
- Status: transition whitelist; cancel restores stock and customer aggregates; appends timeline (currently broken by `timestamp` vs `date`).
- Delete: restores stock/aggregates if not cancelled; hard delete.
- Payment status is never changed automatically by invoice payments; it can only be set at creation (`unpaid`) or via `PATCH /orders/:id` `paymentStatus`.

### G.5 Quotations
- Deterministic Persian AI draft (`buildDeterministicDraft`) — real implementation, no external AI.
- Create/duplicate/convert/delete as in section D.8. Unit prices come from client input. Missing `orgId` persistence. Convert calls order creation and marks accepted.

### G.6 Invoices and payments
- `createFromOrder` with duplicate (409), cancelled (400) guards; due date +10 days; invoice state derived from order payment status at creation.
- `recordPayment` with remaining/overpayment checks; appends payment; updates paid/partially paid. No transaction; no order sync; no refunds; overdue never computed.

### G.7 Wallet and transactions
- Per-user wallet, auto-created on read. Balance changes only through: `chargeMyWallet` (disabled in prod/default), `adminAdjustWallet` (signed, non-negative guard), `upgradePlan` (debit plan price for non-admin), `rechargeTokens` (debit 1 Toman per token for non-admin). Each balance change and `WalletTransaction` insert run inside `dataSource.transaction`.
- `wallet-transactions` list returns last 20.

### G.8 Subscriptions and plans
- Plan rows seeded; per-user subscription auto-created; monthly reset by UTC month; quotas checked in products, warehouses, AI features, accounting/OCR.
- Upgrade deducts wallet and assigns plan (wallet tx in its own transaction, subscription save outside it). Tokens recharge adds `bonusTokens` after separate wallet transaction. Recharge and upgrade UI call them; plan editing is API-only.
- Features object: `contentStudio` and `analytics` flags exist but code only enforces `ocr` and `accounting`; `contentStudio` and `analytics` feature flags are never checked.

### G.9 AI services
See section H and `docs/BUSINESS_LOGIC.md` §G. Summarized: gateway with rule-based/SVG fallbacks; assistant tools; content generation; deterministic analytics answer; OCR draft. Token usage estimated and stored in `user_subscriptions.tokensUsed` + `ai_usage_logs`.

### G.10 Dashboard and analytics
All metrics are computed in memory from org-scoped rows: revenue over non-cancelled orders, COGS with 70% fallback margin, net profit, margin, inventory value, category/channel/monthly series, top products. `BusinessRulesService` produces deterministic insights. No caching, no SQL aggregation.

### G.11 Settings
Profile and business settings CRUD (whitelisted fields). Several stored settings are not used by any logic (listed in C.15).

### G.12 Notifications
Persistent notifications seeded and/or generated by alert rules; frontend marks read. No email/SMS/push delivery. Hourly timer generates alerts with a bug when called globally.

### G.13 Accounting
Computed read-only overview (P&L, cash flow, accounts, journal entries, receivables) plus OCR draft endpoint. No ledger persistence, no manual journal entries, no invoice cancellation/refunds.

### G.14 Uploads
Local disk storage for product images, public static serving.

### G.15 Modules discovered beyond the requested list
- `business-rules` (dashboard insights), `uploads`, `subscriptions` (plans/wallet/usage), `accounting`, `assistant`, `content-studio` (all documented above).
- No domain module exists for organizations, user management, notifications delivery, purchases/suppliers, or payments through a real gateway.

---

## H. External Integrations

### H.1 AI provider (OpenAI-compatible HTTP API) — `src/modules/ai/ai-gateway.service.ts`

- **Configuration**: `AI_API_KEY`, `AI_API_URL`, `AI_CHAT_MODEL` / `AI_MODEL`, `AI_PREVIEW_MODEL`, `AI_VIDEO_MODEL`, `AI_TIMEOUT_MS`, `AI_PREVIEW_TIMEOUT_MS`.
- **Chat**: `POST {AI_API_URL}/chat/completions` with `{model, messages}`; `Authorization: Bearer <key>`; 2 attempts on network error or HTTP ≥500; non-OK or empty content → fallback. Request flow: caller builds prompts → `completeChat` → response trimmed → usage counters updated.
- **Streaming chat**: same endpoint with `stream: true`; parses `data:` lines until `[DONE]`; calls `onChunk` per delta; if no text or error → emits fallback text word-by-word.
- **Image**: `POST {AI_API_URL}/images/generations` `{model, prompt, size:'1024x1024'}`; accepts `url` or `b64_json`; fallback inline SVG data URI.
- **Video**: `POST {AI_API_URL}/videos/generations` `{model, prompt}`; expects `data[0].url`; otherwise fallback returns a Persian storyboard from `completeChat` (or static 3-scene text) with no video URL.
- **Error handling**: all network/parse failures are caught; warnings logged for chat/image/video fallback; no retries for image/video; abort via `AbortController`.
- **Fallback availability**: every AI feature works without credentials (rule-based reply, deterministic content, SVG image, storyboard, OCR sample JSON).
- **Usage tracking**: provider-side token counts only kept in memory (`AiUsageStats`); app billing uses estimated tokens (see BUSINESS_LOGIC §E).

### H.2 Payments
No payment gateway integration. Wallet top-ups are manual via admin adjustment (or dev-only self-charge flag). Plan purchases/token recharges only move internal wallet balances.

### H.3 SMS / Email
None implemented. SMTP/Resend env names are checked by `forgot-password` only; no mailer package in dependencies.

### H.4 File storage
Local filesystem `uploads/` at process cwd; static serving `/uploads`; relative URL returned. No cloud storage, no cleanup, no per-org paths.

### H.5 Other external APIs
None (no analytics/CRM/marketplace integrations). Frontend loads Google Fonts and Material Icons from Google Fonts CDN in `index.html`.

---

## Testing and build commands (reference)

- Build: `npm run build` (`nest build`), start: `npm run start:dev`, prod start: `npm run start:prod` after build.
- Unit tests: `npm run test` (Jest, `src/**/*.spec.ts`; includes `app.controller.spec.ts`, `money.util.spec.ts`, `jalali.util.spec.ts`).
- E2E: `npm run test:e2e` (`test/app.e2e-spec.ts`; documented in `docs/MVP_IMPLEMENTATION_CHECKLIST.md` as blocked by Jest ESM transform of `@nestjs/typeorm`). Note the e2e suite expects order status/cancel flows to pass, which conflicts with the timeline bug documented above.
- Lint/format scripts exist in `package.json` (`eslint --fix`, `prettier`).

---

*See also: `docs/BUSINESS_LOGIC.md`, `docs/API_INTEGRATION_MAP.md`, `docs/ARCHITECTURE.md`, `docs/PROJECT_STATUS.md`, `docs/AI_DEVELOPER_GUIDE.md`.*
