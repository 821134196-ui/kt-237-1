export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function linspace(a: number, b: number, n: number): number[] {
  if (n <= 1) return [a];
  const step = (b - a) / (n - 1);
  const out: number[] = new Array(n);
  for (let i = 0; i < n; i++) out[i] = a + i * step;
  return out;
}

export function complexEigenvalues2x2(
  J: number[][]
): {
  real: number[];
  imag: number[];
  eigenvalues: string[];
} {
  const a = J[0][0];
  const b = J[0][1];
  const c = J[1][0];
  const d = J[1][1];
  const trace = a + d;
  const det = a * d - b * c;
  const disc = trace * trace - 4 * det;

  if (disc >= 0) {
    const sqrtD = Math.sqrt(disc);
    const l1 = (trace + sqrtD) / 2;
    const l2 = (trace - sqrtD) / 2;
    return {
      real: [l1, l2],
      imag: [0, 0],
      eigenvalues: [l1.toFixed(4), l2.toFixed(4)],
    };
  }
  const real = trace / 2;
  const imag = Math.sqrt(-disc) / 2;
  return {
    real: [real, real],
    imag: [imag, -imag],
    eigenvalues: [
      `${real.toFixed(4)} + ${imag.toFixed(4)}i`,
      `${real.toFixed(4)} − ${imag.toFixed(4)}i`,
    ],
  };
}

export function matrixToLatex(M: number[][]): string {
  const rows = M.map((row) => row.map((v) => v.toFixed(3)).join(' & ')).join(' \\\\ ');
  return `\\begin{pmatrix} ${rows} \\end{pmatrix}`;
}

export function findLocalExtrema(xs: number[]): {
  maxima: number[];
  minima: number[];
} {
  const maxima: number[] = [];
  const minima: number[] = [];
  for (let i = 1; i < xs.length - 1; i++) {
    if (xs[i] > xs[i - 1] && xs[i] >= xs[i + 1]) maxima.push(xs[i]);
    if (xs[i] < xs[i - 1] && xs[i] <= xs[i + 1]) minima.push(xs[i]);
  }
  return { maxima, minima };
}
