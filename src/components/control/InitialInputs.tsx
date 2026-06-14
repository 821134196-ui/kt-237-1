import { useSimulationStore } from '../../store/simulationStore';
import { formatNumber } from '../../utils/format';

export function InitialInputs() {
  const model = useSimulationStore((s) => s.model);
  const initial = useSimulationStore((s) => s.initial);
  const setInitial = useSimulationStore((s) => s.setInitial);
  const colors = ['#1976D2', '#C62828', '#7B1FA2'];

  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wide block">
        初始种群
      </label>
      <div className="grid grid-cols-1 gap-2">
        {model.species.map((name, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 bg-white rounded-lg border border-neutral-200 p-2"
          >
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ background: colors[idx % colors.length] }}
            />
            <label className="text-xs text-neutral-700 flex-1 font-medium truncate">
              {name}
            </label>
            <input
              type="number"
              min={0}
              step={0.1}
              value={formatNumber(initial[idx] ?? 0, 2)}
              onChange={(e) => setInitial(idx, Number(e.target.value))}
              className="w-20 text-xs font-mono text-right bg-neutral-50 border border-neutral-200 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default InitialInputs;
