import * as d3 from 'd3';
import {prepareCounties, number, truth, integer} from './q123-data.js';
import {countyMap, tooltip, countyLines} from './q123-ui.js';

export function createQ1(countyRows, stateRows, geography) {
  const counties = prepareCounties(countyRows), byId = new Map(counties.map(d => [d.id, d]));
  const states = stateRows.map(d => ({...d, stations: number(d.stations), ports: number(d.total_ports), complete: truth(d.ports_complete)}))
    .sort((a, b) => d3.descending(a.ports, b.ports));
  const root = d3.create('div').attr('class', 'q123-dashboard q1-dashboard');
  root.html(`<div class="q123-stats"><div><strong>${integer(d3.sum(states, d => d.stations))}</strong><span>public stations</span></div><div><strong>${integer(d3.sum(states, d => d.ports))}+</strong><span>recorded ports · incomplete national total</span></div><div><strong>${integer(counties.filter(d => d.stations === 0).length)}</strong><span>counties with no stations recorded</span></div></div>
    <div class="q1-grid"><section class="panel"><h2>Ports are concentrated in a few places.</h2><p class="q123-caption">County circle area = total ports · Albers USA, AK / HI insets</p><div class="q1-map"></div><div class="q1-size-key"></div><p class="q123-caption">No circle = no stations recorded (795 counties). Hollow dashed circle = incomplete ports (Solano, CA).</p></section>
    <section class="panel q1-bars-panel"><h2>Locations and capacity.</h2><p class="q123-caption">All 50 states + DC · same order by recorded ports</p><div class="q1-bars-axis"></div><div class="q1-bars-scroll" tabindex="0" aria-label="Scrollable state station and port charts"></div><p class="q123-caption">Separate linear axes. † California's ports are a recorded subtotal.</p></section></div>
    <p class="q123-note"><strong>Read the two measures together.</strong> A station is a charging location; a port can charge one vehicle at a time. Massachusetts has more locations than Texas but fewer ports. Circle size describes absolute supply, not supply relative to residents.</p>
    <p class="q123-caption">State totals use the AFDC state field. County totals use the spatial join: two unresolved stations remain in state totals but are absent from county totals; three stations cross state boundaries after the spatial join. California includes one station with unreported port counts.</p>`);
  const tip = tooltip(root);
  const map = countyMap(root.select('.q1-map'), geography, 'US county map showing proportional symbols for recorded charging ports.');
  map.counties.attr('fill', '#eef1e8');
  map.counties.append('title').text(g => { const d = byId.get(g.id); return `${d.name}, ${d.state}\n${countyLines(d).join('\n')}`; });
  map.counties.on('pointerenter pointermove', (e, g) => tip.show(e, `${byId.get(g.id).name}, ${byId.get(g.id).state}`, countyLines(byId.get(g.id)))).on('pointerleave', tip.hide);
  const radius = d3.scaleSqrt().domain([0, 10000]).range([0, 18]);
  const symbols = geography.counties.filter(g => { const d = byId.get(g.id); return d && (d.ports > 0 || !d.complete); })
    .sort((a, b) => d3.descending(byId.get(a.id).ports ?? 0, byId.get(b.id).ports ?? 0));
  const circles = map.svg.append('g').selectAll('circle').data(symbols).join('circle').attr('class', 'q1-port-circle')
    .attr('data-fips', g => g.id).attr('cx', g => g.centroid[0]).attr('cy', g => g.centroid[1])
    .attr('r', g => byId.get(g.id).complete ? radius(byId.get(g.id).ports) : 5)
    .attr('fill', g => byId.get(g.id).complete ? '#25745c' : '#ffffff')
    .attr('fill-opacity', g => byId.get(g.id).complete ? .45 : 1)
    .attr('stroke', '#193c34').attr('stroke-width', .7).attr('stroke-dasharray', g => byId.get(g.id).complete ? null : '2 1')
    .on('pointerenter pointermove', (e, g) => tip.show(e, `${byId.get(g.id).name}, ${byId.get(g.id).state}`, countyLines(byId.get(g.id)))).on('pointerleave', tip.hide);
  circles.append('title').text(g => `${byId.get(g.id).name}, ${byId.get(g.id).state}: ${byId.get(g.id).complete ? integer(byId.get(g.id).ports) + ' ports' : 'ports incomplete'}`);
  const key = root.select('.q1-size-key').append('svg').attr('viewBox', `0 0 ${map.svg.attr('viewBox').split(' ')[2]} 66`).attr('role', 'img').attr('aria-label', 'Circle area reference: 100, 1,000 and 10,000 ports.');
  [100,1000,10000].forEach((v, i) => {
    key.append('circle').attr('cx', 40+i*170).attr('cy', 30).attr('r', radius(v)).attr('fill', '#25745c').attr('fill-opacity', .45).attr('stroke', '#193c34');
    key.append('text').attr('x', 65+i*170).attr('y', 35).text(`${integer(v)} ports`);
  });

  const width = 600, rowHeight = 30, x1 = d3.scaleLinear([0,21000], [155,330]), x2 = d3.scaleLinear([0,70000], [385,560]);
  const axis = root.select('.q1-bars-axis').append('svg').attr('viewBox', `0 0 ${width} 68`).attr('class', 'q123-chart');
  axis.append('text').attr('x', 155).attr('y', 16).text('Stations');
  axis.append('text').attr('x', 385).attr('y', 16).text('Recorded ports');
  for (const [x, ticks] of [[x1,[0,10000,21000]],[x2,[0,35000,70000]]]) {
    axis.append('g').attr('transform', 'translate(0,46)').call(d3.axisBottom(x).tickValues(ticks).tickFormat(d3.format('~s')).tickSize(0).tickPadding(8));
  }
  const svg = root.select('.q1-bars-scroll').append('svg').attr('viewBox', `0 0 ${width} ${states.length*rowHeight+8}`).attr('class', 'q123-chart');
  const rows = svg.selectAll('g.state-row').data(states).join('g').attr('class', 'state-row').attr('data-state', d => d.state).attr('transform', (_, i) => `translate(0,${i*rowHeight})`);
  rows.append('rect').attr('width', width).attr('height', rowHeight).attr('fill', (_, i) => i % 2 ? '#f6f8f2' : '#ffffff');
  rows.append('text').attr('x', 0).attr('y', 20).attr('class', 'q1-state-name').text(d => `${d.state_name}${d.complete ? '' : ' †'}`);
  rows.append('rect').attr('x', x1(0)).attr('y', 6).attr('width', d => x1(d.stations)-x1(0)).attr('height', 18).attr('fill', '#79a781');
  rows.append('rect').attr('x', x2(0)).attr('y', 6).attr('width', d => x2(d.ports)-x2(0)).attr('height', 18).attr('fill', '#25745c')
    .attr('stroke', d => d.complete ? 'none' : '#193c34').attr('stroke-dasharray', d => d.complete ? null : '3 2');
  rows.append('text').attr('x', 336).attr('y', 19).attr('class', 'q1-value').text(d => integer(d.stations));
  rows.append('text').attr('x', 566).attr('y', 19).attr('class', 'q1-value').text(d => integer(d.ports));
  rows.append('title').text(d => `${d.state_name}: ${integer(d.stations)} stations, ${integer(d.ports)} recorded ports${d.complete ? '' : ' (incomplete subtotal)'}`);
  rows.on('pointerenter pointermove', (e, d) => tip.show(e, d.state_name, [`${integer(d.stations)} public stations`, `${integer(d.ports)} recorded ports${d.complete ? '' : ' · incomplete subtotal'}`, `Level 1 ${integer(+d.l1_ports)} / Level 2 ${integer(+d.l2_ports)} / DC fast ${integer(+d.dcfc_ports)}`])).on('pointerleave', tip.hide);
  return root.node();
}
