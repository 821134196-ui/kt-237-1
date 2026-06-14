import { useMemo } from 'react';
import { useSimulationStore } from '../../store/simulationStore';
import { analyzeEquilibrium } from '../../teaching/equilibrium';
import { formatNumber } from '../../utils/format';

export function EquilibriumBadge() {
  const model = useSimulationStore((s) => s.model);
  const params = useSimulationStore((s) => s.params);

  const analyses = useMemo(() => {
    if (!model.equilibria || !model.jacobian) return [];
    const eqs = model.equilibria(params);
    return eqs
      .filter(
        (eq) =>
          eq.state.every(
            (v) => !isNaN(v) && isFinite(v) && v >= -1e-9 && v < 1e7
          )
      )
      .map((eq) => ({
        ...eq,
        analysis: analyzeEquilibrium(model, eq.state, params),
      }));
  }, [model, params]);

  if (analyses.length === 0) return null;

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold text-neutral-600 uppercase tracking-wide flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
        平衡点分析
      </h4>
      <div className="space-y-2">
        {analyses.map((eq, idx) => {
          const label = eq.label ?? `平衡点 ${idx + 1}`;
          const type = eq.type ?? '—';
          const stable = type.includes('稳定') || type.includes('Center');
          return (
            <div
              key={idx}
              className={`rounded-lg border p-2.5 text-xs transition-all ${
                stable
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-neutral-800">{label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                    stable
                      ? 'bg-emerald-600 text-white'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  {type.split(' ')[0]}
                </span>
              </div>
              <div className="font-mono text-neutral-700 mb-1">
                ({eq.state.map((v) => formatNumber(v, 2)).join(', ')})
              </div>
              {eq.analysis?.eigenvalues && (
                <div className="text-[10px] text-neutral-500 font-mono">
                  λ = {eq.analysis.eigenvalues.join(' , ')}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default EquilibriumBadge;
