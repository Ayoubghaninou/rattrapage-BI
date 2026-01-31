import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { useTooltip } from './tooltip';

export default function GrowthChart({ data }) {
  const ref = useRef();
  const tip = useTooltip();

  useEffect(() => {
    if (!data || !data.length) return;
    const filtered = data.filter(d => d.growth !== null);
    const container = ref.current;
    const width = container.clientWidth;
    const height = 260;
    const m = { top: 20, right: 20, bottom: 40, left: 55 };

    d3.select(container).selectAll('*').remove();
    const svg = d3.select(container).append('svg').attr('width', width).attr('height', height);
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`);
    const w = width - m.left - m.right, h = height - m.top - m.bottom;

    const x = d3.scaleBand().domain(filtered.map(d => d.YearMonth)).range([0, w]).padding(0.35);
    const maxAbs = d3.max(filtered, d => Math.abs(d.growth));
    const y = d3.scaleLinear().domain([-maxAbs * 1.2, maxAbs * 1.2]).range([h, 0]);

    g.append('g').attr('transform', `translate(0,${h})`).call(d3.axisBottom(x).tickSize(0))
      .selectAll('text').attr('transform', 'rotate(-35)').style('text-anchor', 'end');
    g.append('g').call(d3.axisLeft(y).ticks(5).tickFormat(d => `${d}%`));

    // Zero line
    g.append('line').attr('x1', 0).attr('x2', w).attr('y1', y(0)).attr('y2', y(0))
      .attr('stroke', '#8b8fa3').attr('stroke-dasharray', '4,3');

    g.selectAll('.bar').data(filtered).join('rect')
      .attr('x', d => x(d.YearMonth))
      .attr('y', d => d.growth >= 0 ? y(d.growth) : y(0))
      .attr('width', x.bandwidth())
      .attr('height', d => Math.abs(y(d.growth) - y(0)))
      .attr('fill', d => d.growth >= 0 ? '#34d399' : '#f87171')
      .attr('rx', 3).attr('opacity', 0.85)
      .on('mouseenter', (e, d) => tip.show(e, `<strong>${d.YearMonth}</strong><br>Croissance: ${d.growth > 0 ? '+' : ''}${d.growth.toFixed(1)}%`))
      .on('mouseleave', tip.hide);
  }, [data]);

  return <div ref={ref} />;
}
