# Bizora Frontend-to-Backend API Mapping

Base URL: `http://localhost:3000/api/v1`

| Frontend Feature / Service | Method & Endpoint | Description |
|---|---|---|
| Auth (`/login`, `/register`) | `POST /auth/login`, `POST /auth/register`, `POST /auth/refresh`, `POST /auth/logout` | JWT + refresh token rotation |
| Dashboard (`/dashboard`) | `GET /dashboard/summary` | Dynamic KPIs, sales chart series, recent orders, low-stock alerts, top products, recent customers, insights |
| Orders (`/orders`) | `GET /orders`, `GET /orders/:id`, `POST /orders`, `PATCH /orders/:id`, `PATCH /orders/:id/status`, `DELETE /orders/:id` | Full order CRUD, dynamic totals, inventory validation, status transitions & timeline |
| Customers (`/customers`) | `GET /customers`, `GET /customers/:id`, `POST /customers`, `PATCH /customers/:id`, `POST /customers/:id/notes`, `DELETE /customers/:id` | Customer CRUD, rule-based segmentation (`new`, `regular`, `vip`, `inactive`), notes |
| Products (`/products`) | `GET /products`, `GET /products/:id`, `POST /products`, `PATCH /products/:id`, `DELETE /products/:id` | Product CRUD, SKU uniqueness, categories, warehouse stock aggregation |
| Inventory (`/inventory`) | `GET /inventory/overview`, `GET /inventory/movements`, `POST /inventory/adjust`, `POST /inventory/transfer`, `GET /warehouses`, `POST /warehouses` | Multi-warehouse stock tracking, StockMovement audit trail, negative-stock guard |
| Quotations (`/quotations`) | `GET /quotations`, `GET /quotations/:id`, `POST /quotations`, `POST /quotations/ai-draft`, `POST /quotations/:id/duplicate`, `POST /quotations/:id/convert`, `DELETE /quotations/:id` | Deterministic quotation builder, pricing, conversion to order |
| Invoices (`/invoices`) | `GET /invoices`, `POST /invoices/from-order/:orderId`, `POST /invoices/:id/payments` | Invoice generation, partial/full payments, overdue detection |
| Analytics (`/analytics`) | `GET /analytics/summary?range=3m|6m|12m`, `POST /analytics/ask` | DB-driven Highcharts series & deterministic Q&A |
| Assistant (`/assistant`) | `GET /assistant/suggestions`, `POST /assistant/chat` | Rule-based Persian/English intent & entity matching against SQLite |
| Content Studio (`/content-studio`) | `GET /content-studio/history`, `POST /content-studio/generate`, `DELETE /content-studio/:id` | Template & rule-based Persian content generation + history |
| Settings (`/settings`) | `GET /settings`, `PUT /settings` | Business profile, tax/currency/inventory/AI rule preferences |
| Notifications (Header) | `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` | Persistent notification list & unread count |
