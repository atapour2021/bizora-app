import { calcOrderTotals, calcPercentageAmount, toTomanInt } from './money.util';

describe('money.util', () => {
  it('toTomanInt rounds and clamps negative values', () => {
    expect(toTomanInt(1234.6)).toBe(1235);
    expect(toTomanInt(-50)).toBe(0);
    expect(toTomanInt(Number.NaN)).toBe(0);
  });

  it('calcPercentageAmount computes integer percentage', () => {
    expect(calcPercentageAmount(100000, 10)).toBe(10000);
    expect(calcPercentageAmount(100000, 0)).toBe(0);
  });

  it('calcOrderTotals computes subtotal, discount, tax, shipping, totalAmount', () => {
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
    expect(res.discount).toBe(10000);
    expect(res.tax).toBe(11500);
    expect(res.shipping).toBe(15000);
    expect(res.totalAmount).toBe(141500);
  });
});
