import { useMemo } from 'react';
import katex from 'katex';
import { useSimulationStore } from '../../store/simulationStore';
import {
  analyzeEquilibrium,
  classicLVEnergyLatex,
  classicLVPeriodLatex,
} from '../../teaching/equilibrium';
import { PRESET_CASES } from '../../teaching/explanations';
import { BookOpen, Play, AlertCircle, Leaf, Bug, Skull, Sun, ArrowRight } from 'lucide-react';
import type { ModelType } from '../../models/types';
import type { SolverType } from '../../solvers/types';

function TeX({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        throwOnError: false,
        displayMode: display,
      });
    } catch {
      return tex;
    }
  }, [tex, display]);
  return (
    <span
      className={display ? 'block my-2 text-center' : 'inline-block align-middle'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function EquilibriumAnalysis() {
  const model = useSimulationStore((s) => s.model);
  const params = useSimulationStore((s) => s.params);
  const modelType = useSimulationStore((s) => s.modelType);
  const loadPreset = useSimulationStore((s) => s.loadPreset);

  const eqAnalyses = useMemo(() => {
    if (!model.equilibria || !model.jacobian) return [];
    try {
      const eqs = model.equilibria(params);
      return eqs
        .filter((e) => e.state.every((v) => isFinite(v)))
        .map((e) => ({
          ...e,
          analysis: analyzeEquilibrium(model, e.state, params),
        }));
    } catch {
      return [];
    }
  }, [model, params]);

  return (
    <div className="space-y-4 text-sm text-neutral-700 leading-relaxed">
      <section className="space-y-2">
        <h4 className="flex items-center gap-1.5 font-bold text-emerald-800 text-base">
          <BookOpen size={16} /> 控制方程
        </h4>
        {modelType === 'classic' ? (
          <div className="bg-emerald-50/60 rounded-lg p-3 space-y-2 border border-emerald-100">
            <TeX
              display
              tex="\begin{cases} \dfrac{dN}{dt} = rN - \alpha NP \\[6pt] \dfrac{dP}{dt} = \beta\alpha NP - mP \end{cases}"
            />
            <ul className="text-[12px] space-y-0.5 text-neutral-600 pl-1 list-disc list-inside">
              <li><TeX tex="N" />：猎物种群，<TeX tex="P" />：捕食者种群</li>
              <li><TeX tex="r" /> 内禀增长，<TeX tex="\alpha" /> 捕食效率，<TeX tex="\beta" /> 能量转化，<TeX tex="m" /> 捕食者死亡</li>
              <li>守恒量：<TeX tex={classicLVEnergyLatex()} /></li>
              <li>共存平衡点附近周期：<TeX tex={classicLVPeriodLatex()} /></li>
            </ul>
          </div>
        ) : modelType === 'logistic' ? (
          <div className="bg-amber-50/60 rounded-lg p-3 space-y-2 border border-amber-100">
            <TeX
              display
              tex="\begin{cases} \dfrac{dN}{dt} = rN\left(1-\dfrac{N}{K}\right) - \alpha NP \\[6pt] \dfrac{dP}{dt} = \beta\alpha NP - mP \end{cases}"
            />
            <p className="text-[12px] text-neutral-600">
              引入环境容量 <TeX tex="K" />，破坏经典守恒律。系统通常会产生 <b>Hopf 分岔</b>：当 <TeX tex="K" /> 较小时共存为稳定焦点（阻尼振荡），
              <TeX tex="K" /> 超过临界值后转变为不稳定焦点并产生稳定极限环 —— 这就是著名的「富集悖论 (Paradox of Enrichment)」。
            </p>
          </div>
        ) : (
          <div className="bg-violet-50/60 rounded-lg p-3 border border-violet-100 text-[12.5px]">
            <TeX
              display
              tex="\dfrac{dN_i}{dt} = r_i N_i + \sum\nolimits_j a_{ij} N_i N_j \quad (i=1,2,3)"
            />
            <p className="text-neutral-600">
              三营养级占位模型。可扩展为 Holling II/III 功能响应、Rosenzweig-MacArthur、竞争模型等高级模型（参见「扩展点」文档）。
            </p>
          </div>
        )}
      </section>

      {eqAnalyses.length > 0 && (
        <section className="space-y-2">
          <h4 className="flex items-center gap-1.5 font-bold text-teal-800 text-base">
            <AlertCircle size={16} /> 雅可比矩阵与平衡点分类
          </h4>
          <div className="space-y-2">
            {eqAnalyses.map((eq, i) => (
              <div
                key={i}
                className="rounded-lg border p-3 bg-white shadow-sm"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-neutral-800">
                    {eq.label ?? `平衡点 ${i + 1}`}
                  </span>
                  <span
                    className={`text-[10.5px] px-2 py-0.5 rounded-full font-semibold ${
                      (eq.type ?? '').includes('稳定') || (eq.type ?? '').includes('Center')
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {eq.type ?? '—'}
                  </span>
                </div>
                <div className="text-xs mb-1.5 font-mono text-neutral-600">
                  N* = {eq.state.map((v) => v.toFixed(3)).join(',  ')}
                </div>
                {eq.analysis?.jacobianLatex && (
                  <div className="bg-neutral-50 rounded-md p-2 mb-1.5">
                    <TeX tex={`J^* = ${eq.analysis.jacobianLatex}`} display />
                    <div className="text-[11px] flex flex-wrap gap-x-4 gap-y-0.5 text-neutral-600 font-mono justify-center mt-1">
                      <span>tr(J) = {eq.analysis.trace.toFixed(4)}</span>
                      <span>det(J) = {eq.analysis.det.toFixed(4)}</span>
                      <span>Δ = {eq.analysis.discriminant.toFixed(4)}</span>
                    </div>
                    <div className="text-[11px] text-center mt-1 font-mono text-violet-700">
                      λ₁ = {eq.analysis.eigenvalues[0]} &nbsp;&nbsp; λ₂ = {eq.analysis.eigenvalues[1]}
                    </div>
                  </div>
                )}
                <p className="text-[11.5px] text-neutral-600 leading-snug">
                  💡 {eq.analysis?.interpretation}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-2">
        <h4 className="flex items-center gap-1.5 font-bold text-amber-800 text-base">
          <Sun size={16} /> 周期振荡的四相位解释
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {[
            { t: '繁荣期 (1→2)', d: '猎物充足，捕食者数量尚低，N 快速增长', c: 'bg-sky-50 border-sky-200', icon: Leaf },
            { t: '捕食期 (2→3)', d: '捕食者因食物充裕增加，N 开始被压制', c: 'bg-emerald-50 border-emerald-200', icon: Bug },
            { t: '衰退期 (3→4)', d: '猎物短缺，捕食者因饥饿大量死亡', c: 'bg-amber-50 border-amber-200', icon: ArrowRight },
            { t: '恢复期 (4→1)', d: '捕食者稀少，猎物重新繁荣，循环闭合', c: 'bg-rose-50 border-rose-200', icon: Skull },
          ].map((p) => (
            <div key={p.t} className={`rounded-lg border p-2 text-[11.5px] ${p.c}`}>
              <div className="flex items-center gap-1.5 font-bold mb-1 text-neutral-800">
                <p.icon size={13} />
                {p.t}
              </div>
              <p className="text-neutral-600 leading-snug">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h4 className="flex items-center gap-1.5 font-bold text-blue-800 text-base">
          <Play size={16} fill="currentColor" /> 经典预设案例
        </h4>
        <div className="space-y-1.5">
          {PRESET_CASES.map((p) => (
            <button
              key={p.id}
              onClick={() =>
                loadPreset({
                  modelType: p.modelType as ModelType,
                  params: p.params,
                  initial: p.initial,
                  solver: {
                    method: p.solver.method as SolverType,
                    dt: p.solver.dt,
                    totalTime: p.solver.totalTime,
                  },
                })
              }
              className="w-full text-left p-2.5 rounded-lg border border-neutral-200 bg-white hover:bg-blue-50 hover:border-blue-300 transition-all group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-neutral-800 group-hover:text-blue-800">
                    {p.name}
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-0.5 leading-snug">
                    {p.description}
                  </div>
                </div>
                <Play size={14} className="text-blue-500 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" fill="currentColor" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default EquilibriumAnalysis;
