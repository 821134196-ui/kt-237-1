import { useEffect, useMemo, useRef } from 'react';
import * as d3 from 'd3';
import { useSimulationStore } from '../../store/simulationStore';
import { formatNumber } from '../../utils/format';
import { createModel } from '../../models';

const COLORS = ['#1976D2', '#C62828', '#7B1FA2'];
const MARGIN = { top: 28, right: 20, bottom: 50, left: 60 };

interface Props {
  width?: number;
  height?: number;
  preyIndex?: number;
  predatorIndex?: number;
}

export function PhasePlaneChart({
  width = 720,
  height = 320,
  preyIndex = 0,
  predatorIndex = 1,
}: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const t = useSimulationStore((s) => s.t);
  const states = useSimulationStore((s) => s.states);
  const modelType = useSimulationStore((s) => s.modelType);
  const params = useSimulationStore((s) => s.params);
  const model = useSimulationStore((s) => s.model);

  const equilibria = useMemo(() => {
    if (!model.equilibria) return [];
    try {
      return model.equilibria(params);
    } catch {
      return [];
    }
  }, [model, params]);

  useEffect(() => {
    if (!svgRef.current || t.length < 2) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const innerW = width - MARGIN.left - MARGIN.right;
    const innerH = height - MARGIN.top - MARGIN.bottom;
    const g = svg
      .append('g')
      .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

    const preySeries = states.map((s) => s[preyIndex] ?? 0);
    const predSeries = states.map((s) => s[predatorIndex] ?? 0);
    let xMax = d3.max(preySeries) ?? 1;
    let yMax = d3.max(predSeries) ?? 1;
    for (const eq of equilibria) {
      xMax = Math.max(xMax, eq.state[preyIndex] ?? 0);
      yMax = Math.max(yMax, eq.state[predatorIndex] ?? 0);
    }
    xMax = Math.max(xMax * 1.15, 10);
    yMax = Math.max(yMax * 1.15, 10);

    const xScale = d3.scaleLinear().domain([0, xMax]).range([0, innerW]);
    const yScale = d3.scaleLinear().domain([0, yMax]).range([innerH, 0]);

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(7)
      .tickSize(-innerH);
    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSize(-innerW);

    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .attr('class', 'text-[11px] text-neutral-500')
      .call(xAxis)
      .call((sel) => sel.select('.domain').remove())
      .call((sel) =>
        sel
          .selectAll('.tick line')
          .attr('stroke', '#e5e7eb')
          .attr('stroke-dasharray', '2 2')
      );

    g.append('g')
      .attr('class', 'text-[11px] text-neutral-500')
      .call(yAxis)
      .call((sel) => sel.select('.domain').remove())
      .call((sel) =>
        sel
          .selectAll('.tick line')
          .attr('stroke', '#e5e7eb')
          .attr('stroke-dasharray', '2 2')
      );

    g.append('text')
      .attr('x', innerW / 2)
      .attr('y', innerH + 38)
      .attr('text-anchor', 'middle')
      .attr('fill', '#2563eb')
      .attr('font-size', 12)
      .attr('font-weight', 600)
      .text(`猎物 ${model.species[preyIndex]?.match(/\(([^)]+)\)/)?.[1] ?? 'N'}`);

    g.append('text')
      .attr('x', -innerH / 2)
      .attr('y', -46)
      .attr('transform', 'rotate(-90)')
      .attr('text-anchor', 'middle')
      .attr('fill', '#dc2626')
      .attr('font-size', 12)
      .attr('font-weight', 600)
      .text(
        `捕食者 ${model.species[predatorIndex]?.match(/\(([^)]+)\)/)?.[1] ?? 'P'}`
      );

    const VG = 9;
    const xGrid = d3.range(0, xMax + xMax / VG, xMax / VG);
    const yGrid = d3.range(0, yMax + yMax / VG, yMax / VG);
    const m = createModel(modelType);
    for (const xg of xGrid) {
      for (const yg of yGrid) {
        if (xg === 0 && yg === 0) continue;
        const st: number[] = new Array(Math.max(preyIndex, predatorIndex) + 1).fill(
          0
        );
        st[preyIndex] = xg;
        st[predatorIndex] = yg;
        const d = m.derivatives(st, params, 0);
        const dx = d[preyIndex] ?? 0;
        const dy = d[predatorIndex] ?? 0;
        const mag = Math.hypot(dx, dy);
        if (mag < 1e-6) continue;
        const normDx = dx / mag;
        const normDy = dy / mag;
        const len = Math.min(18, 3 + 18 * Math.log1p(mag) / 10);
        const cx = xScale(xg);
        const cy = yScale(yg);
        const angle = Math.atan2(-normDy, normDx);
        g.append('line')
          .attr('x1', cx - (len / 2) * Math.cos(angle))
          .attr('y1', cy + (len / 2) * Math.sin(angle))
          .attr('x2', cx + (len / 2) * Math.cos(angle))
          .attr('y2', cy - (len / 2) * Math.sin(angle))
          .attr('stroke', '#94a3b8')
          .attr('stroke-width', 1)
          .attr('opacity', 0.55);
        const tipX = cx + (len / 2) * Math.cos(angle);
        const tipY = cy - (len / 2) * Math.sin(angle);
        g.append('circle')
          .attr('cx', tipX)
          .attr('cy', tipY)
          .attr('r', 1.5)
          .attr('fill', '#64748b')
          .attr('opacity', 0.7);
      }
    }

    const line = d3
      .line<[number, number]>()
      .x((d) => xScale(d[0]))
      .y((d) => yScale(d[1]))
      .curve(d3.curveBasis);

    const data: Array<[number, number]> = preySeries.map((x, i) => [
      x,
      predSeries[i],
    ]);

    const defs = svg.append('defs');
    const grad = defs
      .append('linearGradient')
      .attr('id', 'trailGrad')
      .attr('x1', '0%')
      .attr('x2', '100%');
    grad.append('stop').attr('offset', '0%').attr('stop-color', '#1976D233');
    grad.append('stop').attr('offset', '100%').attr('stop-color', '#EF6C00');

    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', 'url(#trailGrad)')
      .attr('stroke-width', 3)
      .attr('stroke-linejoin', 'round')
      .attr('stroke-linecap', 'round')
      .attr('d', line);

    g.append('circle')
      .attr('cx', xScale(data[0][0]))
      .attr('cy', yScale(data[0][1]))
      .attr('r', 5)
      .attr('fill', '#10b981')
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);
    g.append('text')
      .attr('x', xScale(data[0][0]) + 8)
      .attr('y', yScale(data[0][1]) + 4)
      .attr('font-size', 10)
      .attr('fill', '#059669')
      .attr('font-weight', 600)
      .text('起点');

    const last = data[data.length - 1];
    g.append('circle')
      .attr('cx', xScale(last[0]))
      .attr('cy', yScale(last[1]))
      .attr('r', 6.5)
      .attr('fill', '#EF6C00')
      .attr('stroke', '#fff')
      .attr('stroke-width', 2.5)
      .style(
        'filter',
        'drop-shadow(0 0 6px rgba(239, 108, 0, 0.6))'
      );

    for (let i = 0; i < equilibria.length; i++) {
      const eq = equilibria[i];
      const ex = eq.state[preyIndex] ?? 0;
      const ey = eq.state[predatorIndex] ?? 0;
      if (ex < 0 || ex > xMax || ey < 0 || ey > yMax) continue;
      const isStable =
        (eq.type ?? '').includes('稳定') || (eq.type ?? '').includes('Center');
      const color = isStable ? '#16a34a' : '#dc2626';
      g.append('g').attr(
        'transform',
        `translate(${xScale(ex)},${yScale(ey)})`
      );
      g.append('circle')
        .attr('cx', xScale(ex))
        .attr('cy', yScale(ey))
        .attr('r', isStable ? 7 : 6)
        .attr('fill', isStable ? color : 'none')
        .attr('stroke', color)
        .attr('stroke-width', 2.5);
      g.append('rect')
        .attr('x', xScale(ex) - 5)
        .attr('y', yScale(ey) - 5)
        .attr('width', 10)
        .attr('height', 10)
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', 0)
        .attr('opacity', 0);
      g.append('text')
        .attr('x', xScale(ex) + 10)
        .attr('y', yScale(ey) - 8)
        .attr('font-size', 10.5)
        .attr('fill', color)
        .attr('font-weight', 600)
        .attr('font-family', 'JetBrains Mono, monospace')
        .text(
          `${eq.label ?? 'Eq'} (${formatNumber(ex, 2)}, ${formatNumber(ey, 2)})`
        );
    }

    const legend = svg
      .append('g')
      .attr('transform', `translate(${MARGIN.left + 10},${MARGIN.top - 2})`);
    legend
      .append('text')
      .attr('fill', '#6b7280')
      .attr('font-size', 11.5)
      .text('● 起点   ● 当前   ■/● 平衡点');
  }, [
    t,
    states,
    width,
    height,
    preyIndex,
    predatorIndex,
    equilibria,
    modelType,
    params,
    model.species,
  ]);

  void COLORS;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto bg-white rounded-xl"
    />
  );
}

export default PhasePlaneChart;
