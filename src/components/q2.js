import * as d3 from 'd3';
import {prepareCounties, orderedCounties, countyColors, metricLabel, palette, integer, decimal, populationRateRange} from './q123-data.js';
import {countyMap, tooltip, countyLines} from './q123-ui.js';

export function createQ2(rows, geography) {
  const counties = prepareCounties(rows), byId = new Map(counties.map(d => [d.id, d]));
  const byShape = new Map(geography.counties.map(d => [d.id, d]));
  let metric = 'rate', selectedId = byId.has('08047') ? '08047' : counties[0].id;
  const root = d3.create('div').attr('class', 'q123-dashboard q2-dashboard');
  root.html(`<div class="q2-toolbar"><div class="metric-controls" role="group" aria-label="Charging supply measure"><button type="button" data-metric="count">Total ports</button><button type="button" data-metric="rate">Ports / 100,000 residents</button></div><label for="q2-county">Find a county <select id="q2-county" aria-label="Find a county"></select></label></div>
    <div class="q2-grid"><div><section class="panel"><h2>A different denominator. A different picture.</h2><p class="q123-caption q2-map-caption"></p><div class="q2-map"></div><div class="q2-legend"></div><p class="q123-caption">▧ No stations recorded (795) · □ Dashed outline: incomplete ports (1).<br>Click a county to link the map, ranked dots and county profile. AK / HI are insets.</p></section>
    <section class="panel q2-profile" aria-label="Selected county profile" aria-live="polite"></section></div>
    <section class="panel q2-ranking"><h2>How the rankings change.</h2><p class="q123-caption">3,143 eligible counties · national ranks; ties share the lowest rank.<br>● Population ≥10,000 &nbsp; ○ Population &lt;10,000 · square-root x-axis</p><div class="q2-axis"></div><div class="q2-dots-scroll" tabindex="0" aria-label="Scrollable ranked county dot plot"></div><p class="q123-caption">One county is excluded from both rankings: Solano, CA (port counts incomplete). Select it on the map or in the county menu to inspect it.</p></section></div>
    <p class="q123-note"><strong>Per-capita supply is a resident-based comparison.</strong> It does not measure EV ownership, highway traffic, visitors, charging demand, reliability, price or waiting time. Small populations can produce high rates from very few ports; adding one station can change the ranking substantially.</p>
    <p class="q123-caption q2-selection-status" role="status" aria-live="polite"></p>`);
  const tip = tooltip(root), map = countyMap(root.select('.q2-map'), geography, 'County choropleth linked to a ranked dot plot. Select a county or use the Find a county menu.');
  const marker = map.svg.append('circle').attr('class', 'q2-selection-marker').attr('r', 6).attr('fill', 'none').attr('stroke', '#c2892f').attr('stroke-width', 1.8).attr('pointer-events', 'none');
  const select = root.select('#q2-county');
  select.selectAll('option').data([...counties].sort((a, b) => d3.ascending(`${a.state} ${a.name}`, `${b.state} ${b.name}`))).join('option')
    .attr('value', d => d.id).text(d => `${d.name}, ${d.state}${d.eligible ? '' : ' · incomplete'}`);
  const W = 620, H = 28, left = 272, right = 590;
  const axis = root.select('.q2-axis').append('svg').attr('class', 'q123-chart').attr('viewBox', `0 0 ${W} 64`);
  const axisTitle = axis.append('text').attr('x', left).attr('y', 16).attr('class', 'q2-axis-title');
  const axisTicks = axis.append('g').attr('transform', 'translate(0,37)');
  axis.append('text').attr('x', 0).attr('y', 45).text('Rank / County');
  const plot = root.select('.q2-dots-scroll').append('svg').attr('class', 'q123-chart').attr('role', 'group').attr('aria-label', 'County ranking dot plot');
  const rowGroups = plot.selectAll('g.q2-dot-row').data(counties.filter(d => d.eligible), d => d.id).join('g')
    .attr('class', 'q2-dot-row').attr('data-fips', d => d.id).attr('tabindex', 0).attr('role', 'button');
  rowGroups.append('rect').attr('class', 'q2-row-bg').attr('width', W).attr('height', H);
  rowGroups.append('text').attr('class', 'q2-row-label').attr('x', 6).attr('y', 18);
  rowGroups.append('line').attr('x1', left).attr('x2', right).attr('y1', H/2).attr('y2', H/2).attr('stroke', '#e6ece1');
  rowGroups.append('circle').attr('class', 'q2-dot').attr('cy', H/2).attr('r', 4).attr('stroke', '#25745c').attr('stroke-width', 1.5);
  rowGroups.append('title');

  function selection(id, scroll = true) {
    selectedId = id; tip.hide();
    const d = byId.get(id), shape = byShape.get(id);
    select.property('value', id);
    map.counties.classed('is-selected', g => g.id === id).attr('aria-pressed', g => String(g.id === id));
    map.highlight.attr('display', shape ? null : 'none').attr('d', shape ? map.path(shape) : null).attr('data-fips', id);
    marker.attr('display', shape ? null : 'none').attr('cx', shape?.centroid[0] ?? 0).attr('cy', shape?.centroid[1] ?? 0);
    rowGroups.attr('aria-pressed', r => String(r.id === id)).classed('is-selected', r => r.id === id);
    rowGroups.select('.q2-row-bg').attr('fill', r => r.id === id ? '#e3edcf' : '#ffffff');
    const profile = root.select('.q2-profile'); profile.selectAll('*').remove();
    profile.append('p').attr('class', 'q123-eyebrow').text('SELECTED COUNTY');
    profile.append('h2').attr('class', 'q2-county-name').text(`${d.name}, ${d.state}`);
    const metrics = profile.append('dl').attr('class', 'q2-detail-grid');
    for (const [label, value] of [
      ['Total ports', d.complete ? integer(d.ports) : 'Unavailable'],
      ['Population', integer(d.population)],
      ['Ports / 100,000', d.rate === null ? 'Unavailable' : decimal(d.rate)],
      ['Public stations', integer(d.stations)],
      ['Rank by total ports', d.eligible ? `#${integer(d.rankCount)}` : 'Not ranked'],
      ['Rank per 100,000', d.eligible ? `#${integer(d.rankRate)}` : 'Not ranked']
    ]) {
      const box = metrics.append('div'); box.append('dt').text(label); box.append('dd').text(value);
    }
    profile.append('p').attr('class', 'q2-rank-change').text(d.eligible ? `Count → rate rank: ${d.rankChange > 0 ? '+' : ''}${integer(d.rankChange)} places${d.rankChange > 0 ? ' (improvement)' : d.rankChange < 0 ? ' (decline)' : ' (unchanged)'}.` : 'Excluded from both rankings: one station has all port fields missing. This is not a zero.');
    if (d.small) profile.append('p').attr('class', 'q123-warning').text('Small denominator: fewer than 10,000 residents. Read the rate alongside the count and population.');
    const populationRange = populationRateRange(d);
    if (populationRange) profile.append('p').attr('class', 'q2-population-uncertainty q123-warning')
      .text(`ACS population: ${integer(d.population)} ± ${integer(d.populationMoe)} (published 90% margin of error). Holding ports fixed, the population-only rate range is ${decimal(populationRange.low)}–${populationRange.high === null ? 'unbounded' : decimal(populationRange.high)} per 100,000 residents. Ranks use population point estimates; this is not a rank uncertainty interval.`);

    root.select('.q2-selection-status').text(`Selected: ${d.name}, ${d.state}. ${d.eligible ? `Rank ${metric === 'count' ? d.rankCount : d.rankRate} by ${metricLabel(metric).toLowerCase()}.` : 'No ranked dot: port counts incomplete.'}`);
    if (scroll && d.eligible) {
      const order = orderedCounties(counties, metric), index = order.findIndex(r => r.id === id);
      const pane = root.select('.q2-dots-scroll').node();
      pane.scrollTop = Math.max(0, index*H - (pane.clientHeight || 480)/2 + H/2);
    }
  }

  function render() {
    tip.hide();
    root.attr('data-metric', metric);
    root.selectAll('[data-metric]').filter(function() { return this.tagName === 'BUTTON'; }).attr('aria-pressed', function() { return String(this.dataset.metric === metric); });
    const colors = countyColors(counties, metric), order = orderedCounties(counties, metric);
    map.counties.attr('fill', g => { const d = byId.get(g.id); return d?.eligible && d.ports === 0 ? map.zeroFill : colors.color(d); })
      .attr('stroke-dasharray', g => byId.get(g.id)?.eligible ? null : '2 1');
    const legend = root.select('.q2-legend'); legend.selectAll('*').remove();
    legend.append('p').attr('class', 'q123-caption').text(`${metricLabel(metric)} · ${metric === 'count' ? 'positive-count quantiles' : 'fixed rate bins'}`);
    const bins = legend.append('div').attr('class', 'q2-legend-bins');
    palette.forEach((color, i) => {
      const lower = i ? colors.cuts[i-1] : 0, upper = colors.cuts[i];
      const bin = bins.append('div'); bin.append('i').style('background', color);
      const f = d3.format(',~g');
      bin.append('span').text(metric === 'count' ? (upper === undefined ? `≥${f(lower)}` : i === 0 ? `<${f(upper)}` : `${f(lower)}–<${f(upper)}`) : (upper === undefined ? `>${f(lower)}` : `>${f(lower)}–${f(upper)}`));
    });
    const x = d3.scaleSqrt().domain(metric === 'count' ? [0,18829] : [0,1700]).range([left,right]);
    axisTitle.text(metricLabel(metric));
    axisTicks.call(d3.axisBottom(x).tickValues(metric === 'count' ? [0,100,1000,5000,18829] : [0,10,100,500,1700]).tickFormat(d3.format(',')).tickSize(0).tickPadding(9));
    const positions = new Map(order.map((d,i) => [d.id,i]));
    plot.attr('viewBox', `0 0 ${W} ${order.length*H}`);
    rowGroups.attr('transform', d => `translate(0,${positions.get(d.id)*H})`)
      .attr('aria-label', d => `${d.name}, ${d.state}, rank ${metric === 'count' ? d.rankCount : d.rankRate}, ${metric === 'count' ? integer(d.ports) : decimal(d.rate)} ${metricLabel(metric)}`)
      .sort((a,b) => positions.get(a.id)-positions.get(b.id));
    rowGroups.select('.q2-row-label').text(d => `#${integer(metric === 'count' ? d.rankCount : d.rankRate)}  ${d.name}, ${d.state}`);
    rowGroups.select('.q2-dot').attr('cx', d => x(metric === 'count' ? d.ports : d.rate)).attr('fill', d => d.small ? '#ffffff' : '#25745c');
    rowGroups.select('title').text(d => `${d.name}, ${d.state}\n${countyLines(d).join('\n')}\nCount rank #${d.rankCount} / rate rank #${d.rankRate}`);
    root.select('.q2-map-caption').text(`${metricLabel(metric)} · select a county on either view`);
    selection(selectedId);
  }
  map.counties.attr('role', 'button').attr('tabindex', -1)
    .attr('aria-label', g => `${byId.get(g.id).name}, ${byId.get(g.id).state}`)
    .on('pointerenter pointermove', (e,g) => tip.show(e, `${byId.get(g.id).name}, ${byId.get(g.id).state}`, countyLines(byId.get(g.id))))
    .on('pointerleave', tip.hide).on('click', (_,g) => selection(g.id))
    .on('keydown', (e,g) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selection(g.id); } });
  map.counties.append('title').text(g => `${byId.get(g.id).name}, ${byId.get(g.id).state}\n${countyLines(byId.get(g.id)).join('\n')}`);
  rowGroups.on('click', (_,d) => selection(d.id, false)).on('keydown', (e,d) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selection(d.id, false); } })
    .on('pointerenter pointermove', (e,d) => tip.show(e, `${d.name}, ${d.state}`, countyLines(d))).on('pointerleave', tip.hide);
  select.on('change', e => selection(e.target.value));
  root.selectAll('button[data-metric]').on('click', e => { metric = e.currentTarget.dataset.metric; render(); });
  render();
  return root.node();
}
