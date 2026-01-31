import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { useTooltip } from './tooltip';

export default function RevenueChart({ data }) {
  const ref = useRef();
  const tip = useTooltip();

  useEffect(() => {
    if (!data || !data.length) return;
    const container = ref.current;
    const width = container.clientWidth;
    const height = 370;
    const m = { top: 20, right: 55, bottom: 40, left: 65 };

    d3.select(container).selectAll('*').remove();
    const svg = d3.select(container).append('svg').attr('width', width).attr('height', height);
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`);
    const w = width - m.left - m.right, h = height - m.top - m.bottom;

    const x = d3.scaleBand().domain(data.map(d => d.YearMonth)).range([0, w]).padding(0.3);
    const yRev = d3.scaleLinear().domain([0, d3.max(data, d => d.revenue) * 1.1]).range([h, 0]);
    const yOrd = d3.scaleLinear().domain([0, d3.max(data, d => d.orders) * 1.2]).range([h, 0]);

    // Axes
    g.append('g').attr('transform', `translate(0,${h})`).call(d3.axisBottom(x).tickSize(0))
      .selectAll('text').attr('transform', 'rotate(-35)').style('text-anchor', 'end');
    g.append('g').call(d3.axisLeft(yRev).ticks(6).tickFormat(d => `£${d3.format('.2s')(d)}`));
    g.append('g').attr('transform', `translate(${w},0)`).call(d3.axisRight(yOrd).ticks(5));

    // Bars
    g.selectAll('.bar').data(data).join('rect').attr('class', 'bar')
      .attr('x', d => x(d.YearMonth)).attr('y', d => yRev(d.revenue))
      .attr('width', x.bandwidth()).attr('height', d => h - yRev(d.revenue))
      .attr('fill', '#4f8ff7').attr('rx', 3).attr('opacity', 0.85)
      .on('mouseenter', (e, d) => tip.show(e, `<strong>${d.YearMonth}</strong><br>CA: £${d.revenue.toLocaleString()}<br>Commandes: ${d.orders}<br>Clients: ${d.customers}`))
      .on('mouseleave', tip.hide);

    // Line
    const line = d3.line().x(d => x(d.YearMonth) + x.bandwidth() / 2).y(d => yOrd(d.orders)).curve(d3.curveMonotoneX);
    g.append('path').datum(data).attr('d', line).attr('fill', 'none').attr('stroke', '#f87171').attr('stroke-width', 2.5);
    g.selectAll('.dot').data(data).join('circle').attr('cx', d => x(d.YearMonth) + x.bandwidth() / 2).attr('cy', d => yOrd(d.orders))
      .attr('r', 4).attr('fill', '#f87171');

    // Legend
    const leg = svg.append('g').attr('transform', `translate(${m.left + 10}, 10)`);
    leg.append('rect').attr('width', 12).attr('height', 12).attr('fill', '#4f8ff7').attr('rx', 2);
    leg.append('text').attr('x', 18).attr('y', 10).text("CA (£)").style('fill', '#8b8fa3').style('font-size', '11px');
    leg.append('rect').attr('x', 80).attr('width', 12).attr('height', 12).attr('fill', '#f87171').attr('rx', 2);
    leg.append('text').attr('x', 98).attr('y', 10).text('Commandes').style('fill', '#8b8fa3').style('font-size', '11px');
  }, [data]);

  return <div ref={ref} />;
}
