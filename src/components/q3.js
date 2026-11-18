import * as d3 from 'd3';
import {annualGroups, integer} from './q123-data.js';
import {tooltip} from './q123-ui.js';

export function createQ3(rows) {
  const all = annualGroups(rows), annual = all.filter(d => /^\d{4}$/.test(d.year));
  const total = d3.sum(all, d => d.stations), flagged = d3.sum(all, d => d.bulk);
  const before = all.find(d => d.year === 'before 2015'), invalid = all.find(d => d.year === 'missing or invalid date');
  const root = d3.create('div').attr('class', 'q123-dashboard q3-dashboard');
  root.html(`<div class="q123-stats"><div><strong>${integer(total)}</strong><span>stations in the current snapshot</span></div><div><strong>${integer(flagged)}</strong><span>stations on two flagged shared dates (${(100*flagged/total).toFixed(1)}%)</span></div><div><strong>30 Oct 2026</strong><span>snapshot cutoff · partial calendar year</span></div></div>
    <section class="panel q3-panel"><h2>Recorded opening year of today's stations.</h2><p class="q123-caption">Station counts, 2015–2026 · hover or focus a bar for exact values</p>
    <div class="q3-key"><span><i style="background:#25745c"></i>Other recorded dates</span><span><i class="q3-hatch-key"></i>Flagged shared dates · included in totals</span><span><i class="q3-partial-key"></i>Partial year · through 30 Oct</span></div><div class="q3-chart-scroll"></div>
    <div class="q3-outside"><span>Before 2015: <strong>${integer(before?.stations ?? 0)}</strong></span><span>Missing / invalid date: <strong>${integer(invalid?.stations ?? 0)}</strong></span><span>All 14 groups reconcile to <strong>${integer(total)}</strong> stations.</span></div></section>
    <div class="q3-notes"><section class="panel"><p class="q123-eyebrow">READ THE 2020 / 2021 SEGMENTS</p><h2>Shared dates need caution.</h2><p><strong>12 Jun 2020: 1,935 stations.</strong><br><strong>27 Jan 2021: 6,694 stations.</strong></p><p>Each date is shared by at least 500 stations. These concentrations suggest possible bulk database entries; they do not establish simultaneous physical openings. Hatched segments are part of the annual totals, not extra stations.</p></section>
    <section class="panel"><p class="q123-eyebrow">READ THE 2026 BAR</p><h2>A year still in progress.</h2><p>The snapshot stops on <strong>30 October 2026</strong>. Its 10,115 recorded stations cover a partial calendar year, so the bar is lighter and outlined with dashes. Compare it with complete years cautiously.</p></section></div>
    <p class="q123-note"><strong>This is not a historical supply series.</strong> This chart groups stations in the current snapshot by their recorded opening year. Closed stations are absent. Some dates are approximate or may reflect database entry; 8,629 stations share just two dates. These counts do not reconstruct the full history of charging supply. Today's port counts are not assigned to past years.</p>`);
  const tip = tooltip(root), W = 1120, H = 490, left = 70, right = 1100, top = 55, bottom = 425;
  const svg = root.select('.q3-chart-scroll').append('svg').attr('class', 'q3-chart q123-chart').attr('viewBox', `0 0 ${W} ${H}`)
    .attr('role', 'group').attr('aria-label', 'Station counts by recorded opening year, with flagged shared dates stacked within annual totals.');
  const hatchId = 'q3-bulk-hatch';
  const pattern = svg.append('defs').append('pattern').attr('id', hatchId).attr('patternUnits', 'userSpaceOnUse').attr('width', 7).attr('height', 7);
  pattern.append('rect').attr('width', 7).attr('height', 7).attr('fill', '#e7bd73');
  pattern.append('path').attr('d', 'M-1,1L1,-1M0,7L7,0M6,8L8,6').attr('stroke', '#785b28').attr('stroke-width', 1.3);
  const x = d3.scaleBand(annual.map(d => d.year), [left,right]).padding(.25);
  const y = d3.scaleLinear([0,14000], [bottom,top]);
  svg.append('g').attr('class', 'q3-y-axis').attr('transform', `translate(${left},0)`)
    .call(d3.axisLeft(y).tickValues([0,2000,4000,6000,8000,10000,12000,14000]).tickFormat(integer).tickSize(-(right-left)).tickPadding(10))
    .call(g => g.select('.domain').remove());
  svg.append('g').attr('transform', `translate(0,${bottom})`).call(d3.axisBottom(x).tickSize(0).tickPadding(15));
  svg.append('text').attr('x', left).attr('y', 25).text('Stations (count)');
  svg.append('text').attr('x', (left+right)/2).attr('y', H-8).attr('text-anchor', 'middle').text('Recorded opening year');
  const bars = svg.append('g').selectAll('g.q3-year').data(annual).join('g').attr('class', 'q3-year').attr('data-year', d => d.year)
    .attr('tabindex', 0).attr('role', 'img').attr('aria-label', d => `${d.year}: ${integer(d.stations)} stations, ${d.bulk} on flagged dates${d.partial ? ', partial year through October 30' : ''}`);
  bars.append('rect').attr('class', 'q3-other').attr('x', d => x(d.year)).attr('width', x.bandwidth())
    .attr('y', d => y(d.stations-d.bulk)).attr('height', d => y(0)-y(d.stations-d.bulk)).attr('fill', d => d.partial ? '#b0cba2' : '#25745c');
  bars.filter(d => d.bulk > 0).append('rect').attr('class', 'q3-bulk').attr('x', d => x(d.year)).attr('width', x.bandwidth())
    .attr('y', d => y(d.stations)).attr('height', d => y(d.stations-d.bulk)-y(d.stations)).attr('fill', `url(#${hatchId})`);
  bars.filter(d => d.partial).append('rect').attr('class', 'q3-partial').attr('x', d => x(d.year)).attr('width', x.bandwidth())
    .attr('y', d => y(d.stations)).attr('height', d => y(0)-y(d.stations)).attr('fill', 'none').attr('stroke', '#25745c').attr('stroke-width', 2).attr('stroke-dasharray', '5 4');
  bars.append('text').attr('class', 'q3-count-label').attr('x', d => x(d.year)+x.bandwidth()/2).attr('y', d => y(d.stations)-12).attr('text-anchor', 'middle').text(d => integer(d.stations));
  bars.filter(d => d.bulk > 0).append('text').attr('class', 'q3-bulk-label').attr('x', d => x(d.year)+x.bandwidth()/2)
    .attr('y', d => (y(d.stations)+y(d.stations-d.bulk))/2+4).attr('text-anchor', 'middle').text(d => integer(d.bulk));
  bars.filter(d => d.partial).append('text').attr('x', d => x(d.year)+x.bandwidth()/2).attr('y', bottom+43).attr('text-anchor', 'middle').attr('class', 'q3-partial-label').text('Partial year');
  function show(event,d) {
    const lines = [`${integer(d.stations)} stations · ${(100*d.stations/total).toFixed(2)}% of the current snapshot`, `${integer(d.bulk)} on flagged shared dates; included in the annual total`, d.partial ? 'Partial year: through 2026-10-30.' : 'Recorded dates, not reconstructed historical capacity.'];
    let anchor = event;
    if (event.type === 'focus') { const box = event.currentTarget.getBoundingClientRect(); anchor = {clientX: box.x+box.width/2, clientY: box.y+box.height/2}; }
    tip.show(anchor, d.year, lines);
  }
  bars.on('pointerenter pointermove focus', show).on('pointerleave blur', tip.hide);
  bars.append('title').text(d => `${d.year}: ${integer(d.stations)} stations (${(100*d.stations/total).toFixed(2)}% of current snapshot); ${integer(d.bulk)} flagged${d.partial ? '; partial year through 2026-10-30' : ''}`);
  return root.node();
}
