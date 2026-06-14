import type { PopulationModel, ParamDef } from './types';

const paramDefs: ParamDef[] = [
  {
    key: 'r',
    label: '猎物内禀增长率',
    symbol: 'r',
    min: 0.01,
    max: 3.0,
    step: 0.01,
    default: 1.0,
    description: '猎物在低密度下的自然增长率',
  },
  {
    key: 'K',
    label: '猎物环境容量',
    symbol: 'K',
    min: 10,
    max: 2000,
    step: 10,
    default: 500,
    description: 'Logistic 增长中猎物的最大承载量',
  },
  {
    key: 'alpha',
    label: '捕食效率',
    symbol: 'α',
    min: 0.001,
    max: 0.5,
    step: 0.001,
    default: 0.1,
    description: '单位时间内单个捕食者捕食猎物的概率系数',
  },
  {
    key: 'beta',
    label: '能量转化效率',
    symbol: 'β',
    min: 0.001,
    max: 0.5,
    step: 0.001,
    default: 0.05,
    description: '每捕食一个猎物转化为新捕食者的效率',
  },
  {
    key: 'm',
    label: '捕食者死亡率',
    symbol: 'm',
    min: 0.01,
    max: 2.0,
    step: 0.01,
    default: 0.3,
    description: '捕食者在无猎物时的自然死亡率',
  },
];

function classifyEquilibrium(trace: number, det: number): string {
  const disc = trace * trace - 4 * det;
  if (det < 0) return '鞍点 (Saddle)';
  if (Math.abs(trace) < 1e-8 && disc < 0) return '中心点 (Center)';
  if (disc > 0) {
    return trace < 0
      ? '稳定结点 (Stable node)'
      : '不稳定结点 (Unstable node)';
  }
  return trace < 0
    ? '稳定焦点 (Stable focus, damped oscillation)'
    : '不稳定焦点 (Unstable focus, growing oscillation)';
}

export const LogisticLV: PopulationModel = {
  name: 'Logistic 修正 LV',
  description:
    '带 Logistic 猎物增长的修正模型：dN/dt = rN(1-N/K) - αNP, dP/dt = βαNP - mP。破坏经典守恒律，通常呈现稳定焦点（阻尼振荡收敛至共存平衡点）。',
  species: ['Prey (N)', 'Predator (P)'],
  paramDefs,
  hasEquilibria: true,
  hasJacobian: true,

  derivatives(state: number[], params: Record<string, number>): number[] {
    const [N, P] = state;
    const r = params.r ?? 1;
    const K = params.K ?? 500;
    const alpha = params.alpha ?? 0.1;
    const beta = params.beta ?? 0.05;
    const m = params.m ?? 0.3;

    const dN = r * N * (1 - N / K) - alpha * N * P;
    const dP = beta * alpha * N * P - m * P;
    return [dN, dP];
  },

  equilibria(params: Record<string, number>) {
    const r = params.r ?? 1;
    const K = params.K ?? 500;
    const alpha = params.alpha ?? 0.1;
    const beta = params.beta ?? 0.05;
    const m = params.m ?? 0.3;

    const Nstar = m / (beta * alpha);
    const Pstar = (r / alpha) * (1 - Nstar / K);

    const result: Array<{ state: number[]; type?: string; label?: string }> = [];

    result.push({ state: [0, 0], type: '鞍点 (Saddle)', label: '双灭绝' });
    result.push({ state: [K, 0], type: '稳定结点 (Stable node)', label: '仅猎物' });

    if (Nstar > 0 && Nstar < K && Pstar > 0) {
      const J = this.jacobian?.([Nstar, Pstar], params) ?? [
        [0, 0],
        [0, 0],
      ];
      const trace = J[0][0] + J[1][1];
      const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
      result.push({
        state: [Nstar, Pstar],
        type: classifyEquilibrium(trace, det),
        label: '共存平衡点',
      });
    }

    return result;
  },

  jacobian(state: number[], params: Record<string, number>): number[][] {
    const [N, P] = state;
    const r = params.r ?? 1;
    const K = params.K ?? 500;
    const alpha = params.alpha ?? 0.1;
    const beta = params.beta ?? 0.05;
    const m = params.m ?? 0.3;

    const J11 = r * (1 - (2 * N) / K) - alpha * P;
    const J12 = -alpha * N;
    const J21 = beta * alpha * P;
    const J22 = beta * alpha * N - m;

    return [
      [J11, J12],
      [J21, J22],
    ];
  },
};

export default LogisticLV;
