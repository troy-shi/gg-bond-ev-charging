import * as d3 from 'd3';
import {prepareCounties, selectCounties, summarize, incomeBorderline, initialBrush, incomeDomain, rateDomain} from './q6-data.js';

const colors = {Metro: '#25745c', Nonmetro: '#ba8534', outside: '#d6dfd2', excluded: '#8e9990'};
const integer = d3.format(','), decimal = d3.format('.1f');
const money = value => `$${integer(Math.round(value))}`;
const rate = value => value === null ? '—' : decimal(value);
const W = 640, H = 480, left = 61, right = 620, top = 22, bottom = 412;

export function createQ6(rows, geography) {
  const counties = prepareCounties(rows), eligible = counties.filter(d => d.eligible);
  const byId = new Map(counties.map(d => [d.id, d]));
  const geometryById = new Map(geography.counties.map(d => [d.id, d]));
  const root = d3.create('div').attr('class', 'q6-dashboard');
  root.html(`<div class="q6-controls">
    <label><span class="sr-only">County type</span><select aria-label="County type"><option value="All">County type: All</option><option value="Metro">Metro</option><option value="Nonmetro">Nonmetro</option></select></label>
    <div class="q6-key"><span><i class="metro">●</i> Metro</span><span><i class="nonmetro">▲</i> Nonmetro</span><span class="muted"><i>●</i> Outside selection</span></div>
    <span class="q6-cohort">${integer(eligible.length)} counties · shared axes</span>
    <button class="q6-reset" type="button">Clear selection / Reset</button></div>
    <div class="q6-plots"></div>
    <div class="q6-lower"><section class="panel q6-map-panel"><h2>Locate the selected counties</h2><p class="q6-caption">The same counties highlighted in the scatterplots above.</p><div class="q6-map-wrap"></div>
    <div class="q6-map-key"><span><i class="q6-swatch" style="background:#25745c"></i>Metro</span><span><i class="q6-swatch" style="background:#ba8534"></i>Nonmetro</span><span><i class="q6-swatch" style="background:#d6dfd2"></i>Outside selection</span><span><i class="q6-swatch" style="background:#8e9990"></i>Excluded (2)</span><span>AK / HI insets</span></div></section>
    <section class="panel q6-summary" aria-label="Selection summary"><div class="q6-selection-card"><div class="eyebrow">YOUR SELECTION <span>ϟ</span></div><div class="q6-selection-numbers"><div><strong class="q6-count"></strong> counties</div><div><span class="q6-metro"></span><span class="q6-nonmetro"></span></div></div></div>
    <h3>Selection range</h3><div class="q6-range-row"><span>Household income</span><strong class="q6-income-range"></strong></div><div class="q6-range-row"><span class="q6-rate-label"></span><strong class="q6-rate-range"></strong></div><p class="q6-borderline"></p>
    <div class="q6-medians"><div><strong class="q6-total-median"></strong><span>Median total ports / 100k</span></div><div><strong class="q6-dc-median"></strong><span>Median DC fast / 100k</span></div></div>
    <p class="q6-selection-help"></p><span class="q6-announcement sr-only" role="status" aria-live="polite"></span></section></div>
    <div class="q6-tooltip" role="tooltip" hidden></div>`);

  let countyType = 'All', selection = structuredClone(initialBrush), selectedIds = new Set();
  let suppressBrush = false, dragging = false;
  const plots = [], tooltip = root.select('.q6-tooltip');
  const x = d3.scaleLinear().domain(incomeDomain).range([left, right]);
  const y = d3.scaleSqrt().domain(rateDomain).range([bottom, top]);
  let mapHover;
  const hideTooltip = () => {
    tooltip.attr('hidden', true);
    for (const p of plots) p.hover.attr('display', 'none').attr('data-fips', null);
    mapHover?.attr('display', 'none').attr('data-fips', null);
  };

  function showTooltip(event, d) {
    if (dragging || !d) return hideTooltip();
    for (const p of plots) p.hover.attr('display', d.eligible ? null : 'none')
      .attr('data-fips', d.eligible ? d.id : null)
      .attr('transform', d.eligible ? `translate(${x(d.income)},${y(d[p.metric])})` : null);
    const shape = geometryById.get(d.id);
    mapHover?.attr('display', shape ? null : 'none').attr('data-fips', d.id)
      .attr('d', shape ? shape.rings.map(d3.line().curve(d3.curveLinearClosed)).join('') : null);
    tooltip.selectAll('*').remove();
    tooltip.append('strong').text(`${d.name}, ${d.state}`);
    const lines = [
      `${d.type} · RUCC ${d.rucc} · Population ${integer(d.population)}`,
      d.income === null ? 'Household income: unavailable' : `Household income: ${money(d.income)}${d.moe === null ? '' : ` ± ${money(d.moe)} (ACS MOE)`}`,
      d.ports === null ? 'Port counts: incomplete' : `All ports: ${integer(d.ports)} · ${rate(d.total)} per 100k`,
      d.dcPorts === null ? null : `DC fast: ${integer(d.dcPorts)} · ${rate(d.dc)} per 100k`,
      d.exclusion ? `Excluded: ${d.exclusion.toLowerCase()}.` : null
    ].filter(Boolean);
    for (const line of lines) tooltip.append('div').text(line);
    tooltip.attr('hidden', null);
    const box = root.node().getBoundingClientRect(), tip = tooltip.node().getBoundingClientRect();
    let tx = event.clientX - box.left + 14, ty = event.clientY - box.top + 14;
    if (tx + tip.width > box.width - 8) tx = event.clientX - box.left - tip.width - 14;
    if (ty + tip.height > box.height - 8) ty = event.clientY - box.top - tip.height - 14;
    tooltip.style('left', `${Math.max(8, tx)}px`).style('top', `${Math.max(8, ty)}px`);
  }

  // two scatterplots sharing the same x/y scales
  for (const [metric, title] of [['total', 'All charging ports'], ['dc', 'DC fast charging ports']]) {
    const panel = root.select('.q6-plots').append('section').attr('class', 'panel q6-plot-panel');
    panel.append('h2').text(title);
    panel.append('p').attr('class', 'q6-caption').text('Ports per 100,000 residents · square-root scale');
    const svg = panel.append('svg').attr('class', 'q6-scatter').attr('data-metric', metric)
      .attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'group').attr('aria-label', `${title} versus household income. Drag to select counties.`);
    svg.append('g').attr('class', 'q6-y-axis').attr('transform', `translate(${left},0)`)
      .call(d3.axisLeft(y).tickValues([0,100,400,900,1700]).tickSize(-(right-left)).tickFormat(integer));
    svg.select('.q6-y-axis .domain').remove();
    svg.append('g').attr('class', 'q6-x-axis').attr('transform', `translate(0,${bottom})`)
      .call(d3.axisBottom(x).tickValues([20000,60000,100000,140000,180000]).tickFormat(d => `$${d/1000}k`).tickSize(0).tickPadding(16));
    svg.select('.q6-x-axis .domain').remove();
    svg.append('text').attr('class', 'q6-axis-title').attr('x', (left+right)/2).attr('y', H-8)
      .attr('text-anchor', 'middle').text('Median household income (2024 USD)');
    // circle = metro, triangle = nonmetro
    const symbol = d3.symbol().size(30);
    const points = svg.append('g').attr('class', 'q6-points').attr('pointer-events', 'none')
      .selectAll('path').data(eligible, d => d.id).join('path').attr('class', 'q6-point')
      .attr('data-fips', d => d.id).attr('d', d => symbol.type(d.type === 'Metro' ? d3.symbolCircle : d3.symbolTriangle)())
      .attr('transform', d => `translate(${x(d.income)},${y(d[metric])})`);
    const brushGroup = svg.append('g').attr('class', 'q6-brush');
    const brush = d3.brush().extent([[left, top], [right, bottom+5]]).touchable(() => true)
      .on('start', event => {
        if (suppressBrush) return;
        dragging = true; hideTooltip();
        // only one brush at a time: clear the other plot
        if (event.sourceEvent) {
          suppressBrush = true;
          for (const p of plots) if (p.metric !== metric) p.brushGroup.call(p.brush.move, null);
          suppressBrush = false;
        }
      })
      .on('brush end', event => {
        if (suppressBrush) return;
        selection = event.selection ? {
          metric,
          income: [x.invert(event.selection[0][0]), x.invert(event.selection[1][0])],
          rate: [Math.max(0, y.invert(event.selection[1][1])), Math.max(0, y.invert(event.selection[0][1]))]
        } : null;
        update(event.type === 'end');
        if (event.type === 'end') dragging = false;
      });
    brushGroup.call(brush);
    // The brush covers the marks; query nearest counties through it to keep both hover and drag working.
    svg.on('pointermove', event => {
      if (dragging) return;
      const [px, py] = d3.pointer(event, svg.node());
      if (px < left || px > right || py < top || py > bottom+6) return hideTooltip();
      const plot = plots.find(p => p.metric === metric);
      const near = plot.selectedTree?.find(px, py, 9) ?? plot.visibleTree?.find(px, py, 7);
      showTooltip(event, near);
    }).on('pointerleave', hideTooltip);
    const hover = svg.append('circle').attr('class', 'q6-hover-point').attr('r', 6)
      .attr('display', 'none').attr('pointer-events', 'none');
    plots.push({metric, svg, points, brush, brushGroup, hover});
  }

  const coordinates = geography.counties.flatMap(d => d.rings.flat());
  const [minX, maxX] = d3.extent(coordinates, d => d[0]);
  const [minY, maxY] = d3.extent(coordinates, d => d[1]);
  const map = root.select('.q6-map-wrap').append('svg').attr('class', 'q6-map')
    .attr('viewBox', `${minX-4} ${minY-4} ${maxX-minX+8} ${maxY-minY+8}`)
    .attr('role', 'img').attr('aria-label', 'Map of the selected US counties; Alaska and Hawaii shown as insets.');
  const line = d3.line().curve(d3.curveLinearClosed);
  const paths = map.append('g').selectAll('path').data(geography.counties).join('path')
    .attr('class', 'q6-county').attr('data-fips', d => d.id).attr('d', d => d.rings.map(line).join(''))
    .on('pointerenter pointermove', (event, d) => showTooltip(event, byId.get(d.id))).on('pointerleave', hideTooltip);
  map.append('g').attr('class', 'q6-state-borders').attr('pointer-events', 'none').selectAll('path')
    .data(geography.states).join('path').attr('d', d => d.rings.map(line).join(''));

  mapHover = map.append('path').attr('class', 'q6-hover-county').attr('display', 'none').attr('pointer-events', 'none');

  // recolor plots and map, then refresh the summary card
  function update(announce = true) {
    const selected = selectCounties(counties, countyType, selection), stats = summarize(selected);
    selectedIds = new Set(selected.map(d => d.id));
    for (const p of plots) {
      p.points.attr('fill', d => selectedIds.has(d.id) ? colors[d.type] : colors.outside)
        .attr('fill-opacity', d => selectedIds.has(d.id) ? .76 : .28)
        .attr('stroke', d => selectedIds.has(d.id) && d.type === 'Metro' ? colors.Metro : 'none')
        .attr('stroke-width', .7).attr('data-selected', d => String(selectedIds.has(d.id)));
      p.points.filter(d => selectedIds.has(d.id)).raise();
      const tree = data => d3.quadtree().x(d => x(d.income)).y(d => y(d[p.metric])).addAll(data);
      p.selectedTree = tree(selected);
      p.visibleTree = tree(eligible.filter(d => countyType === 'All' || d.type === countyType));
    }
    paths.attr('fill', d => !byId.get(d.id)?.eligible ? colors.excluded : selectedIds.has(d.id) ? colors[byId.get(d.id).type] : colors.outside)
      .attr('data-selected', d => String(selectedIds.has(d.id)));
    root.select('.q6-count').text(integer(stats.count));
    root.select('.q6-metro').text(`${integer(stats.metro)} metro`);
    root.select('.q6-nonmetro').text(`${integer(stats.nonmetro)} nonmetro`);
    root.select('.q6-income-range').text(selection ? selection.income.map(money).join('–') : 'All incomes');
    root.select('.q6-rate-label').text(selection?.metric === 'dc' ? 'DC fast ports / 100k' : 'Total ports / 100k');
    root.select('.q6-rate-range').text(selection ? selection.rate.map(decimal).join('–') : 'All rates');
    const border = incomeBorderline(counties, countyType, selection);
    root.select('.q6-borderline').property('hidden', !selection).text(selection
      ? `Income margin of error: for ${integer(border.inside)} selected ${border.inside === 1 ? 'county' : 'counties'}, an edge of the income range lies within the ACS 90% MOE, and ${integer(border.outside)} more just outside it could fall inside. Treat the edges as approximate.`
      : '');
    root.select('.q6-total-median').text(rate(stats.total));
    root.select('.q6-dc-median').text(rate(stats.dc));
    root.select('.q6-selection-help').text(!stats.count ? 'No counties in this selection. Adjust the brush or reset.' : selection ? 'Drag in either plot to update all three views.' : `Showing all ${countyType === 'All' ? 'eligible' : countyType.toLowerCase()} counties. Drag in a plot to select a range.`);
    if (announce) root.select('.q6-announcement').text(`${stats.count} counties selected: ${stats.metro} metro and ${stats.nonmetro} nonmetro.`);
  }
  root.select('select').on('change', event => { countyType = event.target.value; hideTooltip(); update(); });
  root.select('.q6-reset').on('click', () => {
    suppressBrush = true;
    for (const p of plots) p.brushGroup.call(p.brush.move, null);
    suppressBrush = false;
    selection = null; countyType = 'All'; dragging = false;
    root.select('select').property('value', 'All'); hideTooltip(); update();
  });
  // Escape clears a brush without changing the type filter.
  root.on('keydown', event => {
    if (event.key !== 'Escape') return;
    suppressBrush = true;
    for (const p of plots) p.brushGroup.call(p.brush.move, null);
    suppressBrush = false; selection = null; dragging = false; hideTooltip(); update();
  });
  suppressBrush = true;
  plots[0].brushGroup.call(plots[0].brush.move, [[x(initialBrush.income[0]), y(initialBrush.rate[1])], [x(initialBrush.income[1]), y(initialBrush.rate[0])]]);
  suppressBrush = false;
  update();
  return root.node();
}
