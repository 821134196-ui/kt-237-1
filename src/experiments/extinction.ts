import type { PopulationModel } from '../models/types';
import type { ODESolver } from '../solvers/types';
import { runFullSimulation } from './types';

export interface ExtinctionThresholdConfig {
  paramKey: string;
  min: number;
  max: number;
  nPoints: number;
  extinctionThreshold?: number;
  speciesIndex: number;
}

export interface ExtinctionResult {
  paramValues: number[];
  extinctFlags: boolean[];
  boundaryEstimate?: number;
}

const DEFAULT_THRESHOLD = 1e-3;

export function findExtinctionThreshold(
  model: PopulationModel,
  solver: ODESolver,
  baseParams: Record<string, number>,
  initial: number[],
  dt: number,
  totalTime: number,
  config: ExtinctionThresholdConfig
): ExtinctionResult {
  const {
    min,
    max,
    nPoints,
    speciesIndex,
    extinctionThreshold = DEFAULT_THRESHOLD,
  } = config;

  const paramValues: number[] = [];
  const extinctFlags: boolean[] = [];

  for (let i = 0; i < nPoints; i++) {
    const p = min + ((max - min) * i) / Math.max(nPoints - 1, 1);
    const params = { ...baseParams, [config.paramKey]: p };
    const sim = runFullSimulation(model, solver, initial, params, dt, totalTime);
    const finalState = sim.states[sim.states.length - 1];
    const val = finalState[speciesIndex] ?? 0;
    const minVal = Math.min(
      ...sim.states.map((s) => s[speciesIndex] ?? Infinity)
    );
    const extinct =
      val < extinctionThreshold || minVal < extinctionThreshold * 0.1;

    paramValues.push(p);
    extinctFlags.push(extinct);
  }

  let boundaryEstimate: number | undefined;
  for (let i = 1; i < extinctFlags.length; i++) {
    if (extinctFlags[i] !== extinctFlags[i - 1]) {
      boundaryEstimate = (paramValues[i] + paramValues[i - 1]) / 2;
      break;
    }
  }

  return { paramValues, extinctFlags, boundaryEstimate };
}
