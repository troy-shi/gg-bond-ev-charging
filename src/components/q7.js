import * as d3 from 'd3';
import {prepareQ7, screen, Q7_DEFAULT, Q7_RANGE} from './q7-data.js';

export const Q7_CAPTION = 'These counties meet the selected screening criteria and may merit closer review. This does not prove a charging shortage. Travel demand, EV ownership, neighboring chargers, operating conditions, and uncertainty in the estimates are not fully represented.';
export const Q7_SOURCE = 'AFDC station snapshot 2026-10-30 · ACS 2020–2024 5-yr · USDA RUCC 2023';

const integer = d3.format(','), decimal = d3.format('.1f');
const money = v => `$${integer(Math.trunc(v))}`;
const num = v => v === null || v === undefined || Number.isNaN(v) ? '—' : integer(v);
const rate = v => v === null || v === undefined ? '—' : decimal(v);
const moneyMoe = d => d.income === null ? '—' : d.incomeMoe === null ? money(d.income) : `${money(d.income)} ± ${integer(d.incomeMoe)}`;
const colors = {dark: '#193c34', light: '#dfe7dd', white: '#ffffff', outline: '#193c34'};
const STATUSES = [
  {key: 'selected-none', label: 'Selected, no stations recorded', short: 'Selected · 0 stations'},
  {key: 'selected-some', label: 'Selected, some stations (dot)', short: 'Selected · some stations'},
  {key: 'not-selected', label: 'Not selected', short: 'Not selected'},
  {key: 'not-evaluated', label: 'Not evaluated (dashed outline)', short: 'Not evaluated'}
];
const statusText = Object.fromEntries(STATUSES.map(s => [s.key, s.short]));
const fillOf = s => s === 'not-selected' ? colors.light : s === 'not-evaluated' ? colors.white : colors.dark;

const SLIDERS = [
  {name: 'total', title: 'Total ports per 100k', fmt: rate},
  {name: 'dc', title: 'DC fast ports per 100k', fmt: rate},
  {name: 'income', title: 'Median household income', fmt: money}
];
const COLUMNS = [
  {key: 'name', title: 'County', text: true, get: d => d.name},
  {key: 'state', title: 'State', text: true, get: d => d.state},
  {key: 'stations', title: 'Stations', get: d => d.stations, show: num},
  {key: 'ports', title: 'Ports', get: d => d.ports, show: num},
  {key: 'dcPorts', title: 'DC fast ports', get: d => d.dcPorts, show: num},
  {key: 'population', title: 'Population', get: d => d.population, show: num},
  {key: 'total', title: 'Ports / 100k', get: d => d.total, show: rate},
  {key: 'dc', title: 'DC fast / 100k', get: d => d.dc, show: rate},
  {key: 'income', title: 'Income ± MOE', get: d => d.income, label: d => moneyMoe(d) + (d.near ? ' · near cutoff' : '')},
  {key: 'type', title: 'Metro / nonmetro', text: true, get: d => d.type},
  {key: 'status', title: 'Status', text: true, get: d => statusText[d.status]}
];

export function createQ7(rows, geography) {
  const counties = prepareQ7(rows);
  const eligibleCount = counties.filter(d => d.eligible).length;
  const byId = new Map(counties.map(d => [d.id, d]));
  const shapeById = new Map(geography.counties.map(d => [d.id, d]));
  const root = d3.create('div').attr('class', 'q7-dashboard');

  root.html(`<div class="q7-top">
    <section class="panel q7-criteria" aria-label="Screening criteria"><h2><span class="q7-step">01</span> Screening criteria</h2>
      <div class="q7-sliders"></div>
      <p class="q7-rule-label">Rule</p><code class="q7-rule">selected = total_rate ≤ cutoff AND dc_fast_rate ≤ cutoff AND income ≤ cutoff</code>
      <p class="q7-rule-note">Percentiles use the fixed set of ${integer(eligibleCount)} eligible counties (equal weight). Ties at a cutoff are included.</p>
      <button class="q7-reset" type="button">Reset</button></section>
    <section class="panel q7-summary" aria-label="Selection summary"><h2><span class="q7-step">02</span> Review the selected counties</h2>
      <div class="q7-card"><div class="q7-big"><strong class="q7-count"></strong> <span>counties selected</span></div>
      <div class="q7-delta"></div></div>
      <div class="q7-bar" role="img"></div><div class="q7-split"></div><p class="q7-uncertain"></p>
      <span class="q7-announcement sr-only" role="status" aria-live="polite"></span></section>
    <section class="panel q7-map-panel" aria-label="County map"><h2>County map</h2>
      <div class="q7-map-wrap"></div><ul class="q7-legend"></ul><p class="q7-ne-note"></p></section></div>
    <section class="panel q7-records"><h2><span class="q7-step">03</span> Inspect county records</h2>
      <label class="q7-chip"><input type="checkbox" class="q7-show-ne"> Show not evaluated</label>
      <div class="q7-scroll"><table class="q7-table"><thead><tr></tr></thead><tbody></tbody></table></div></section>
    <p class="q7-caption"></p><p class="q7-source"></p>
    <div class="q7-tooltip" role="tooltip" hidden></div>`);

  root.select('.q7-caption').text(Q7_CAPTION);
  root.select('.q7-source').text(Q7_SOURCE);

  // Sliders: integer percent, step 5.
  for (const s of SLIDERS) {
    const [lo, hi] = Q7_RANGE[s.name];
    const row = root.select('.q7-sliders').append('div').attr('class', 'q7-slider');
    row.append('label').attr('for', `q7-${s.name}`).text(s.title);
    row.append('output').attr('class', `q7-label q7-label-${s.name}`).attr('for', `q7-${s.name}`);
    row.append('input').attr('type', 'range').attr('id', `q7-${s.name}`).attr('name', s.name)
      .attr('min', Math.round(lo * 100)).attr('max', Math.round(hi * 100)).attr('step', 5)
      .attr('value', Math.round(Q7_DEFAULT[s.name] * 100));
  }
  const readPct = () => Object.fromEntries(SLIDERS.map(s =>
    [s.name, Number(root.select(`input[name="${s.name}"]`).property('value')) / 100]));

  // Map
  const coords = geography.counties.flatMap(d => d.rings.flat());
  const [minX, maxX] = d3.extent(coords, d => d[0]), [minY, maxY] = d3.extent(coords, d => d[1]);
  const map = root.select('.q7-map-wrap').append('svg').attr('class', 'q7-map')
    .attr('viewBox', `${minX - 4} ${minY - 4} ${maxX - minX + 8} ${maxY - minY + 8}`)
    .attr('role', 'img').attr('aria-label', 'Map of US counties coloured by screening status; Alaska and Hawaii shown as insets.');
  const line = d3.line().curve(d3.curveLinearClosed);
  const tooltip = root.select('.q7-tooltip');
  let active = null, state, sortKey = 'total', sortDir = 1, showNE = false;
  const statusOf = new Map(), nearOf = new Map();

  const paths = map.append('g').selectAll('path').data(geography.counties).join('path')
    .attr('class', 'q7-county').attr('data-fips', d => d.id).attr('d', d => d.rings.map(line).join(''))
    .on('pointerenter pointermove', (event, d) => showTip(event, d.id))
    .on('pointerleave', hideTip)
    .on('click', (event, d) => activate(d.id, true));
  map.append('g').attr('class', 'q7-state-borders').attr('pointer-events', 'none').selectAll('path')
    .data(geography.states).join('path').attr('d', d => d.rings.map(line).join(''));
  const dots = map.append('g').attr('class', 'q7-dots').attr('pointer-events', 'none').selectAll('circle')
    .data(geography.counties.filter(d => byId.get(d.id)?.eligible && byId.get(d.id).stations > 0 && d.centroid))
    .join('circle').attr('class', 'q7-dot').attr('r', 1.6).attr('cx', d => d.centroid[0]).attr('cy', d => d.centroid[1]);
  const activePath = map.append('path').attr('class', 'q7-active-county').attr('display', 'none').attr('pointer-events', 'none');

  // Legend
  const legend = root.select('.q7-legend').selectAll('li').data(STATUSES).join('li').attr('data-status', d => d.key);
  legend.append('i').attr('class', d => `q7-swatch q7-swatch-${d.key}`);
  legend.append('span').attr('class', 'q7-legend-label').text(d => d.label);
  legend.append('strong').attr('class', 'q7-legend-count');
  const neList = counties.filter(d => !d.eligible);
  root.select('.q7-ne-note').text(neList.length
    ? `Not evaluated: ${neList.map(d => `${d.name}, ${d.state} (${d.exclusion.toLowerCase()})`).join('; ')}.` : '');

  // Table header
  const headRow = root.select('.q7-table thead tr');
  headRow.selectAll('th').data(COLUMNS).join('th').attr('data-key', d => d.key).attr('scope', 'col')
    .attr('class', d => d.text ? 'is-text' : null)
    .each(function (d) { d3.select(this).append('button').attr('type', 'button').text(d.title); })
    .select('button').on('click', (event, d) => {
      if (sortKey === d.key) sortDir = -sortDir; else { sortKey = d.key; sortDir = 1; }
      renderTable();
    });

  function showTip(event, id) {
    const d = byId.get(id), st = statusOf.get(id);
    if (!d) return hideTip();
    tooltip.selectAll('*').remove();
    tooltip.append('strong').text(`${d.name}, ${d.state}`);
    const lines = [
      `${d.type} · Population ${num(d.population)}`,
      `All ports: ${num(d.ports)} · ${rate(d.total)} per 100k`,
      `DC fast: ${num(d.dcPorts)} · ${rate(d.dc)} per 100k`,
      `Median household income: ${d.income === null ? 'unavailable' : moneyMoe(d)} (90% MOE)`,
      `Status: ${statusText[st]}`
    ];
    if (nearOf.get(id)) lines.push('The income cutoff is within this county\'s margin of error.');
    for (const l of lines) tooltip.append('div').text(l);
    tooltip.attr('hidden', null);
    const box = root.node().getBoundingClientRect(), tip = tooltip.node().getBoundingClientRect();
    let tx = event.clientX - box.left + 14, ty = event.clientY - box.top + 14;
    if (tx + tip.width > box.width - 8) tx = event.clientX - box.left - tip.width - 14;
    if (ty + tip.height > box.height - 8) ty = event.clientY - box.top - tip.height - 14;
    tooltip.style('left', `${Math.max(8, tx)}px`).style('top', `${Math.max(8, ty)}px`);
  }
  function hideTip() { tooltip.attr('hidden', true); }

  function compare(a, b) {
    const ne = (a.status === 'not-evaluated') - (b.status === 'not-evaluated');
    if (ne) return ne;
    const col = COLUMNS.find(c => c.key === sortKey), va = col.get(a), vb = col.get(b);
    const ma = va === null || Number.isNaN(va), mb = vb === null || Number.isNaN(vb);
    if (ma || mb) return ma - mb;
    const r = col.text ? String(va).localeCompare(String(vb)) : va - vb;
    return r * sortDir || a.id.localeCompare(b.id);
  }

  function renderTable() {
    const list = state.rows.filter(d => d.status.startsWith('selected') || (showNE && d.status === 'not-evaluated')).sort(compare);
    headRow.selectAll('th').attr('aria-sort', d => d.key === sortKey ? (sortDir > 0 ? 'ascending' : 'descending') : null);
    root.select('.q7-table tbody').selectAll('tr').data(list, d => d.id).join(
      enter => {
        const tr = enter.append('tr').attr('data-fips', d => d.id).attr('tabindex', 0)
          .on('click', (event, d) => activate(d.id, false))
          .on('keydown', (event, d) => { if (event.key === 'Enter') activate(d.id, false); });
        return tr;
      }).order().classed('is-active', d => d.id === active)
      .selectAll('td').data(d => COLUMNS.map(c => ({c, d}))).join('td')
      .attr('class', x => x.c.text ? 'is-text' : null)
      .text(x => x.c.label ? x.c.label(x.d) : x.c.show ? x.c.show(x.c.get(x.d)) : x.c.get(x.d));
  }

  function renderActive() {
    root.selectAll('.q7-table tbody tr').classed('is-active', d => d.id === active);
    const shape = active && shapeById.get(active);
    activePath.attr('display', shape ? null : 'none').attr('data-fips', active)
      .attr('d', shape ? shape.rings.map(line).join('') : null);
  }

  function activate(id, fromMap) {
    const d = state.rows.find(r => r.id === id);
    if (!d) return;
    const inTable = d.status.startsWith('selected') || (showNE && d.status === 'not-evaluated');
    if (!inTable && fromMap) { active = null; renderActive(); return; }
    active = id;
    renderActive();
    const tr = root.select(`.q7-table tbody tr[data-fips="${id}"]`).node();
    if (fromMap && tr?.scrollIntoView) tr.scrollIntoView({block: 'nearest'});
  }

  function update(announce = true) {
    const pct = readPct();
    state = screen(counties, pct);
    const {cut, summary: s} = state;
    for (const r of state.rows) { statusOf.set(r.id, r.status); nearOf.set(r.id, r.near); }
    paths.attr('data-status', d => statusOf.get(d.id)).attr('fill', d => fillOf(statusOf.get(d.id)))
      .attr('stroke-dasharray', d => statusOf.get(d.id) === 'not-evaluated' ? '2 1.5' : null);
    dots.attr('display', d => statusOf.get(d.id) === 'selected-some' ? null : 'none');
    for (const sl of SLIDERS) {
      root.select(`.q7-label-${sl.name}`).text(`≤ ${Math.round(pct[sl.name] * 100)}th pct = ${sl.fmt(cut[sl.name])}`);
      root.select(`input[name="${sl.name}"]`).attr('aria-valuetext', `${Math.round(pct[sl.name] * 100)}th percentile`);
    }
    const counts = d3.rollup(state.rows, v => v.length, d => d.status);
    legend.select('.q7-legend-count').text(d => integer(counts.get(d.key) ?? 0));
    root.select('.q7-count').text(integer(s.selected));
    root.select('.q7-delta').text(`${integer(s.none)} with no stations · +${integer(s.added)} / −${integer(s.removed)} vs default`);
    root.select('.q7-split').text(`${integer(s.nonmetro)} nonmetro / ${integer(s.metro)} metro`);
    root.select('.q7-uncertain').text(`Borderline: ${integer(s.nearIn)} selected counties have the income cutoff within their margin of error, and ${integer(s.nearOut)} counties that meet both rate cutoffs are just above it within theirs.`);
    const bar = root.select('.q7-bar').attr('aria-label', `${integer(s.none)} selected counties with no stations, ${integer(s.some)} with some stations`);
    bar.selectAll('span').data([['none', s.none, `${integer(s.none)} no stations`], ['some', s.some, `${integer(s.some)} some stations`]])
      .join('span').attr('class', d => `q7-seg q7-seg-${d[0]}`)
      .attr('title', d => d[2])
      .style('flex-grow', d => d[1]).text(d => d[1] > 0 ? d[0] === 'some' ? integer(d[1]) : d[2] : null);
    if (active && !statusOf.get(active)?.startsWith('selected') && !(showNE && statusOf.get(active) === 'not-evaluated')) active = null;
    renderTable();
    renderActive();
    if (announce) root.select('.q7-announcement').text(`${integer(s.selected)} counties selected.`);
  }

  root.selectAll('.q7-slider input').on('input', () => update());
  root.select('.q7-show-ne').on('change', event => { showNE = event.target.checked; update(false); });
  root.select('.q7-reset').on('click', () => {
    for (const sl of SLIDERS) root.select(`input[name="${sl.name}"]`).property('value', Math.round(Q7_DEFAULT[sl.name] * 100));
    active = null; sortKey = 'total'; sortDir = 1;
    update();
  });
  update(false);
  return root.node();
}
