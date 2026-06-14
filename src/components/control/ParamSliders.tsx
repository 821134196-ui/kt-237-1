import { useSimulationStore } from '../../store/simulationStore';
import { formatNumber } from '../../utils/format';
import { Info } from 'lucide-react';
import { useState } from 'react';

export function ParamSliders() {
  const model = useSimulationStore((s) => s.model);
  const params = useSimulationStore((s) => s.params);
  const setParam = useSimulationStore((s) => s.setParam);
  const [hover, setHover] = useState<string | null>(null);

  return (
    <div className="space-y-2.5">
      <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wide block">
        生物学参数
      </label>
      {model.paramDefs.map((p) => {
        const value = params[p.key] ?? p.default;
        return (
          <div
            key={p.key}
            className="space-y-1 bg-neutral-50/60 rounded-lg p-2.5 border border-neutral-100 hover:border-emerald-200 transition-colors"
            onMouseEnter={() => setHover(p.key)}
            onMouseLeave={() => setHover(null)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold text-neutral-700">
                  {p.label}
                </span>
                <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                  {p.symbol ?? p.key}
                </span>
                {hover === p.key && (
                  <div className="group/info relative">
                    <Info size={12} className="text-neutral-400" />
                    <div className="absolute left-4 bottom-full mb-1 w-52 p-2 bg-neutral-800 text-white text-[10.5px] rounded-lg shadow-xl z-50 pointer-events-none leading-snug">
                      {p.description}
                    </div>
                  </div>
                )}
              </div>
              <span className="text-sm font-mono font-bold text-neutral-800">
                {formatNumber(value, p.step < 0.1 ? 3 : 1)}
              </span>
            </div>
            <input
              type="range"
              min={p.min}
              max={p.max}
              step={p.step}
              value={value}
              onChange={(e) => setParam(p.key, Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>
        );
      })}
    </div>
  );
}

export default ParamSliders;
