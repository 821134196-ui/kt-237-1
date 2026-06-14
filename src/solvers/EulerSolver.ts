import type { ODESolver } from './types';

export const EulerSolver: ODESolver = {
  id: 'euler',
  name: '显式 Euler',
  order: 1,
  description:
    '最简单的一阶方法：y(t+Δt) ≈ y(t) + Δt·f(y(t), t)。O(Δt) 精度，步长过大易引起数值不稳定（例如经典 LV 中会出现振幅人为发散）。',

  step(f, state, t, dt, params) {
    const k1 = f(state, t, params);
    const next = new Array(state.length);
    for (let i = 0; i < state.length; i++) {
      next[i] = state[i] + dt * k1[i];
    }
    return next;
  },
};

export default EulerSolver;
