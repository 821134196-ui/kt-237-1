export interface PresetCase {
  id: string;
  name: string;
  description: string;
  modelType: 'classic' | 'logistic' | 'multi';
  params: Record<string, number>;
  initial: number[];
  solver: {
    method: 'euler' | 'rk4';
    dt: number;
    totalTime: number;
  };
}

export const PRESET_CASES: PresetCase[] = [
  {
    id: 'hudson-bay',
    name: 'Hudson Bay 猞猁-雪兔 (经典)',
    description:
      '模拟加拿大哈德逊湾公司百年毛皮贸易数据中观察到的 9-11 年捕食者-猎物周期。参数经缩放以匹配典型 LV 形式。',
    modelType: 'classic',
    params: { r: 0.6, alpha: 0.02, beta: 0.015, m: 0.25 },
    initial: [40, 9],
    solver: { method: 'rk4', dt: 0.05, totalTime: 100 },
  },
  {
    id: 'textbook',
    name: '教科书标准参数 (经典)',
    description:
      '广泛用于入门教材的参考参数，展示清晰的正弦式周期振荡。',
    modelType: 'classic',
    params: { r: 1.0, alpha: 0.1, beta: 0.1, m: 0.2 },
    initial: [10, 5],
    solver: { method: 'rk4', dt: 0.02, totalTime: 80 },
  },
  {
    id: 'logistic-damped',
    name: 'Logistic 阻尼收敛',
    description:
      '环境容量 K 较小时，系统从初始振荡逐渐收敛到稳定共存平衡点（稳定焦点 → 稳定结点）。',
    modelType: 'logistic',
    params: { r: 1.0, K: 200, alpha: 0.05, beta: 0.1, m: 0.3 },
    initial: [30, 8],
    solver: { method: 'rk4', dt: 0.02, totalTime: 120 },
  },
  {
    id: 'paradox-enrichment',
    name: '富集悖论演示',
    description:
      '提高环境容量 K 反而会使稳定焦点→不稳定焦点（Hopf 分岔），出现极限环。',
    modelType: 'logistic',
    params: { r: 1.0, K: 1500, alpha: 0.02, beta: 0.1, m: 0.5 },
    initial: [100, 20],
    solver: { method: 'rk4', dt: 0.02, totalTime: 200 },
  },
  {
    id: 'extinction-demo',
    name: '高死亡率导致灭绝',
    description:
      '捕食者死亡率过大时，捕食者先灭绝，随后猎物爆发至环境容量。',
    modelType: 'logistic',
    params: { r: 1.0, K: 500, alpha: 0.05, beta: 0.02, m: 1.8 },
    initial: [40, 15],
    solver: { method: 'rk4', dt: 0.05, totalTime: 150 },
  },
];
