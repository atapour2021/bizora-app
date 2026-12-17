# Backend tests

[Documentation index](../README.md)

- **Kind**: test
- **Source**: [`src/app.controller.spec.ts`](../../../src/app.controller.spec.ts) (23 lines)
- **Source**: [`src/common/utils/money.util.spec.ts`](../../../src/common/utils/money.util.spec.ts) (33 lines)
- **Source**: [`src/common/utils/jalali.util.spec.ts`](../../../src/common/utils/jalali.util.spec.ts) (11 lines)
- **Source**: [`test/app.e2e-spec.ts`](../../../test/app.e2e-spec.ts) (366 lines)
- **Source**: [`test/jest-e2e.json`](../../../test/jest-e2e.json) (13 lines)

## Purpose

Unit tests for the starter app controller, money helpers, and Jalali helpers, plus a supertest e2e suite for auth/products/orders/quotations/invoices flows.

## Notes

- Only four unit specs exist. There are no service tests for orders, quotations, subscriptions, or invoices.
- Per the existing checklist, the e2e suite can fail on Jest ESM transform of `@nestjs/typeorm`. Its expectations also assume order creation succeeds, which the P0 timeline bug prevents.

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
