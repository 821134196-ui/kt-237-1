import { useSimulationStore } from '../../store/simulationStore';
import { SOLVER_LIST } from '../../solvers';
import { formatNumber } from '../../utils/format';
import { Sigma, Clock, Timer } from 'lucide-react';

export function SolverConfig() {
  const solverType = useSimulationStore((s) => s.solverType);
  const { dt, totalTime, speed } = useSimulationStore((s) => s.solverConfig);
  const setSolverType = useSimulationStore((s) => s.setSolverType);
  const setSolverConfig = useSimulationStore((s) => s.setSolverConfig);

  return (
    <div className="space-y-3">
      <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wide block flex items-center gap-1.5">
        <Sigma size={13} /> 数值求解器
      </label>
      <div className="grid grid-cols-2 gap-2">
        {SOLVER_LIST.map((s) => {
          const active = s.type === solverType;
          return (
            <button
              key={s.type}
              onClick={() => setSolverType(s.type)}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                active
                  ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-400 shadow-sm ring-1 ring-amber-200'
                  : 'bg-white border-neutral-200 hover:border-amber-300'
              }`}
            >
              <div
                className={`text-xs font-bold ${
                  active ? 'text-amber-800' : 'text-neutral-800'
                }`}
              >
                {s.name}
              </div>
              <div className="text-[10px] text-neutral-500 mt-0.5">
                O(h{s.order}) · {s.description.split('，')[0]}
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-neutral-600 flex items-center gap-1">
            <Clock size={11} /> 时间步长 Δt
          </span>
          <span className="font-mono font-semibold text-neutral-800">
            {formatNumber(dt, 4)}
          </span>
        </div>
        <input
          type="range"
          min={0.001}
          max={0.2}
          step={0.001}
          value={dt}
          onChange={(e) => setSolverConfig({ dt: Number(e.target.value) })}
          className="w-full accent-amber-600"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-neutral-600 flex items-center gap-1">
            <Timer size={11} /> 总仿真时长 T
          </span>
          <span className="font-mono font-semibold text-neutral-800">
            {formatNumber(totalTime, 1)}
          </span>
        </div>
        <input
          type="range"
          min={20}
          max={1000}
          step={10}
          value={totalTime}
          onChange={(e) => setSolverConfig({ totalTime: Number(e.target.value) })}
          className="w-full accent-amber-600"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-neutral-600">播放速度倍率</span>
          <span className="font-mono font-semibold text-neutral-800">
            {speed.toFixed(1)}×
          </span>
        </div>
        <input
          type="range"
          min={0.2}
          max={10}
          step={0.1}
          value={speed}
          onChange={(e) => setSolverConfig({ speed: Number(e.target.value) })}
          className="w-full accent-amber-600"
        />
      </div>
    </div>
  );
}

export default SolverConfig;
