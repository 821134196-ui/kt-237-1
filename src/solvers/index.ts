import type { ODESolver, SolverType } from './types';
import { EulerSolver } from './EulerSolver';
import { RK4Solver } from './RK4Solver';

export * from './types';

export function createSolver(type: SolverType): ODESolver {
  switch (type) {
    case 'euler':
      return EulerSolver;
    case 'rk4':
      return RK4Solver;
    default:
      return RK4Solver;
  }
}

export const SOLVER_LIST: Array<{
  type: SolverType;
  name: string;
  description: string;
  order: number;
}> = [
  {
    type: 'euler',
    name: EulerSolver.name,
    description: '一阶精度，适合演示数值误差与稳定性',
    order: EulerSolver.order,
  },
  {
    type: 'rk4',
    name: RK4Solver.name,
    description: '四阶精度，推荐默认使用',
    order: RK4Solver.order,
  },
];
