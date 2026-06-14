import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { useSimulationStore } from '../../store/simulationStore';
import { createSolver } from '../../solvers';
import { runParamSweep, type ParamSweepConfig } from '../../experiments/paramSweep';
import { runBifurcation, type BifurcationConfig } from '../../experiments/bifurcation';
import {
  findExtinctionThreshold,
  type ExtinctionThresholdConfig,
} from '../../experiments/extinction';
import { Loader2, Play } from 'lucide-react';
import { formatNumber } from '../../utils/format';

type ExperimentType = 'sweep' | 'bifurcation' | 'extinction';

export function ParamSweepPanel() {
  const model = useSimulationStore((s) => s.model);
  const params = useSimulationStore((s) => s.params);
  const initial = useSimulationStore((s) => s.initial);
  const solverType = useSimulationStore((s) => s.solverType);
  const solverCfg = useSimulationStore((s) => s.solverConfig);
  const species = model.species;

  const [type, setType] = useState<ExperimentType>('sweep');
  const [paramKey, setParamKey] = useState(model.paramDefs[0]?.key ?? 'r');
  const [spIdx, setSpIdx] = useState(0);
  const [min, setMin] = useState(0.01);
  const [max, setMax] = useState(2.0);
  const [n, setN] = useState(20);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [resultType, setResultType] = useState<ExperimentType | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const w = 480, h = 240;

  const paramDef = model.paramDefs.find((p) => p.key === paramKey);

  useEffect(() => {
    if (paramDef) {
      setMin(paramDef.min);
      setMax(paramDef.max);
    }
  }, [paramKey, paramDef]);

  function run() {
    setRunning(true);
    setResult(null);
    setTimeout(() => {
      try {
        const solver = createSolver(solverType);
        if (type === 'sweep') {
          const cfg: ParamSweepConfig = {
            paramKey,
            min,
            max,
            nPoints: n,
            speciesIndex: spIdx,
            metric: 'amplitude',
          };
          const r = runParamSweep(
            model,
            solver,
            params,
            initial,
            solverCfg.dt,
            Math.min(solverCfg.totalTime, 150),
            cfg
          );
          setResult(r);
          setResultType('sweep');
        } else if (type === 'bifurcation') {
          const cfg: BifurcationConfig = {
            paramKey,
            min,
            max,
            nPoints: n,
            speciesIndex: spIdx,
          };
          const r = runBifurcation(
            model,
            solver,
            params,
            initial,
            solverCfg.dt,
            Math.min(solverCfg.totalTime, 200),
            cfg
          );
          setResult(r);
          setResultType('bifurcation');
        } else {
          const cfg: ExtinctionThresholdConfig = {
            paramKey,
            min,
            max,
            nPoints: n,
            speciesIndex: spIdx,
            extinctionThreshold: 1e-2,
          };
          const r = findExtinctionThreshold(
            model,
            solver,
            params,
            initial,
            solverCfg.dt,
            Math.min(solverCfg.totalTime, 200),
            cfg
          );
          setResult(r);
          setResultType('extinction');
        }
      } catch (e) {
        console.error(e);
      } finally {
        setRunning(false);
      }
    }, 30);
  }

  useEffect(() => {
    if (!svgRef.current || !result) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    const ml = 48, mr = 16, mt = 16, mb = 36;
    const iw = w - ml - mr, ih = h - mt - mb;
    const g = svg.append('g').attr('transform', `translate(${ml},${mt})`);

    if (resultType === 'sweep') {
      const { paramValues, metricValues } = result;
      const xs = paramValues as number[];
      const ys = metricValues as number[];
      const xScale = d3
        .scaleLinear()
        .domain(d3.extent(xs) as [number, number])
        .range([0, iw]);
      const yExt = d3.extent(ys) as [number, number];
      const yScale = d3
        .scaleLinear()
        .domain([Math.min(0, yExt[0] ?? 0), (yExt[1] ?? 1) * 1.1])
        .range([ih, 0]);

      g.append('g')
        .attr('transform', `translate(0,${ih})`)
        .attr('class', 'text-[10px]')
        .call(d3.axisBottom(xScale).ticks(6))
        .call((s) => s.select('.domain').attr('stroke', '#cbd5e1'));
      g.append('g')
        .attr('class', 'text-[10px]')
        .call(d3.axisLeft(yScale).ticks(5))
        .call((s) => s.select('.domain').attr('stroke', '#cbd5e1'));

      const line = d3
        .line<number>()
        .x((_, i) => xScale(xs[i]))
        .y((d) => yScale(d))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(ys)
        .attr('fill', 'none')
        .attr('stroke', '#0d9488')
        .attr('stroke-width', 2)
        .attr('d', line);
      g.selectAll('circle.pt')
        .data(ys)
        .enter()
        .append('circle')
        .attr('class', 'pt')
        .attr('cx', (_, i) => xScale(xs[i]))
        .attr('cy', (d) => yScale(d))
        .attr('r', 2.5)
        .attr('fill', '#0f766e');
    } else if (resultType === 'bifurcation') {
      const pts = result as Array<{ param: number; values: number[] }>;
      const xs = pts.map((p) => p.param);
      const flatVals = pts.flatMap((p) => p.values);
      const xScale = d3
        .scaleLinear()
        .domain(d3.extent(xs) as [number, number])
        .range([0, iw]);
      const yScale = d3
        .scaleLinear()
        .domain([0, (d3.max(flatVals) ?? 1) * 1.1])
        .range([ih, 0]);
      g.append('g')
        .attr('transform', `translate(0,${ih})`)
        .attr('class', 'text-[10px]')
        .call(d3.axisBottom(xScale).ticks(6));
      g.append('g')
        .attr('class', 'text-[10px]')
        .call(d3.axisLeft(yScale).ticks(5));
      for (const p of pts) {
        for (const v of p.values) {
          g.append('circle')
            .attr('cx', xScale(p.param))
            .attr('cy', yScale(v))
            .attr('r', 1.3)
            .attr('fill', '#c2410c')
            .attr('opacity', 0.7);
        }
      }
    } else if (resultType === 'extinction') {
      const { paramValues, extinctFlags, boundaryEstimate } = result;
      const xScale = d3
        .scaleLinear()
        .domain(d3.extent(paramValues) as [number, number])
        .range([0, iw]);
      const yScale = d3.scaleLinear().domain([0, 1]).range([ih, 0]);
      g.append('g')
        .attr('transform', `translate(0,${ih})`)
        .attr('class', 'text-[10px]')
        .call(d3.axisBottom(xScale).ticks(6));
      g.append('g')
        .attr('class', 'text-[10px]')
        .call(d3.axisLeft(yScale).ticks(2).tickFormat((d) => (d === 0 ? '存活' : d === 1 ? '灭绝' : '')));
      for (let i = 0; i < paramValues.length; i++) {
        g.append('rect')
          .attr('x', xScale(paramValues[i]) - 4)
          .attr('width', 8)
          .attr('y', yScale(extinctFlags[i] ? 1 : 0) - 8)
          .attr('height', 16)
          .attr('rx', 2)
          .attr('fill', extinctFlags[i] ? '#dc2626' : '#16a34a');
      }
      if (boundaryEstimate != null) {
        g.append('line')
          .attr('x1', xScale(boundaryEstimate))
          .attr('x2', xScale(boundaryEstimate))
          .attr('y1', 0)
          .attr('y2', ih)
          .attr('stroke', '#2563eb')
          .attr('stroke-width', 2)
          .attr('stroke-dasharray', '4 3');
        g.append('text')
          .attr('x', xScale(boundaryEstimate) + 4)
          .attr('y', 16)
          .attr('font-size', 10)
          .attr('fill', '#2563eb')
          .attr('font-weight', 600)
          .text(`边界 ≈ ${formatNumber(boundaryEstimate, 3)}`);
      }
    }

    g.append('text')
      .attr('x', iw / 2)
      .attr('y', ih + 28)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .attr('fill', '#475569')
      .text(`参数 ${paramDef?.symbol ?? paramKey}`);
  }, [result, resultType, paramDef, paramKey]);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-1.5">
        {(['sweep', 'bifurcation', 'extinction'] as ExperimentType[]).map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-all ${
              type === t
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            {t === 'sweep' ? '参数扫描' : t === 'bifurcation' ? '分岔图' : '灭绝阈值'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <label className="space-y-0.5">
          <span className="text-neutral-600">扫描参数</span>
          <select
            value={paramKey}
            onChange={(e) => setParamKey(e.target.value)}
            className="w-full border border-neutral-200 rounded-md px-2 py-1 bg-white"
          >
            {model.paramDefs.map((p) => (
              <option key={p.key} value={p.key}>
                {p.symbol ?? p.key} · {p.label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-0.5">
          <span className="text-neutral-600">观察物种</span>
          <select
            value={spIdx}
            onChange={(e) => setSpIdx(Number(e.target.value))}
            className="w-full border border-neutral-200 rounded-md px-2 py-1 bg-white"
          >
            {species.map((n, i) => (
              <option key={i} value={i}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-0.5">
          <span className="text-neutral-600">最小值</span>
          <input
            type="number"
            step="0.01"
            value={min}
            onChange={(e) => setMin(Number(e.target.value))}
            className="w-full border border-neutral-200 rounded-md px-2 py-1 bg-white"
          />
        </label>
        <label className="space-y-0.5">
          <span className="text-neutral-600">最大值</span>
          <input
            type="number"
            step="0.01"
            value={max}
            onChange={(e) => setMax(Number(e.target.value))}
            className="w-full border border-neutral-200 rounded-md px-2 py-1 bg-white"
          />
        </label>
        <label className="col-span-2 space-y-0.5">
          <span className="text-neutral-600">采样点数 {n}</span>
          <input
            type="range"
            min={5}
            max={60}
            step={1}
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            className="w-full accent-emerald-600"
          />
        </label>
      </div>

      <button
        disabled={running}
        onClick={run}
        className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all disabled:opacity-60 active:scale-[0.98]"
      >
        {running ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} fill="currentColor" />}
        {running ? '运行中…' : `运行${type === 'sweep' ? '参数扫描' : type === 'bifurcation' ? '分岔实验' : '灭绝阈值探测'}`}
      </button>

      {result && (
        <div className="rounded-lg border border-neutral-200 bg-white p-2">
          <svg ref={svgRef} viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" />
        </div>
      )}
    </div>
  );
}

export default ParamSweepPanel;
