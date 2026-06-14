export function formatNumber(v: number, digits = 3): string {
  if (!isFinite(v)) return '∞';
  if (Math.abs(v) < 1e-6) return '0';
  if (Math.abs(v) >= 10000) return v.toExponential(digits);
  return v.toFixed(digits);
}

export function formatScientific(v: number, digits = 3): string {
  if (!isFinite(v)) return '∞';
  return v.toExponential(digits);
}
