import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { useTooltip } from './tooltip';

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export default function Heatmap({ data }) {
  const ref = useRef();
  const tip = useTooltip();

  useEffect(() => {
    if (!data || !data.length) return;
    const container = ref.current;
    const width = container.clientWidth;
    const height = 280;
    const m = { top: 25, right: 20, bottom: 30, left: 50 };

    d3.select(container).selectAll('*').remove();
    const svg = d3.select(container).append('svg').attr('width', width).attr('height', height);
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`);
    const w = width - m.left - m.right, h = height - m.top - m.bottom;

    const hours = [...new Set(data.map(d => d.Hour))].sort((a, b) => a - b);
    const days = [...new Set(data.map(d => d.day))];
    // Sort days by DayOfWeek value
    const dayOrder = {};
    data.forEach(d => { dayOrder[d.day] = d.DayOfWeek; });
    days.sort((a, b) => dayOrder[a] - dayOrder[b]);

    const x = d3.scaleBand().domain(hours).range([0, w]).padding(0.06);
    const y = d3.scaleBand().domain(days).range([0, h]).padding(0.06);
    const color = d3.scaleSequential([0, d3.max(data, d => d.TotalAmount)], d3.interpolateYlOrRd);

    g.append('g').attr('transform', `translate(0,${h})`).call(d3.axisBottom(x).tickSize(0).tickFormat(d => `${d}h`));
    g.append('g').call(d3.axisLeft(y).tickSize(0));

    g.selectAll('rect').data(data).join('rect')
      .attr('x', d => x(d.Hour)).attr('y', d => y(d.day))
      .attr('width', x.bandwidth()).attr('height', y.bandwidth())
      .attr('fill', d => color(d.TotalAmount)).attr('rx', 3)
      .on('mouseenter', (e, d) => tip.show(e, `<strong>${d.day} ${d.Hour}h</strong><br>CA: £${d.TotalAmount.toLocaleString()}`))
      .on('mouseleave', tip.hide);
  }, [data]);

  return <div ref={ref} />;
}
