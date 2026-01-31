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

export default function RFMScatter({ data }) {
  const ref = useRef();
  const tip = useTooltip();

  useEffect(() => {
    if (!data || !data.length) return;
    const container = ref.current;
    const width = container.clientWidth;
    const height = 420;
    const m = { top: 20, right: 20, bottom: 45, left: 60 };

    d3.select(container).selectAll('*').remove();
    const svg = d3.select(container).append('svg').attr('width', width).attr('height', height);
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`);
    const w = width - m.left - m.right, h = height - m.top - m.bottom;

    const x = d3.scaleLinear().domain([0, d3.max(data, d => d.Recency) * 1.05]).range([0, w]);
    const y = d3.scaleLinear().domain([0, d3.max(data, d => d.Monetary) * 1.05]).range([h, 0]);
    const r = d3.scaleSqrt().domain([1, d3.max(data, d => d.Frequency)]).range([3, 16]);

    g.append('g').attr('transform', `translate(0,${h})`).call(d3.axisBottom(x).ticks(8));
    g.append('g').call(d3.axisLeft(y).ticks(6).tickFormat(d => `£${d3.format('.2s')(d)}`));

    // Axis labels
    svg.append('text').attr('x', m.left + w / 2).attr('y', height - 4).attr('text-anchor', 'middle')
      .style('fill', '#8b8fa3').style('font-size', '12px').text('Récence (jours)');
    svg.append('text').attr('transform', 'rotate(-90)').attr('x', -(m.top + h / 2)).attr('y', 14)
      .attr('text-anchor', 'middle').style('fill', '#8b8fa3').style('font-size', '12px').text('Valeur monétaire (£)');

    g.selectAll('circle').data(data).join('circle')
      .attr('cx', d => x(d.Recency)).attr('cy', d => y(d.Monetary))
      .attr('r', d => r(d.Frequency))
      .attr('fill', d => COLORS[d.Segment] || '#666')
      .attr('opacity', 0.6).attr('stroke', 'none')
      .on('mouseenter', (e, d) => {
        d3.select(e.target).attr('opacity', 1).attr('stroke', '#fff').attr('stroke-width', 1.5);
        tip.show(e, `<strong>${d.Segment}</strong><br>Récence: ${d.Recency}j<br>Fréquence: ${d.Frequency}<br>CA: £${d.Monetary.toLocaleString()}`);
      })
      .on('mouseleave', (e) => {
        d3.select(e.target).attr('opacity', 0.6).attr('stroke', 'none');
        tip.hide();
      });

    // Legend
    const segments = [...new Set(data.map(d => d.Segment))];
    const leg = svg.append('g').attr('transform', `translate(${m.left + 10}, ${m.top + 5})`);
    segments.forEach((s, i) => {
      leg.append('circle').attr('cx', 0).attr('cy', i * 18).attr('r', 5).attr('fill', COLORS[s]);
      leg.append('text').attr('x', 12).attr('y', i * 18 + 4).text(s).style('fill', '#8b8fa3').style('font-size', '11px');
    });
  }, [data]);

  return <div ref={ref} />;
}
