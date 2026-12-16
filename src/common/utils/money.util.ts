/**
 * Decimal-safe monetary utilities for Toman (integer-based arithmetic).
 */
export function toTomanInt(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.round(value);
}

export function calcPercentageAmount(base: number, percent: number): number {
  const safeBase = toTomanInt(base);
  const safePercent = Math.max(0, Math.min(100, percent));
  return Math.round((safeBase * safePercent) / 100);
}

export function calcOrderTotals(
  items: ReadonlyArray<{ quantity: number; unitPrice: number; discount: number }>,
  orderDiscount: number,
  taxPercent: number,
  shipping: number,
): { subtotal: number; tax: number; totalAmount: number } {
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, toTomanInt(item.quantity) * toTomanInt(item.unitPrice) - toTomanInt(item.discount)),
    0,
  );
  const afterDiscount = Math.max(0, subtotal - toTomanInt(orderDiscount));
  const tax = calcPercentageAmount(afterDiscount, taxPercent);
  const totalAmount = Math.max(0, afterDiscount + tax + toTomanInt(shipping));
  return { subtotal, tax, totalAmount };
}
