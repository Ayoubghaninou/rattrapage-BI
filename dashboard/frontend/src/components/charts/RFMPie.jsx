import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { useTooltip } from './tooltip';

const COLORS = {
  "Champions": "#4f8ff7",
  "Clients fidèles": "#60a5fa",
  "Potentiels": "#fbbf24",
  "À risque": "#f97316",
  "Perdus": "#f87171"
};

export default function RFMPie({ data }) {
  const ref = useRef();
  const tip = useTooltip();

  useEffect(() => {
    if (!data || !data.length) return;
    const container = ref.current;
    const width = container.clientWidth;
    const height = 360;
    const radius = Math.min(width, height) / 2 - 30;

    d3.select(container).selectAll('*').remove();
    const svg = d3.select(container).append('svg').attr('width', width).attr('height', height);
    const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);

    const pie = d3.pie().value(d => d.clients).sort(null);
    const arc = d3.arc().innerRadius(radius * 0.55).outerRadius(radius);
    const arcHover = d3.arc().innerRadius(radius * 0.55).outerRadius(radius + 8);

    g.selectAll('path').data(pie(data)).join('path')
      .attr('d', arc)
      .attr('fill', d => COLORS[d.data.Segment] || '#666')
      .attr('stroke', '#0f1117').attr('stroke-width', 2)
      .on('mouseenter', (e, d) => {
        d3.select(e.target).transition().duration(150).attr('d', arcHover);
        tip.show(e, `<strong>${d.data.Segment}</strong><br>Clients: ${d.data.clients}<br>CA moyen: £${d.data.monetary_avg.toLocaleString()}`);
      })
      .on('mouseleave', (e) => {
        d3.select(e.target).transition().duration(150).attr('d', arc);
        tip.hide();
      });

    // Labels
    const labelArc = d3.arc().innerRadius(radius * 0.82).outerRadius(radius * 0.82);
    g.selectAll('.label').data(pie(data)).join('text')
      .attr('transform', d => `translate(${labelArc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .style('font-size', '10px').style('font-weight', '600').style('fill', '#e6e8f0')
      .text(d => d.data.clients > 200 ? d.data.Segment : '');
  }, [data]);

  return <div ref={ref} />;
}
