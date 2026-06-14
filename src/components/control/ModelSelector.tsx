import { useSimulationStore } from '../../store/simulationStore';
import { MODEL_LIST } from '../../models';
import { Beaker, Leaf, Network } from 'lucide-react';
import type { ModelType } from '../../models/types';

const ICONS: Record<ModelType, typeof Leaf> = {
  classic: Leaf,
  logistic: Beaker,
  multi: Network,
};

export function ModelSelector() {
  const modelType = useSimulationStore((s) => s.modelType);
  const setModelType = useSimulationStore((s) => s.setModelType);

  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wide block">
        动力学模型
      </label>
      <div className="grid grid-cols-1 gap-2">
        {MODEL_LIST.map((m) => {
          const active = m.type === modelType;
          const Icon = ICONS[m.type];
          return (
            <button
              key={m.type}
              onClick={() => setModelType(m.type)}
              className={`text-left p-3 rounded-xl border transition-all duration-200 group ${
                active
                  ? 'bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-400 shadow-sm ring-1 ring-emerald-300'
                  : 'bg-white border-neutral-200 hover:border-emerald-300 hover:bg-emerald-50/40'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className={`mt-0.5 p-1.5 rounded-lg ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'bg-neutral-100 text-neutral-500 group-hover:bg-emerald-100 group-hover:text-emerald-700'
                  } transition-colors`}
                >
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div
                    className={`text-sm font-semibold ${
                      active ? 'text-emerald-800' : 'text-neutral-800'
                    }`}
                  >
                    {m.name}
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-0.5 leading-snug">
                    {m.description}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ModelSelector;
