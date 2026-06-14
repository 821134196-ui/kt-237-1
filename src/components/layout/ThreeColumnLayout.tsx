import { useState } from 'react';
import { FlaskConical, GraduationCap, HardDriveDownload } from 'lucide-react';
import TopNav from './TopNav';
import ModelSelector from '../control/ModelSelector';
import SolverConfig from '../control/SolverConfig';
import ParamSliders from '../control/ParamSliders';
import InitialInputs from '../control/InitialInputs';
import PlayControls from '../control/PlayControls';
import TimeSeriesChart from '../visualization/TimeSeriesChart';
import PhasePlaneChart from '../visualization/PhasePlaneChart';
import EquilibriumBadge from '../visualization/EquilibriumBadge';
import ParamSweepPanel from '../experiments/ParamSweepPanel';
import EquilibriumAnalysis from '../teaching/EquilibriumAnalysis';
import YAMLIOPanel from '../io/YAMLIOPanel';
import { useSimulationStore } from '../../store/simulationStore';
import { useSimulationLoop } from '../../hooks/useSimulationLoop';

type Tab = 'experiment' | 'teaching' | 'io';

function ThreeColumnLayout() {
  useSimulationLoop();
  const [tab, setTab] = useState<Tab>('teaching');
  const model = useSimulationStore((s) => s.model);
  const modelType = useSimulationStore((s) => s.modelType);
  const speciesDim = model.species.length;
  const showPhase = speciesDim >= 2 && modelType !== 'multi';

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />
      <main className="flex-1 max-w-[1800px] w-full mx-auto px-4 xl:px-6 py-5">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 xl:gap-5">
          {/* Left: control */}
          <aside className="xl:col-span-3 space-y-4 animate-fadeInUp">
            <div className="card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="section-title">控制面板</h2>
                <span className="chip bg-forest-50 text-forest-700 border border-forest-200 font-mono">
                  {model.name}
                </span>
              </div>
              <ModelSelector />
              <div className="h-px bg-gradient-to-r from-transparent via-neutral-200 to-transparent" />
              <ParamSliders />
              <div className="h-px bg-gradient-to-r from-transparent via-neutral-200 to-transparent" />
              <InitialInputs />
            </div>

            <div className="card space-y-4 animate-fadeInUp" style={{ animationDelay: '80ms' }}>
              <SolverConfig />
              <div className="h-px bg-gradient-to-r from-transparent via-neutral-200 to-transparent" />
              <PlayControls />
            </div>
          </aside>

          {/* Middle: visualization */}
          <section className="xl:col-span-6 space-y-4 animate-fadeInUp" style={{ animationDelay: '120ms' }}>
            <div className="card">
              <div className="flex items-center justify-between mb-3">
                <h2 className="section-title">种群数量时序曲线</h2>
                <div className="flex items-center gap-2 text-[10.5px] text-neutral-500 font-mono">
                  <span className="w-2 h-2 rounded-full bg-sky-600" /> 猎物
                  <span className="w-2 h-2 rounded-full bg-rose-700 ml-2" /> 捕食者
                </div>
              </div>
              <TimeSeriesChart width={800} height={300} />
            </div>

            <div className="card">
              <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
                <h2 className="section-title">相平面轨迹 · 平衡点</h2>
                {!showPhase && (
                  <span className="chip bg-violet-50 text-violet-700 border border-violet-200">
                    多物种模型暂不绘制二维相平面
                  </span>
                )}
              </div>
              {showPhase ? (
                <PhasePlaneChart width={800} height={340} />
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="rounded-xl overflow-hidden border border-neutral-200">
                      <TimeSeriesChart width={260} height={240} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Right: tabbed */}
          <aside className="xl:col-span-3 animate-fadeInUp" style={{ animationDelay: '160ms' }}>
            <div className="card h-full flex flex-col min-h-[600px]">
              <div className="flex items-stretch gap-1 p-1 bg-neutral-100/70 rounded-xl mb-4">
                {(
                  [
                    { k: 'experiment', icon: FlaskConical, label: '实验' },
                    { k: 'teaching', icon: GraduationCap, label: '教学' },
                    { k: 'io', icon: HardDriveDownload, label: '导出' },
                  ] as const
                ).map((t) => {
                  const active = tab === t.k;
                  return (
                    <button
                      key={t.k}
                      onClick={() => setTab(t.k)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                        active
                          ? 'bg-white text-forest-800 shadow-sm'
                          : 'text-neutral-500 hover:text-neutral-700 hover:bg-white/60'
                      }`}
                    >
                      <t.icon size={14} />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 overflow-y-auto scrollbar-thin pr-1 -mr-1 space-y-4">
                {tab === 'teaching' && (
                  <div className="space-y-3">
                    <EquilibriumBadge />
                    <EquilibriumAnalysis />
                  </div>
                )}
                {tab === 'experiment' && <ParamSweepPanel />}
                {tab === 'io' && <YAMLIOPanel />}
              </div>
            </div>
          </aside>
        </div>

        <footer className="mt-8 text-center text-[11px] text-neutral-400 font-mono pb-4">
          用于生态学与生物数学课堂教学 · dN/dt = f(N,P) · 数值求解器可扩展
        </footer>
      </main>
    </div>
  );
}

export default ThreeColumnLayout;
