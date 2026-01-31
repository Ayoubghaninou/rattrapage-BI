import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import { useTooltip } from './tooltip';

const WORLD_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

export default function WorldMap({ data }) {
  const ref = useRef();
  const tip = useTooltip();
  const worldRef = useRef(null);

  useEffect(() => {
    if (!data || !data.length) return;

    const draw = (world) => {
      const container = ref.current;
      const width = container.clientWidth;
      const height = 420;

      d3.select(container).selectAll('*').remove();
      const svg = d3.select(container).append('svg').attr('width', width).attr('height', height);

      const projection = d3.geoNaturalEarth1().fitSize([width, height], topojson.feature(world, world.objects.countries));
      const path = d3.geoPath(projection);

      const revenueByISO = {};
      const nameByISO = {};
      data.forEach(d => {
        if (d.iso) {
          revenueByISO[d.iso] = (revenueByISO[d.iso] || 0) + d.revenue;
          nameByISO[d.iso] = d.Country;
        }
      });

      const maxRev = d3.max(Object.values(revenueByISO));
      const color = d3.scaleSequentialLog([1, maxRev], d3.interpolateBlues);

      const countries = topojson.feature(world, world.objects.countries).features;

      // ISO numeric -> ISO alpha-3 mapping for the TopoJSON
      // world-atlas uses ISO numeric IDs, we need to map to our ISO alpha-3 codes
      const numToAlpha = {};
      const isoMap = {"004":"AFG","008":"ALB","012":"DZA","020":"AND","024":"AGO","028":"ATG","032":"ARG","036":"AUS","040":"AUT","044":"BHS","048":"BHR","050":"BGD","051":"ARM","056":"BEL","060":"BMU","064":"BTN","068":"BOL","070":"BIH","072":"BWA","076":"BRA","084":"BLZ","090":"SLB","092":"VGB","096":"BRN","100":"BGR","104":"MMR","108":"BDI","112":"BLR","116":"KHM","120":"CMR","124":"CAN","132":"CPV","140":"CAF","144":"LKA","148":"TCD","152":"CHL","156":"CHN","158":"TWN","170":"COL","174":"COM","178":"COG","180":"COD","184":"COK","188":"CRI","191":"HRV","192":"CUB","196":"CYP","203":"CZE","204":"BEN","208":"DNK","212":"DMA","214":"DOM","218":"ECU","222":"SLV","226":"GNQ","231":"ETH","232":"ERI","233":"EST","242":"FJI","246":"FIN","250":"FRA","258":"PYF","262":"DJI","266":"GAB","268":"GEO","270":"GMB","275":"PSE","276":"DEU","288":"GHA","300":"GRC","308":"GRD","320":"GTM","324":"GIN","328":"GUY","332":"HTI","336":"VAT","340":"HND","348":"HUN","352":"ISL","356":"IND","360":"IDN","364":"IRN","368":"IRQ","372":"IRL","376":"ISR","380":"ITA","384":"CIV","388":"JAM","392":"JPN","398":"KAZ","400":"JOR","404":"KEN","408":"PRK","410":"KOR","414":"KWT","417":"KGZ","418":"LAO","422":"LBN","426":"LSO","428":"LVA","430":"LBR","434":"LBY","438":"LIE","440":"LTU","442":"LUX","450":"MDG","454":"MWI","458":"MYS","462":"MDV","466":"MLI","470":"MLT","478":"MRT","480":"MUS","484":"MEX","492":"MCO","496":"MNG","498":"MDA","499":"MNE","504":"MAR","508":"MOZ","512":"OMN","516":"NAM","520":"NRU","524":"NPL","528":"NLD","540":"NCL","554":"NZL","558":"NIC","562":"NER","566":"NGA","570":"NIU","578":"NOR","586":"PAK","591":"PAN","598":"PNG","600":"PRY","604":"PER","608":"PHL","616":"POL","620":"PRT","624":"GNB","626":"TLS","630":"PRI","634":"QAT","642":"ROU","643":"RUS","646":"RWA","659":"KNA","662":"LCA","670":"VCT","674":"SMR","678":"STP","682":"SAU","686":"SEN","688":"SRB","690":"SYC","694":"SLE","702":"SGP","703":"SVK","704":"VNM","705":"SVN","706":"SOM","710":"ZAF","716":"ZWE","720":"YEM","724":"ESP","728":"SSD","729":"SDN","732":"ESH","740":"SUR","748":"SWZ","752":"SWE","756":"CHE","760":"SYR","762":"TJK","764":"THA","768":"TGO","776":"TON","780":"TTO","784":"ARE","788":"TUN","792":"TUR","795":"TKM","798":"TUV","800":"UGA","804":"UKR","807":"MKD","818":"EGY","826":"GBR","834":"TZA","840":"USA","854":"BFA","858":"URY","860":"UZB","862":"VEN","887":"YEM","894":"ZMB"};

      svg.selectAll('path').data(countries).join('path')
        .attr('d', path)
        .attr('fill', d => {
          const alpha = isoMap[d.id];
          return alpha && revenueByISO[alpha] ? color(revenueByISO[alpha]) : '#1e2130';
        })
        .attr('stroke', '#2a2d3e').attr('stroke-width', 0.5)
        .on('mouseenter', (e, d) => {
          const alpha = isoMap[d.id];
          const name = nameByISO[alpha] || d.properties?.name || 'Unknown';
          const rev = revenueByISO[alpha];
          if (rev) {
            d3.select(e.target).attr('stroke', '#4f8ff7').attr('stroke-width', 1.5);
            tip.show(e, `<strong>${name}</strong><br>CA: £${rev.toLocaleString()}`);
          }
        })
        .on('mouseleave', (e) => {
          d3.select(e.target).attr('stroke', '#2a2d3e').attr('stroke-width', 0.5);
          tip.hide();
        });

      // Legend
      const legendW = 200, legendH = 10;
      const lg = svg.append('g').attr('transform', `translate(20, ${height - 30})`);
      const defs = svg.append('defs');
      const grad = defs.append('linearGradient').attr('id', 'map-grad');
      grad.append('stop').attr('offset', '0%').attr('stop-color', d3.interpolateBlues(0));
      grad.append('stop').attr('offset', '100%').attr('stop-color', d3.interpolateBlues(1));
      lg.append('rect').attr('width', legendW).attr('height', legendH).attr('fill', 'url(#map-grad)').attr('rx', 3);
      lg.append('text').attr('y', -4).text('Faible').style('fill', '#8b8fa3').style('font-size', '10px');
      lg.append('text').attr('x', legendW).attr('y', -4).attr('text-anchor', 'end').text('Élevé').style('fill', '#8b8fa3').style('font-size', '10px');
    };

    if (worldRef.current) {
      draw(worldRef.current);
    } else {
      fetch(WORLD_URL).then(r => r.json()).then(world => {
        worldRef.current = world;
        draw(world);
      });
    }
  }, [data]);

  return <div ref={ref} />;
}
