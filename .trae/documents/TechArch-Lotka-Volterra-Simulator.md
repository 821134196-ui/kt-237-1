## 1. 架构设计

```mermaid
graph TD
    subgraph "前端 React + TypeScript"
        U["UI 层 (React Components)"]
        V["可视化层 (D3.js + SVG)"]
        C["状态管理层 (Zustand)"]
        S["服务层 / 业务逻辑"]
    end
    subgraph "核心计算模块"
        M["模型方程模块 models/"]
        N["数值求解器模块 solvers/"]
        E["实验分析模块 experiments/"]
    end
    subgraph "工具与 I/O"
        IO["I/O 模块 io/"]
        T["教学模块 teaching/"]
        UTL["工具函数 utils/"]
    end

    U --> C
    C --> S
    S --> M
    S --> N
    S --> E
    S --> IO
    U --> V
    V --> C
    S --> T
    M --> UTL
    N --> UTL
    IO --> UTL
```

## 2. 技术描述
- **前端框架**：React@18 + TypeScript@5 + Vite@6
- **构建工具**：Vite 初始化（`npm create vite@latest` React TS 模板）
- **样式方案**：TailwindCSS@3 + PostCSS + autoprefixer
- **状态管理**：Zustand（轻量无模板，适合仿真状态快照）
- **可视化**：D3.js@7（曲线插值、轴比例尺、颜色、数学辅助）+ 原生 SVG 绘制
- **数学与公式**：KaTeX（LaTeX 渲染），数值计算手写（无外部 ODE 库依赖）
- **数据格式**：js-yaml（YAML 解析与序列化）
- **图标**：Lucide React
- **后端**：无，纯前端 SPA
- **数据库**：无，本地浏览器 localStorage 存储用户最近配置

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 单页主界面，集成参数控制、可视化、实验、教学、I/O 全部面板 |

采用 HashRouter 以便静态部署。

## 4. API 定义（无后端）

全局状态接口（Zustand Store）TypeScript 类型：

```typescript
export type ModelType = 'classic' | 'logistic' | 'multi';

export type SolverType = 'euler' | 'rk4';

export interface ModelParams {
  r: number;     // 猎物内禀增长率
  alpha: number; // 捕食者捕食效率
  beta: number;  // 捕食者转化效率
  m: number;     // 捕食者死亡率
  K: number;     // 环境容量（Logistic 模型用）
}

export interface InitialCondition {
  N0: number; // 初始猎物种群
  P0: number; // 初始捕食者种群
}

export interface SolverConfig {
  method: SolverType;
  dt: number;      // 时间步长
  totalTime: number; // 总仿真时长
  speed: number;   // 播放速度倍率
}

export interface SimState {
  t: number[];
  N: number[];
  P: number[];
  step: number; // 当前推进到的步数索引
}

export interface AppStore {
  modelType: ModelType;
  params: ModelParams;
  initial: InitialCondition;
  solver: SolverConfig;
  sim: SimState;
  isRunning: boolean;
  // actions
  setModelType: (t: ModelType) => void;
  setParams: (p: Partial<ModelParams>) => void;
  setInitial: (i: Partial<InitialCondition>) => void;
  setSolver: (s: Partial<SolverConfig>) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  stepOnce: () => void;
  advance: (steps: number) => void;
  exportCSV: () => string;
  saveYAML: () => string;
  loadYAML: (yaml: string) => void;
}
```

## 5. 多文件工程组织

```
src/
├── main.tsx                    # 应用入口
├── App.tsx                     # 顶层布局组件
├── index.css                   # Tailwind + 全局样式
│
├── store/
│   └── simulationStore.ts      # Zustand 全局仿真状态 + actions
│
├── models/                     # 【模型方程模块】
│   ├── index.ts                # 工厂函数 createModel()
│   ├── types.ts                # Model 接口定义（扩展点）
│   ├── ClassicLV.ts            # 经典 Lotka-Volterra 方程
│   ├── LogisticLV.ts           # Logistic 修正 LV 方程
│   └── MultiSpecies.ts         # 多物种扩展占位
│
├── solvers/                    # 【数值求解器模块】
│   ├── index.ts                # 工厂函数 createSolver()
│   ├── types.ts                # ODESolver 接口定义（扩展点）
│   ├── EulerSolver.ts          # Euler 显式积分
│   └── RK4Solver.ts            # 四阶 Runge-Kutta
│
├── experiments/                # 【参数实验模块】
│   ├── types.ts
│   ├── paramSweep.ts           # 参数扫描
│   ├── bifurcation.ts          # 分岔分析
│   └── extinction.ts           # 灭绝阈值探测
│
├── io/                         # 【数据 I/O 模块】
│   ├── csv.ts                  # CSV 导出
│   └── yamlConfig.ts           # YAML 配置保存/加载
│
├── teaching/                   # 【教学说明模块】
│   ├── equilibrium.ts          # 平衡点计算（雅可比、特征值）
│   └── explanations.ts         # 文本解释 + 预设案例
│
├── utils/
│   ├── math.ts                 # 通用数学工具
│   └── format.ts               # 数字格式化
│
├── components/
│   ├── layout/
│   │   ├── TopNav.tsx
│   │   └── ThreeColumnLayout.tsx
│   ├── control/
│   │   ├── ModelSelector.tsx
│   │   ├── SolverConfig.tsx
│   │   ├── ParamSliders.tsx
│   │   ├── InitialInputs.tsx
│   │   └── PlayControls.tsx
│   ├── visualization/
│   │   ├── TimeSeriesChart.tsx  # 时序曲线
│   │   ├── PhasePlaneChart.tsx  # 相平面 + 平衡点
│   │   └── EquilibriumBadge.tsx # 平衡点类型标注
│   ├── experiments/
│   │   ├── ParamSweepPanel.tsx
│   │   ├── BifurcationPanel.tsx
│   │   └── ExtinctionPanel.tsx
│   ├── teaching/
│   │   ├── EquilibriumAnalysis.tsx
│   │   ├── CycleExplanation.tsx
│   │   └── PresetCases.tsx
│   └── io/
│       ├── CSVExport.tsx
│       └── YAMLIOPanel.tsx
│
└── hooks/
    └── useSimulationLoop.ts    # requestAnimationFrame 仿真主循环
```

## 6. 方程接口与扩展点说明

### 6.1 模型接口（`models/types.ts`）

所有模型必须实现 `PopulationModel` 接口：

```typescript
export interface PopulationModel {
  readonly name: string;
  readonly species: string[]; // 物种名称列表，如 ['Prey', 'Predator']
  readonly paramDefs: ParamDef[]; // 参数定义（用于自动生成滑块）

  /**
   * 计算状态导数 d(state)/dt
   * @param state 当前种群数组 [N, P, ...]
   * @param params 参数对象
   * @param t 时间（自治系统通常不依赖）
   * @returns 导数数组，长度与 state 相同
   */
  derivatives(
    state: number[],
    params: Record<string, number>,
    t: number
  ): number[];

  /**
   * （可选）计算系统的解析平衡点
   * @param params 参数对象
   * @returns 平衡点数组（每个平衡点是种群数组）
   */
  equilibria?(params: Record<string, number>): number[][];

  /**
   * （可选）计算某平衡点附近的雅可比矩阵
   */
  jacobian?(state: number[], params: Record<string, number>): number[][];
}
```

**新增一种模型的步骤**：
1. 在 `models/` 下新建文件（如 `RosenzweigMacArthur.ts`）
2. 创建类/对象实现 `PopulationModel` 接口
3. 在 `models/index.ts` 的 `createModel` 工厂中注册新类型分支
4. 在 `ModelType` 联合类型与 `store` 中添加对应的类型字符串
5. 可选：在 `equilibrium.ts` 中补充该模型的教学平衡点分析
6. 可选：在 `teaching/explanations.ts` 中添加预设参数案例

### 6.2 求解器接口（`solvers/types.ts`）

```typescript
export interface ODESolver {
  readonly name: string;
  readonly order: number; // 方法阶数（用于显示精度提示）

  /**
   * 执行单步积分，返回下一步状态
   * @param f 微分方程右端函数：f(state, t) -> derivatives
   * @param state 当前状态数组
   * @param t 当前时间
   * @param dt 时间步长
   * @param params 透传给 f 的参数
   * @returns 下一时刻的状态数组（长度与 state 相同）
   */
  step(
    f: (state: number[], t: number, params: Record<string, number>) => number[],
    state: number[],
    t: number,
    dt: number,
    params: Record<string, number>
  ): number[];
}
```

**新增一种求解器的步骤**：
1. 在 `solvers/` 下新建文件（如 `RK2MidpointSolver.ts`）
2. 实现 `ODESolver` 接口的 `step` 方法
3. 在 `solvers/index.ts` 工厂中注册
4. 在 `SolverType` 联合类型中添加选项字符串

## 7. 核心数据流

1. 用户操作 → Zustand actions → 更新 `params` / `initial` / `solver` 状态
2. `start()` 启动 `useSimulationLoop` hook，以 `requestAnimationFrame` 驱动
3. 每一帧调用 `advance(n)` → 内部 `solver.step()` 循环 n 次 → 调用 `model.derivatives()` 获取导数
4. 结果 push 到 `sim.t / sim.N / sim.P` 数组
5. React 组件订阅 store → D3/SVG 重新渲染曲线与相平面
6. 实验模块直接调用 `solver.step()` 做批量离线仿真（不经过 RAF 循环，同步计算）
