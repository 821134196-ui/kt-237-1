import type { PopulationModel } from '../models/types';
import { complexEigenvalues2x2, matrixToLatex } from '../utils/math';

export interface EquilibriumAnalysis {
  state: number[];
  label?: string;
  type?: string;
  jacobianLatex?: string;
  trace: number;
  det: number;
  discriminant: number;
  eigenvalues: string[];
  eigenvalueReal: number[];
  eigenvalueImag: number[];
  interpretation: string;
}

export function analyzeEquilibrium(
  model: PopulationModel,
  state: number[],
  params: Record<string, number>
): EquilibriumAnalysis | null {
  if (!model.jacobian || state.length !== 2) return null;

  const J = model.jacobian(state, params);
  const trace = J[0][0] + J[1][1];
  const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
  const disc = trace * trace - 4 * det;
  const ev = complexEigenvalues2x2(J);

  let interpretation = '';
  if (det < 0) {
    interpretation =
      '两实特征值异号：平衡点为鞍点。一个稳定流形 + 一个不稳定流形，绝大多数初值会远离该点（除稳定流形上的特殊解）。';
  } else if (Math.abs(trace) < 1e-6 && disc < 0) {
    interpretation =
      '一对纯虚共轭特征值：平衡点为中心点。附近解为闭合周期轨道，振幅由初值决定，中性稳定（不收敛也不发散）。';
  } else if (disc > 0 && trace < 0) {
    interpretation =
      '两负实特征值：稳定结点。所有解以指数方式单调收敛至平衡点。';
  } else if (disc > 0 && trace > 0) {
    interpretation =
      '两正实特征值：不稳定结点。所有解以指数方式远离平衡点。';
  } else if (disc < 0 && trace < 0) {
    interpretation =
      '一对实部为负的共轭复特征值：稳定焦点。解以阻尼振荡螺旋收敛至平衡点。';
  } else if (disc < 0 && trace > 0) {
    interpretation =
      '一对实部为正的共轭复特征值：不稳定焦点。解以增幅振荡螺旋远离平衡点（通常被非线性项捕获为极限环）。';
  } else {
    interpretation = '临界情形（迹=0且判别式=0），需更高阶项分析。';
  }

  return {
    state,
    jacobianLatex: matrixToLatex(J),
    trace,
    det,
    discriminant: disc,
    eigenvalues: ev.eigenvalues,
    eigenvalueReal: ev.real,
    eigenvalueImag: ev.imag,
    interpretation,
  };
}

export function classicLVEnergyLatex(): string {
  return 'E(N,P) = \\beta N - m \\ln N + \\alpha P - r \\ln P = \\text{const}';
}

export function classicLVPeriodLatex(): string {
  return 'T \\approx \\frac{2\\pi}{\\sqrt{r m}}';
}
