import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { useTooltip } from './tooltip';

export default function ProductsBar({ data }) {
  const ref = useRef();
  const tip = useTooltip();

  useEffect(() => {
    if (!data || !data.length) return;
    const top = data.slice(0, 15);
    const container = ref.current;
    const width = container.clientWidth;
    const height = Math.max(400, top.length * 30);
    const m = { top: 10, right: 20, bottom: 20, left: 220 };

    d3.select(container).selectAll('*').remove();
    const svg = d3.select(container).append('svg').attr('width', width).attr('height', height);
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`);
    const w = width - m.left - m.right, h = height - m.top - m.bottom;

    const y = d3.scaleBand().domain(top.map(d => d.Description)).range([0, h]).padding(0.2);
    const x = d3.scaleLinear().domain([0, d3.max(top, d => d.revenue) * 1.1]).range([0, w]);

    g.append('g').call(d3.axisLeft(y).tickSize(0)).selectAll('text')
      .style('font-size', '10px').text(d => d.length > 28 ? d.slice(0, 28) + '...' : d);
    g.append('g').attr('transform', `translate(0,${h})`).call(d3.axisBottom(x).ticks(5).tickFormat(d => `£${d3.format('.2s')(d)}`));

    g.selectAll('.bar').data(top).join('rect')
      .attr('y', d => y(d.Description)).attr('height', y.bandwidth())
      .attr('x', 0).attr('width', d => x(d.revenue))
      .attr('fill', '#4f8ff7').attr('rx', 4).attr('opacity', 0.85)
      .on('mouseenter', (e, d) => tip.show(e, `<strong>${d.Description}</strong><br>CA: £${d.revenue.toLocaleString()}<br>Qté: ${d.quantity.toLocaleString()}<br>Commandes: ${d.orders}`))
      .on('mouseleave', tip.hide);
  }, [data]);

  return <div ref={ref} />;
}
