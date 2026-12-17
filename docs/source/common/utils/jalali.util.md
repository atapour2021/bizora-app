# jalali.util

[Documentation index](../../README.md)

- **Kind**: util
- **Source**: [`src/common/utils/jalali.util.ts`](../../../../src/common/utils/jalali.util.ts) (12 lines)

## Purpose

Persian date helpers. `toJalaliDate` formats a Date (or date string) as a Persian-calendar date string. Used by orders, invoices, accounting, seed, and content fallback.

## Notes

- Orders/invoices/accounting use `toJalaliDate`; inventory uses `Intl.DateTimeFormat("fa-IR")` instead (inconsistency documented in PROJECT_STATUS P3-8).
- Covered by `jalali.util.spec.ts`.

## Structure

**Exported functions**

| Function | Signature | Async |
|---|---|---|
| `toJalaliDate` | `(date: Date): string` | no |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
