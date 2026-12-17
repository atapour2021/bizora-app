import { calcOrderTotals, calcPercentageAmount, toTomanInt } from './money.util';

describe('money.util', () => {
  it('toTomanInt rounds finite numbers and returns 0 for non-finite', () => {
    expect(toTomanInt(1234.6)).toBe(1235);
    expect(toTomanInt(-50)).toBe(-50);
    expect(toTomanInt(Number.NaN)).toBe(0);
    expect(toTomanInt(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('calcPercentageAmount computes integer percentage clamped to 0..100', () => {
    expect(calcPercentageAmount(100000, 10)).toBe(10000);
    expect(calcPercentageAmount(100000, 0)).toBe(0);
    expect(calcPercentageAmount(100000, 150)).toBe(100000);
    expect(calcPercentageAmount(100000, -10)).toBe(0);
  });

  it('calcOrderTotals computes subtotal, tax, and totalAmount', () => {
    const res = calcOrderTotals(
      [
        { quantity: 2, unitPrice: 50000, discount: 5000 },
        { quantity: 1, unitPrice: 30000, discount: 0 },
      ],
      10000,
      10,
      15000,
    );
    expect(res.subtotal).toBe(125000);
    expect(res.tax).toBe(11500);
    expect(res.totalAmount).toBe(141500);
  });
});
