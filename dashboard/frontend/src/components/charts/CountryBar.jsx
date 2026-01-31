import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { useTooltip } from './tooltip';

export default function CountryBar({ data }) {
  const ref = useRef();
  const tip = useTooltip();

  useEffect(() => {
    if (!data || !data.length) return;
    const top = data.slice(0, 15);
    const container = ref.current;
    const width = container.clientWidth;
    const height = 420;
    const m = { top: 10, right: 20, bottom: 20, left: 130 };

    d3.select(container).selectAll('*').remove();
    const svg = d3.select(container).append('svg').attr('width', width).attr('height', height);
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`);
    const w = width - m.left - m.right, h = height - m.top - m.bottom;

    const y = d3.scaleBand().domain(top.map(d => d.Country)).range([0, h]).padding(0.25);
    const x = d3.scaleLinear().domain([0, d3.max(top, d => d.revenue) * 1.1]).range([0, w]);
    const color = d3.scaleSequential([0, d3.max(top, d => d.revenue)], d3.interpolateGnBu);

    g.append('g').call(d3.axisLeft(y).tickSize(0)).selectAll('text').style('font-size', '11px');
    g.append('g').attr('transform', `translate(0,${h})`).call(d3.axisBottom(x).ticks(5).tickFormat(d => `£${d3.format('.2s')(d)}`));

    g.selectAll('.bar').data(top).join('rect')
      .attr('y', d => y(d.Country)).attr('height', y.bandwidth())
      .attr('x', 0).attr('width', d => x(d.revenue))
      .attr('fill', d => color(d.revenue)).attr('rx', 4)
      .on('mouseenter', (e, d) => tip.show(e, `<strong>${d.Country}</strong><br>CA: £${d.revenue.toLocaleString()}<br>Commandes: ${d.orders}<br>Clients: ${d.customers}`))
      .on('mouseleave', tip.hide);
  }, [data]);

  return <div ref={ref} />;
}
