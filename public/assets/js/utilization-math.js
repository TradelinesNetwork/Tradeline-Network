// Educational arithmetic only; this does not estimate a credit score.
export function calculateUtilization(balance, limit, addedLimit) {
  const values = [balance, limit, addedLimit];
  if (values.some(value => !Number.isFinite(value) || value < 0) || limit === 0) return null;
  return {
    current: balance / limit * 100,
    projected: balance / (limit + addedLimit) * 100,
  };
}