import type { PopulationModel } from '../models/types';
import type { ODESolver } from '../solvers/types';
import { runFullSimulation } from './types';
import { findLocalExtrema } from '../utils/math';

export interface BifurcationConfig {
  paramKey: string;
  min: number;
  max: number;
  nPoints: number;
  speciesIndex: number;
  logScale?: boolean;
  transientRatio?: number;
}

export interface BifurcationPoint {
  param: number;
  values: number[];
}

export function runBifurcation(
  model: PopulationModel,
  solver: ODESolver,
  baseParams: Record<string, number>,
  initial: number[],
  dt: number,
  totalTime: number,
  config: BifurcationConfig
): BifurcationPoint[] {
  const { min, max, nPoints, speciesIndex, logScale, transientRatio = 0.5 } =
    config;
  const result: BifurcationPoint[] = [];

  for (let i = 0; i < nPoints; i++) {
    let p: number;
    if (logScale) {
      const lmin = Math.log(Math.max(min, 1e-6));
      const lmax = Math.log(Math.max(max, 1e-6));
      p = Math.exp(lmin + ((lmax - lmin) * i) / Math.max(nPoints - 1, 1));
    } else {
      p = min + ((max - min) * i) / Math.max(nPoints - 1, 1);
    }

    const params = { ...baseParams, [config.paramKey]: p };
    const sim = runFullSimulation(model, solver, initial, params, dt, totalTime);
    const allSeries = sim.states.map((s) => s[speciesIndex] ?? 0);

    const trimStart = Math.floor(allSeries.length * transientRatio);
    const series = allSeries.slice(trimStart);

    const { maxima, minima } = findLocalExtrema(series);
    let values: number[];
    if (maxima.length + minima.length > 6) {
      values = [...maxima.slice(-20), ...minima.slice(-20)];
    } else {
      const sampleEvery = Math.max(1, Math.floor(series.length / 80));
      values = series.filter((_, idx) => idx % sampleEvery === 0);
    }

    result.push({ param: p, values });
  }

  return result;
}
