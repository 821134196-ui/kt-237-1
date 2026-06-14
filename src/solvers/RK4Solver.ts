import type { ODESolver } from './types';

export const RK4Solver: ODESolver = {
  id: 'rk4',
  name: '四阶 Runge-Kutta',
  order: 4,
  description:
    '经典四阶龙格-库塔：通过 4 次右端函数评估加权平均达到 O(Δt⁴) 精度。在相同步长下比 Euler 稳定得多，是默认推荐方案。',

  step(f, state, t, dt, params) {
    const n = state.length;
    const halfDt = dt / 2;

    const k1 = f(state, t, params);

    const s2 = new Array(n);
    for (let i = 0; i < n; i++) s2[i] = state[i] + halfDt * k1[i];
    const k2 = f(s2, t + halfDt, params);

    const s3 = new Array(n);
    for (let i = 0; i < n; i++) s3[i] = state[i] + halfDt * k2[i];
    const k3 = f(s3, t + halfDt, params);

    const s4 = new Array(n);
    for (let i = 0; i < n; i++) s4[i] = state[i] + dt * k3[i];
    const k4 = f(s4, t + dt, params);

    const next = new Array(n);
    for (let i = 0; i < n; i++) {
      next[i] = state[i] + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    }
    return next;
  },
};

export default RK4Solver;
