import type { PopulationModel } from '../models/types';
import type { ODESolver } from '../solvers/types';

export interface SimulationResult {
  t: number[];
  states: number[][];
}

export function runFullSimulation(
  model: PopulationModel,
  solver: ODESolver,
  initial: number[],
  params: Record<string, number>,
  dt: number,
  totalTime: number
): SimulationResult {
  const nSteps = Math.ceil(totalTime / dt);
  const t: number[] = new Array(nSteps + 1);
  const states: number[][] = new Array(nSteps + 1);

  let state = initial.slice();
  t[0] = 0;
  states[0] = state.slice();

  const f = (s: number[], time: number, p: Record<string, number>) =>
    model.derivatives(s, p, time);

  let time = 0;
  for (let i = 1; i <= nSteps; i++) {
    state = solver.step(f, state, time, dt, params);
    for (let k = 0; k < state.length; k++) {
      if (state[k] < 0) state[k] = 0;
      if (!isFinite(state[k])) state[k] = 0;
    }
    time += dt;
    t[i] = time;
    states[i] = state.slice();
  }

  return { t, states };
}
