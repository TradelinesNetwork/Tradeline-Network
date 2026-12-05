import { describe, it, expect } from 'bun:test';
import { calculateUtilization } from '../public/assets/js/utilization-math.js';

describe('uploaded credit lab arithmetic', () => {
  it('calculates the reference example without predicting scores', () => {
    expect(calculateUtilization(6000, 15000, 10000)).toEqual({ current: 40, projected: 24 });
  });
  it('keeps utilization unchanged when no limit is added', () => {
    expect(calculateUtilization(6000, 15000, 0)).toEqual({ current: 40, projected: 40 });
  });
  it('returns zero utilization for zero balances', () => {
    expect(calculateUtilization(0, 15000, 10000)).toEqual({ current: 0, projected: 0 });
  });
  it('does not hide balances that exceed the existing credit limit', () => {
    expect(calculateUtilization(20000, 10000, 10000)).toEqual({ current: 200, projected: 100 });
  });
  it('rejects a zero denominator, negative amounts, and nonfinite amounts', () => {
    expect(calculateUtilization(1000, 0, 1000)).toBeNull();
    expect(calculateUtilization(-1000, 10000, 1000)).toBeNull();
    expect(calculateUtilization(1000, 10000, NaN)).toBeNull();
  });
});