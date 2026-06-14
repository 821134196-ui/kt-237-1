import { useState } from 'react';
import {
  Leaf,
  FlaskConical,
  FlaskRound,
  GraduationCap,
  DatabaseZap,
  Github,
  HelpCircle,
} from 'lucide-react';

export function TopNav() {
  const [showHelp, setShowHelp] = useState(false);
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-white/70 border-b border-neutral-200/70">
      <div className="max-w-[1800px] mx-auto px-5 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-forest-600 to-emerald-800 flex items-center justify-center shadow-lg shadow-forest-800/20">
              <Leaf size={22} className="text-white" strokeWidth={2.4} />
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-500 border-2 border-white flex items-center justify-center">
              <FlaskRound size={9} className="text-white" />
            </div>
          </div>
          <div className="leading-tight">
            <h1 className="font-display text-xl font-bold text-forest-800 tracking-tight">
              L-V 种群动力学仿真实验室
            </h1>
            <p className="text-[11px] text-neutral-500 font-mono">
              Lotka–Volterra · Predator–Prey Numerical Lab
            </p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1 text-xs text-neutral-600">
          <span className="chip bg-sky-50 text-sky-700 border border-sky-200">
            <FlaskConical size={11} /> 3 种模型
          </span>
          <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200">
            <GraduationCap size={11} /> 教学驱动
          </span>
          <span className="chip bg-amber-50 text-amber-700 border border-amber-200">
            <DatabaseZap size={11} /> RK4 / Euler
          </span>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHelp(true)}
            className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-600 transition-colors"
            title="使用帮助"
          >
            <HelpCircle size={19} />
          </button>
          <a
            href="https://en.wikipedia.org/wiki/Lotka%E2%80%93Volterra_equations"
            target="_blank"
            rel="noreferrer"
            className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-600 transition-colors"
            title="Wikipedia: Lotka-Volterra"
          >
            <Github size={19} />
          </a>
        </div>
      </div>

      {showHelp && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setShowHelp(false)}
        >
          <div
            className="max-w-xl w-full bg-white rounded-2xl shadow-2xl p-6 space-y-3 animate-fadeInUp"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-xl font-bold text-forest-800">
              使用指南
            </h3>
            <ol className="text-sm text-neutral-700 space-y-2 list-decimal pl-5 leading-relaxed">
              <li>在<b>左栏</b>选择动力学模型（经典 / Logistic / 多物种占位）。</li>
              <li>调节<b>生物学参数</b>滑块与初始种群，然后点击下方绿色「运行」按钮。</li>
              <li>在<b>中间</b>观察时序曲线与相平面轨迹，绿色圆点为起点，橙色为当前。</li>
              <li>在<b>右栏</b>切换 Tab：实验分析（参数扫描/分岔/灭绝阈值）、教学说明（公式推导+预设案例）、数据导出。</li>
              <li>随时可以保存 YAML 配置，以便下次复现实验。</li>
            </ol>
            <button
              onClick={() => setShowHelp(false)}
              className="w-full py-2 rounded-xl bg-forest-700 text-white font-semibold hover:bg-forest-800 transition-colors"
            >
              开始探索 →
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export default TopNav;
