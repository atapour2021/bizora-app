import { toJalaliDate } from './jalali.util';

describe('jalali.util', () => {
  it('formats a date into a non-empty Persian Jalali date string', () => {
    const formatted = toJalaliDate(new Date('2026-03-21T12:00:00Z'));
    expect(typeof formatted).toBe('string');
    expect(formatted.length).toBeGreaterThanOrEqual(8);
    expect(formatted).toContain('/');
  });
});
