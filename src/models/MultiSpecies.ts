import type { PopulationModel, ParamDef } from './types';

const paramDefs: ParamDef[] = [
  {
    key: 'r1',
    label: '物种1增长率',
    symbol: 'r₁',
    min: 0.01,
    max: 3,
    step: 0.01,
    default: 0.8,
    description: '资源物种内禀增长率（占位）',
  },
  {
    key: 'r2',
    label: '物种2增长率',
    symbol: 'r₂',
    min: -2,
    max: 3,
    step: 0.01,
    default: -0.2,
    description: '中级物种净增长率（占位）',
  },
  {
    key: 'r3',
    label: '物种3死亡率',
    symbol: 'r₃',
    min: -2,
    max: 1,
    step: 0.01,
    default: -0.15,
    description: '顶级捕食者死亡率（占位）',
  },
  {
    key: 'a12',
    label: '物种1→2 相互作用',
    symbol: 'a₁₂',
    min: 0,
    max: 0.3,
    step: 0.001,
    default: 0.02,
    description: '占位参数',
  },
  {
    key: 'a21',
    label: '物种2→1 相互作用',
    symbol: 'a₂₁',
    min: 0,
    max: 0.3,
    step: 0.001,
    default: 0.008,
    description: '占位参数',
  },
  {
    key: 'a23',
    label: '物种2→3 相互作用',
    symbol: 'a₂₃',
    min: 0,
    max: 0.3,
    step: 0.001,
    default: 0.015,
    description: '占位参数',
  },
  {
    key: 'a32',
    label: '物种3→2 相互作用',
    symbol: 'a₃₂',
    min: 0,
    max: 0.3,
    step: 0.001,
    default: 0.005,
    description: '占位参数',
  },
];

export const MultiSpecies: PopulationModel = {
  name: '多物种扩展 (占位)',
  description:
    '三营养级食物链占位模型（教学扩展点）：广义 Gause 型 dNi/dt = ri·Ni + Σj aij·Ni·Nj。可扩展为 Rosenzweig-MacArthur、Holling II 功能响应、竞争模型等。',
  species: ['Resource (N₁)', 'Consumer (N₂)', 'Top Predator (N₃)'],
  paramDefs,
  hasEquilibria: false,
  hasJacobian: false,

  derivatives(state: number[], params: Record<string, number>): number[] {
    const [N1, N2, N3] = state;
    const r1 = params.r1 ?? 0.8;
    const r2 = params.r2 ?? -0.2;
    const r3 = params.r3 ?? -0.15;
    const a12 = params.a12 ?? 0.02;
    const a21 = params.a21 ?? 0.008;
    const a23 = params.a23 ?? 0.015;
    const a32 = params.a32 ?? 0.005;

    const dN1 = r1 * N1 - a12 * N1 * N2;
    const dN2 = r2 * N2 + a21 * N1 * N2 - a23 * N2 * N3;
    const dN3 = r3 * N3 + a32 * N2 * N3;

    return [dN1, dN2, dN3];
  },
};

export default MultiSpecies;
