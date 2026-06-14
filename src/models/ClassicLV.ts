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
    description: '猎物在无捕食者时的自然增长率',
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

export const ClassicLV: PopulationModel = {
  name: '经典 Lotka-Volterra',
  description:
    '经典捕食者-猎物方程组：dN/dt = rN - αNP, dP/dt = βαNP - mP。假设猎物指数增长，捕食者死亡率恒定，守恒量导致中性稳定周期振荡。',
  species: ['Prey (N)', 'Predator (P)'],
  paramDefs,
  hasEquilibria: true,
  hasJacobian: true,

  derivatives(state: number[], params: Record<string, number>): number[] {
    const [N, P] = state;
    const r = params.r ?? 1;
    const alpha = params.alpha ?? 0.1;
    const beta = params.beta ?? 0.05;
    const m = params.m ?? 0.3;

    const dN = r * N - alpha * N * P;
    const dP = beta * alpha * N * P - m * P;
    return [dN, dP];
  },

  equilibria(params: Record<string, number>) {
    const r = params.r ?? 1;
    const alpha = params.alpha ?? 0.1;
    const beta = params.beta ?? 0.05;
    const m = params.m ?? 0.3;

    const Nstar = m / (beta * alpha);
    const Pstar = r / alpha;

    return [
      { state: [0, 0], type: '鞍点 (Saddle)', label: '灭绝平衡点' },
      {
        state: [Nstar, Pstar],
        type: '中心点 (Center)',
        label: '共存平衡点',
      },
    ];
  },

  jacobian(state: number[], params: Record<string, number>): number[][] {
    const [N, P] = state;
    const r = params.r ?? 1;
    const alpha = params.alpha ?? 0.1;
    const beta = params.beta ?? 0.05;
    const m = params.m ?? 0.3;

    return [
      [r - alpha * P, -alpha * N],
      [beta * alpha * P, beta * alpha * N - m],
    ];
  },
};

export default ClassicLV;
