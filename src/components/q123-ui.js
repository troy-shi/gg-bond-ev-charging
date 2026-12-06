import * as d3 from 'd3';
import {integer, shown} from './q123-data.js';

let sequence = 0;
export function countyMap(container, geography, label) {
  const coordinates = geography.counties.flatMap(d => d.rings.flat());
  const [x0, x1] = d3.extent(coordinates, d => d[0]);
  const [y0, y1] = d3.extent(coordinates, d => d[1]);
  const svg = container.append('svg').attr('class', 'q123-map').attr('viewBox', `${x0-6} ${y0-6} ${x1-x0+12} ${y1-y0+12}`)
    .attr('role', 'group').attr('aria-label', label);
  const prefix = `county-map-${++sequence}`;
  const defs = svg.append('defs');
  const pattern = defs.append('pattern').attr('id', `${prefix}-zero`).attr('patternUnits', 'userSpaceOnUse').attr('width', 4).attr('height', 4);
  pattern.append('rect').attr('width', 4).attr('height', 4).attr('fill', '#f2f3ee');
  pattern.append('path').attr('d', 'M0,4L4,0').attr('stroke', '#ccd4c7').attr('stroke-width', .7);
  const line = d3.line().curve(d3.curveLinearClosed);
  const path = d => d.rings.map(line).join('');
  const counties = svg.append('g').selectAll('path').data(geography.counties).join('path')
    .attr('class', 'q123-county').attr('data-fips', d => d.id).attr('d', path);
  svg.append('g').attr('class', 'q123-state-borders').attr('pointer-events', 'none').selectAll('path')
    .data(geography.states).join('path').attr('d', path);
  const highlight = svg.append('path').attr('class', 'q123-map-highlight').attr('pointer-events', 'none').attr('display', 'none');
  return {svg, counties, highlight, path, zeroFill: `url(#${prefix}-zero)`};
}

export function tooltip(root) {
  const tip = root.append('div').attr('class', 'q123-tooltip').attr('role', 'tooltip').attr('hidden', true);
  return {
    show(event, title, lines) {
      tip.selectAll('*').remove();
      tip.append('strong').text(title);
      for (const line of lines) tip.append('div').text(line);
      tip.attr('hidden', null);
      const bounds = root.node().getBoundingClientRect();
      const box = tip.node().getBoundingClientRect();
      const x = Math.max(8, Math.min(event.clientX - bounds.left + 12, bounds.width - box.width - 8));
      const y = Math.max(8, event.clientY - bounds.top + 16);
      tip.style('left', `${x}px`).style('top', `${y}px`);
    },
    hide() { tip.attr('hidden', true); }
  };
}

export function countyLines(d) {
  return [
    `${integer(d.stations)} public stations · Population ${integer(d.population)}${d.populationMoe > 0 ? ` ± ${integer(d.populationMoe)} (ACS 90% MOE)` : ""}`,
    d.complete ? `${integer(d.ports)} ports: L1 ${shown(d.l1)} / L2 ${shown(d.l2)} / DC fast ${shown(d.dc)}` : 'Port counts incomplete; not zero.',
    d.rate === null ? 'Per-capita rate unavailable' : `${d.rate.toFixed(2)} ports per 100,000 residents`,
    d.stations === 0 ? 'No stations recorded in this snapshot.' : '',
    d.small ? 'Small denominator: fewer than 10,000 residents.' : ''
  ].filter(Boolean);
}
