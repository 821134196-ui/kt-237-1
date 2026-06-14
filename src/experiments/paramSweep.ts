import type { PopulationModel } from '../models/types';
import type { ODESolver } from '../solvers/types';
import { runFullSimulation } from './types';

export interface ParamSweepConfig {
  paramKey: string;
  min: number;
  max: number;
  nPoints: number;
  speciesIndex: number;
  metric: 'max' | 'min' | 'mean' | 'final' | 'amplitude';
  logScale?: boolean;
}

export interface ParamSweepResult {
  paramValues: number[];
  metricValues: number[];
  allRuns: Array<{
    param: number;
    trajectory: { t: number[]; state: number[] };
  }>;
}

export function runParamSweep(
  model: PopulationModel,
  solver: ODESolver,
  baseParams: Record<string, number>,
  initial: number[],
  dt: number,
  totalTime: number,
  config: ParamSweepConfig
): ParamSweepResult {
  const paramValues: number[] = [];
  const metricValues: number[] = [];
  const allRuns: ParamSweepResult['allRuns'] = [];

  const { min, max, nPoints, speciesIndex, metric, logScale } = config;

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
    const series = sim.states.map((s) => s[speciesIndex] ?? 0);

    let v: number;
    if (metric === 'max') v = Math.max(...series);
    else if (metric === 'min') v = Math.min(...series);
    else if (metric === 'final') v = series[series.length - 1];
    else if (metric === 'amplitude')
      v = Math.max(...series) - Math.min(...series);
    else v = series.reduce((a, b) => a + b, 0) / series.length;

    paramValues.push(p);
    metricValues.push(v);
    allRuns.push({
      param: p,
      trajectory: {
        t: sim.t,
        state: series,
      },
    });
  }

  return { paramValues, metricValues, allRuns };
}
