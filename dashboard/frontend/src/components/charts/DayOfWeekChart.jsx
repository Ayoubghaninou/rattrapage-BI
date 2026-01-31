import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { useTooltip } from './tooltip';

export default function DayOfWeekChart({ data }) {
  const ref = useRef();
  const tip = useTooltip();

  useEffect(() => {
    if (!data || !data.length) return;
    const container = ref.current;
    const width = container.clientWidth;
    const height = 320;
    const m = { top: 15, right: 15, bottom: 30, left: 60 };

    d3.select(container).selectAll('*').remove();
    const svg = d3.select(container).append('svg').attr('width', width).attr('height', height);
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`);
    const w = width - m.left - m.right, h = height - m.top - m.bottom;

    const x = d3.scaleBand().domain(data.map(d => d.day)).range([0, w]).padding(0.3);
    const y = d3.scaleLinear().domain([0, d3.max(data, d => d.TotalAmount) * 1.1]).range([h, 0]);

    g.append('g').attr('transform', `translate(0,${h})`).call(d3.axisBottom(x).tickSize(0));
    g.append('g').call(d3.axisLeft(y).ticks(5).tickFormat(d => `£${d3.format('.2s')(d)}`));

    g.selectAll('.bar').data(data).join('rect')
      .attr('x', d => x(d.day)).attr('width', x.bandwidth())
      .attr('y', d => y(d.TotalAmount)).attr('height', d => h - y(d.TotalAmount))
      .attr('fill', '#4f8ff7').attr('rx', 4).attr('opacity', 0.85)
      .on('mouseenter', (e, d) => tip.show(e, `<strong>${d.day}</strong><br>CA: £${d.TotalAmount.toLocaleString()}`))
      .on('mouseleave', tip.hide);
  }, [data]);

  return <div ref={ref} />;
}
