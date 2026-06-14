import { create } from 'zustand';
import {
  createModel,
  type ModelType,
  type PopulationModel,
} from '../models';
import { createSolver, type SolverType } from '../solvers';
import { simulationToCSV } from '../io/csv';
import {
  serializeConfig,
  parseConfig,
  type ExperimentConfig,
} from '../io/yamlConfig';

const MAX_STEPS = 50000;

export interface SimulationStore {
  modelType: ModelType;
  model: PopulationModel;
  params: Record<string, number>;
  initial: number[];
  solverType: SolverType;
  solverConfig: {
    dt: number;
    totalTime: number;
    speed: number;
  };
  t: number[];
  states: number[][];
  stepIndex: number;
  isRunning: boolean;
  lastErrorCode: string | null;

  setModelType: (t: ModelType) => void;
  setSolverType: (t: SolverType) => void;
  setParam: (key: string, value: number) => void;
  setParams: (p: Record<string, number>) => void;
  setInitial: (idx: number, value: number) => void;
  setInitialAll: (v: number[]) => void;
  setSolverConfig: (
    cfg: Partial<{ dt: number; totalTime: number; speed: number }>
  ) => void;
  reset: () => void;
  start: () => void;
  pause: () => void;
  stepOnce: () => void;
  advance: (nSteps: number) => void;
  loadPreset: (cfg: {
    modelType: ModelType;
    params: Record<string, number>;
    initial: number[];
    solver: { method: SolverType; dt: number; totalTime: number };
  }) => void;
  exportCSVContent: () => string;
  exportYAMLContent: () => string;
  importYAML: (yaml: string) => void;
}

function buildDefaultParams(model: PopulationModel): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of model.paramDefs) out[p.key] = p.default;
  return out;
}

function initSimState(model: PopulationModel) {
  const dim = model.species.length;
  const defaultInitial = dim === 3 ? [50, 20, 8] : [40, 9];
  const initial = defaultInitial.slice(0, dim);
  return {
    initial,
    t: [0],
    states: [initial.slice()],
    stepIndex: 0,
  };
}

export const useSimulationStore = create<SimulationStore>((set, get) => {
  const initialModel = createModel('classic');
  const init = initSimState(initialModel);

  return {
    modelType: 'classic',
    model: initialModel,
    params: buildDefaultParams(initialModel),
    initial: init.initial,
    solverType: 'rk4',
    solverConfig: { dt: 0.02, totalTime: 200, speed: 2 },
    t: init.t,
    states: init.states,
    stepIndex: 0,
    isRunning: false,
    lastErrorCode: null,

    setModelType: (t) => {
      const m = createModel(t);
      const initState = initSimState(m);
      set({
        modelType: t,
        model: m,
        params: buildDefaultParams(m),
        initial: initState.initial,
        t: initState.t,
        states: initState.states,
        stepIndex: 0,
        isRunning: false,
        lastErrorCode: null,
      });
    },

    setSolverType: (t) => set({ solverType: t }),

    setParam: (key, value) =>
      set((s) => ({ params: { ...s.params, [key]: value } })),

    setParams: (p) => set((s) => ({ params: { ...s.params, ...p } })),

    setInitial: (idx, value) =>
      set((s) => {
        const next = s.initial.slice();
        next[idx] = Math.max(0, value);
        return { initial: next };
      }),

    setInitialAll: (v) => set({ initial: v.map((x) => Math.max(0, x)) }),

    setSolverConfig: (cfg) =>
      set((s) => ({ solverConfig: { ...s.solverConfig, ...cfg } })),

    reset: () => {
      const s = get();
      const t0 = [0];
      const st0 = [s.initial.slice()];
      set({ t: t0, states: st0, stepIndex: 0, isRunning: false });
    },

    start: () => set({ isRunning: true }),
    pause: () => set({ isRunning: false }),

    stepOnce: () => get().advance(1),

    advance: (nSteps) => {
      const s = get();
      const solver = createSolver(s.solverType);
      const f = (st: number[], time: number, p: Record<string, number>) =>
        s.model.derivatives(st, p, time);

      let t = s.t[s.t.length - 1] ?? 0;
      let state = (s.states[s.states.length - 1] ?? s.initial).slice();
      const { dt, totalTime } = s.solverConfig;

      const newT = s.t.slice();
      const newStates = s.states.slice();

      let error: string | null = null;

      for (let i = 0; i < nSteps; i++) {
        try {
          state = solver.step(f, state, t, dt, s.params);
        } catch (e) {
          error = e instanceof Error ? e.message : String(e);
          break;
        }
        for (let k = 0; k < state.length; k++) {
          if (!isFinite(state[k])) state[k] = 0;
          if (state[k] < 0) state[k] = 0;
        }
        t += dt;
        newT.push(t);
        newStates.push(state.slice());
        if (t >= totalTime) break;
        if (newT.length > MAX_STEPS) {
          newT.shift();
          newStates.shift();
        }
      }

      set({
        t: newT,
        states: newStates,
        stepIndex: newT.length - 1,
        isRunning: t >= totalTime ? false : get().isRunning,
        lastErrorCode: error,
      });
    },

    loadPreset: (cfg) => {
      const m = createModel(cfg.modelType);
      set({
        modelType: cfg.modelType,
        model: m,
        params: { ...buildDefaultParams(m), ...cfg.params },
        initial: cfg.initial.slice(),
        solverType: cfg.solver.method,
        solverConfig: {
          dt: cfg.solver.dt,
          totalTime: cfg.solver.totalTime,
          speed: get().solverConfig.speed,
        },
        t: [0],
        states: [cfg.initial.slice()],
        stepIndex: 0,
        isRunning: false,
      });
    },

    exportCSVContent: () => {
      const s = get();
      return simulationToCSV(s.t, s.model.species, s.states);
    },

    exportYAMLContent: () => {
      const s = get();
      const cfg: ExperimentConfig = {
        version: 1,
        createdAt: new Date().toISOString(),
        model: { type: s.modelType, params: s.params },
        initial: s.initial,
        solver: {
          method: s.solverType,
          dt: s.solverConfig.dt,
          totalTime: s.solverConfig.totalTime,
          speed: s.solverConfig.speed,
        },
      };
      return serializeConfig(cfg);
    },

    importYAML: (yaml) => {
      const cfg = parseConfig(yaml);
      const m = createModel(cfg.model.type);
      set({
        modelType: cfg.model.type,
        model: m,
        params: { ...buildDefaultParams(m), ...cfg.model.params },
        initial: cfg.initial.slice(),
        solverType: cfg.solver.method,
        solverConfig: {
          dt: cfg.solver.dt,
          totalTime: cfg.solver.totalTime,
          speed: cfg.solver.speed,
        },
        t: [0],
        states: [cfg.initial.slice()],
        stepIndex: 0,
        isRunning: false,
      });
    },
  };
});
