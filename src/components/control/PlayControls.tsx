import { useSimulationStore } from '../../store/simulationStore';
import { Play, Pause, RotateCcw, SkipForward, FastForward } from 'lucide-react';
import { formatNumber } from '../../utils/format';

export function PlayControls() {
  const isRunning = useSimulationStore((s) => s.isRunning);
  const t = useSimulationStore((s) => s.t);
  const totalTime = useSimulationStore((s) => s.solverConfig.totalTime);
  const start = useSimulationStore((s) => s.start);
  const pause = useSimulationStore((s) => s.pause);
  const reset = useSimulationStore((s) => s.reset);
  const stepOnce = useSimulationStore((s) => s.stepOnce);
  const advance = useSimulationStore((s) => s.advance);
  const error = useSimulationStore((s) => s.lastErrorCode);

  const current = t[t.length - 1] ?? 0;
  const progress = Math.min(100, (current / Math.max(totalTime, 1)) * 100);

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-neutral-600">仿真进度</span>
          <span className="font-mono font-semibold text-neutral-800">
            {formatNumber(current, 2)} / {formatNumber(totalTime, 1)}
          </span>
        </div>
        <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden border border-neutral-200">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        <button
          onClick={reset}
          className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-white border border-neutral-200 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-600 text-neutral-600 transition-all active:scale-95"
          title="重置仿真"
        >
          <RotateCcw size={18} />
          <span className="text-[10px] mt-0.5 font-medium">重置</span>
        </button>
        <button
          onClick={() => advance(-10)}
          className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-white border border-neutral-200 hover:bg-neutral-50 hover:border-neutral-300 text-neutral-600 transition-all active:scale-95"
          title="回退10步"
        >
          <FastForward size={18} className="rotate-180" />
          <span className="text-[10px] mt-0.5 font-medium">退10</span>
        </button>
        <button
          onClick={stepOnce}
          className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-white border border-neutral-200 hover:bg-amber-50 hover:border-amber-300 hover:text-amber-700 text-neutral-600 transition-all active:scale-95"
          title="单步执行"
        >
          <SkipForward size={18} />
          <span className="text-[10px] mt-0.5 font-medium">单步</span>
        </button>
        <button
          onClick={() => advance(50)}
          className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-white border border-neutral-200 hover:bg-amber-50 hover:border-amber-300 hover:text-amber-700 text-neutral-600 transition-all active:scale-95"
          title="快进50步"
        >
          <FastForward size={18} />
          <span className="text-[10px] mt-0.5 font-medium">快进</span>
        </button>
        <button
          onClick={() => (isRunning ? pause() : start())}
          className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg transition-all active:scale-95 shadow-sm ${
            isRunning
              ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white border border-amber-400'
              : 'bg-gradient-to-br from-emerald-500 to-green-600 text-white border border-emerald-400 hover:shadow-md'
          }`}
        >
          {isRunning ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
          <span className="text-[10px] mt-0.5 font-bold">
            {isRunning ? '暂停' : '运行'}
          </span>
        </button>
      </div>

      {error && (
        <div className="text-[10.5px] text-rose-700 bg-rose-50 border border-rose-200 rounded-md p-2 font-mono break-all">
          ⚠ {error}
        </div>
      )}
    </div>
  );
}

export default PlayControls;
