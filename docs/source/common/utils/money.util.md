# money.util

[Documentation index](../../README.md)

- **Kind**: util
- **Source**: [`src/common/utils/money.util.ts`](../../../../src/common/utils/money.util.ts) (32 lines)

## Purpose

Money helpers: integer Toman conversion, percentage calculations, and `calcOrderTotals` (subtotal, line discounts, order discount, tax, shipping, total).

## Notes

- All amounts are integer Toman.
- Covered by `money.util.spec.ts`.

## Structure

**Exported functions**

| Function | Signature | Async |
|---|---|---|
| `toTomanInt` | `(value: number): number` | no |
| `calcPercentageAmount` | `(base: number, percent: number): number` | no |
| `calcOrderTotals` | `(items: ReadonlyArray<{ quantity: number; unitPrice: number; discount: number }>, orderDiscount: number, taxPercent: number, shipping: number): { subtotal: number; tax: number; totalAmount: number }` | no |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
