import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { useTooltip } from './tooltip';

export default function HourlyChart({ data }) {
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

    const x = d3.scaleLinear().domain(d3.extent(data, d => d.Hour)).range([0, w]);
    const y = d3.scaleLinear().domain([0, d3.max(data, d => d.TotalAmount) * 1.1]).range([h, 0]);

    g.append('g').attr('transform', `translate(0,${h})`).call(d3.axisBottom(x).ticks(12).tickFormat(d => `${d}h`));
    g.append('g').call(d3.axisLeft(y).ticks(5).tickFormat(d => `£${d3.format('.2s')(d)}`));

    const area = d3.area().x(d => x(d.Hour)).y0(h).y1(d => y(d.TotalAmount)).curve(d3.curveMonotoneX);
    const line = d3.line().x(d => x(d.Hour)).y(d => y(d.TotalAmount)).curve(d3.curveMonotoneX);

    // Gradient
    const defs = svg.append('defs');
    const grad = defs.append('linearGradient').attr('id', 'hourGrad').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 1);
    grad.append('stop').attr('offset', '0%').attr('stop-color', '#f97316').attr('stop-opacity', 0.4);
    grad.append('stop').attr('offset', '100%').attr('stop-color', '#f97316').attr('stop-opacity', 0.02);

    g.append('path').datum(data).attr('d', area).attr('fill', 'url(#hourGrad)');
    g.append('path').datum(data).attr('d', line).attr('fill', 'none').attr('stroke', '#f97316').attr('stroke-width', 2.5);

    g.selectAll('circle').data(data).join('circle')
      .attr('cx', d => x(d.Hour)).attr('cy', d => y(d.TotalAmount))
      .attr('r', 4).attr('fill', '#f97316')
      .on('mouseenter', (e, d) => tip.show(e, `<strong>${d.Hour}h</strong><br>CA: £${d.TotalAmount.toLocaleString()}`))
      .on('mouseleave', tip.hide);
  }, [data]);

  return <div ref={ref} />;
}
