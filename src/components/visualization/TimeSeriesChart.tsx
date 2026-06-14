import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { useSimulationStore } from '../../store/simulationStore';
import { formatNumber } from '../../utils/format';

const COLORS = ['#1976D2', '#C62828', '#7B1FA2', '#F57C00'];

const MARGIN = { top: 28, right: 56, bottom: 44, left: 60 };

interface Props {
  width?: number;
  height?: number;
}

export function TimeSeriesChart({ width = 720, height = 300 }: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const t = useSimulationStore((s) => s.t);
  const states = useSimulationStore((s) => s.states);
  const species = useSimulationStore((s) => s.model.species);
  const totalTime = useSimulationStore((s) => s.solverConfig.totalTime);

  useEffect(() => {
    if (!svgRef.current || t.length < 2) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const innerW = width - MARGIN.left - MARGIN.right;
    const innerH = height - MARGIN.top - MARGIN.bottom;
    const g = svg
      .append('g')
      .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

    const xExtent: [number, number] = [0, Math.max(totalTime, t[t.length - 1])];
    let yMax = 1;
    for (const row of states) for (const v of row) yMax = Math.max(yMax, v);
    const yExtent: [number, number] = [0, yMax * 1.08];

    const xScale = d3.scaleLinear().domain(xExtent).range([0, innerW]);
    const yScale = d3.scaleLinear().domain(yExtent).range([innerH, 0]);

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(8)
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
      .attr('y', innerH + 34)
      .attr('text-anchor', 'middle')
      .attr('fill', '#6b7280')
      .attr('font-size', 12)
      .text('时间 t');

    g.append('text')
      .attr('x', -innerH / 2)
      .attr('y', -44)
      .attr('transform', 'rotate(-90)')
      .attr('text-anchor', 'middle')
      .attr('fill', '#6b7280')
      .attr('font-size', 12)
      .text('种群数量');

    const line = d3
      .line<number>()
      .x((_, i) => xScale(t[i] ?? 0))
      .y((d) => yScale(d))
      .curve(d3.curveMonotoneX);

    for (let sp = 0; sp < species.length; sp++) {
      const series = states.map((s) => s[sp] ?? 0);
      const path = g
        .append('path')
        .datum(series)
        .attr('fill', 'none')
        .attr('stroke', COLORS[sp % COLORS.length])
        .attr('stroke-width', 2.2)
        .attr('stroke-linejoin', 'round')
        .attr('stroke-linecap', 'round')
        .attr('d', line);

      const total = path.node()?.getTotalLength() ?? 0;
      path
        .attr('stroke-dasharray', `${total}`)
        .attr('stroke-dashoffset', 0)
        .style('filter', `drop-shadow(0 0 4px ${COLORS[sp % COLORS.length]}55)`);

      const last = series[series.length - 1];
      const lastT = t[t.length - 1];
      g.append('circle')
        .attr('cx', xScale(lastT))
        .attr('cy', yScale(last))
        .attr('r', 4)
        .attr('fill', COLORS[sp % COLORS.length])
        .attr('stroke', '#fff')
        .attr('stroke-width', 1.5);
    }

    const legend = svg
      .append('g')
      .attr('transform', `translate(${MARGIN.left + 10},${MARGIN.top - 2})`);
    species.forEach((name, sp) => {
      const gg = legend.append('g').attr('transform', `translate(${sp * 170},0)`);
      gg.append('line')
        .attr('x1', 0)
        .attr('x2', 22)
        .attr('y1', 0)
        .attr('y2', 0)
        .attr('stroke', COLORS[sp % COLORS.length])
        .attr('stroke-width', 2.5);
      gg.append('text')
        .attr('x', 28)
        .attr('y', 4)
        .attr('fill', '#374151')
        .attr('font-size', 12)
        .attr('font-family', 'JetBrains Mono, monospace')
        .text(name);
    });

    const now = t[t.length - 1];
    const cur = states[states.length - 1];
    const statusG = svg
      .append('g')
      .attr('transform', `translate(${width - MARGIN.right - 16},${MARGIN.top - 2})`);
    statusG
      .append('text')
      .attr('text-anchor', 'end')
      .attr('fill', '#6b7280')
      .attr('font-size', 11)
      .attr('font-family', 'JetBrains Mono, monospace')
      .text(
        `t = ${formatNumber(now, 2)}  |  ${species
          .map((n, i) => `${n.split(' ')[0]}=${formatNumber(cur[i] ?? 0, 2)}`)
          .join('   ')}`
      );
  }, [t, states, species, totalTime, width, height]);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto bg-white rounded-xl"
    />
  );
}

export default TimeSeriesChart;
