import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as d3 from 'd3';
import {JSDOM} from 'jsdom';
import {createQ7, Q7_CAPTION} from '../src/components/q7.js';
import {prepareQ7, cutoffs, screen, Q7_DEFAULT} from '../src/components/q7-data.js';

const csv = d3.csvParse(fs.readFileSync('data/processed/county_summary.csv', 'utf8'));
const sens = d3.csvParse(fs.readFileSync('data/processed/q7_sensitivity.csv', 'utf8'));
const geography = JSON.parse(fs.readFileSync('src/data/q6_map_paths.json', 'utf8'));
const counties = prepareQ7(csv);
const round1 = x => Math.round(x * 10) / 10;

test('every q7_sensitivity.csv row is reproduced', () => {
  assert.ok(sens.length > 0);
  for (const r of sens) {
    const pct = {total: +r.total_pctile, dc: +r.dcfc_pctile, income: +r.income_pctile};
    const {cut, summary} = screen(counties, pct);
    const label = JSON.stringify(pct);
    assert.equal(summary.selected, +r.selected, label);
    assert.equal(summary.none, +r.selected_with_no_stations, label);
    assert.equal(summary.nonmetro, +r.selected_nonmetro, label);
    assert.equal(summary.added, +r.added_vs_default, label);
    assert.equal(summary.removed, +r.removed_vs_default, label);
    assert.equal(round1(cut.total), +r.total_cutoff_per_100k, label);
    assert.equal(round1(cut.dc), +r.dcfc_cutoff_per_100k, label);
    assert.equal(Math.trunc(cut.income), +r.income_cutoff_usd, label);
  }
});

test('default matches the processed table', () => {
  const {rows, summary} = screen(counties, Q7_DEFAULT);
  const got = new Set(rows.filter(d => d.status.startsWith('selected')).map(d => d.id));
  const want = new Set(csv.filter(r => r.q7_selected_default === 'selected').map(r => r.county_fips));
  assert.deepEqual(got, want);
  const wantNone = csv.filter(r => r.q7_selected_default === 'selected' && +r.stations === 0).length;
  assert.equal(summary.none, wantNone);
  assert.equal(summary.some, want.size - wantNone);
  assert.equal(summary.added, 0);
  assert.equal(summary.removed, 0);
  assert.deepEqual(cutoffs(counties, Q7_DEFAULT), screen(counties, Q7_DEFAULT).cut);
});

test('not evaluated stays out', () => {
  const wantEligible = new Set(csv.filter(r => r.q7_eligible === 'True').map(r => r.county_fips));
  assert.deepEqual(new Set(counties.filter(d => d.eligible).map(d => d.id)), wantEligible);
  assert.equal(wantEligible.size, 3142);
  for (const r of sens) {
    const {rows} = screen(counties, {total: +r.total_pctile, dc: +r.dcfc_pctile, income: +r.income_pctile});
    for (const id of ['06095', '35011']) assert.equal(rows.find(d => d.id === id).status, 'not-evaluated');
    assert.equal(rows.filter(d => d.status === 'not-evaluated').length, counties.length - wantEligible.size);
  }
});

test('FIPS keep leading zeros', () => {
  const ids = new Set(geography.counties.map(d => d.id));
  for (const d of counties) {
    assert.equal(d.id.length, 5);
    assert.ok(ids.has(d.id), d.id);
  }
});

test('loader output has real columns and reproduces the same screening', () => {
  const out = execFileSync('node', ['src/data/q7_counties.csv.js'], {encoding: 'utf8', maxBuffer: 1 << 26});
  const loaderRows = d3.csvParse(out);
  const header = new Set(csv.columns);
  for (const c of loaderRows.columns) assert.ok(header.has(c), `missing column ${c}`);
  assert.equal(loaderRows.length, csv.length);
  const fromLoader = prepareQ7(loaderRows);
  const ids = cs => new Set(cs.filter(d => d.eligible).map(d => d.id));
  assert.deepEqual(ids(fromLoader), ids(counties));
  assert.deepEqual(screen(fromLoader, Q7_DEFAULT).summary, screen(counties, Q7_DEFAULT).summary);
});

// ---- D3 view ----
const fmt = d3.format(',');
const mount = () => {
  const dom = new JSDOM('<html><body></body></html>', {pretendToBeVisual: true});
  globalThis.document = dom.window.document;
  const ui = createQ7(csv, geography);
  document.body.append(ui);
  const q = s => ui.querySelector(s), qa = s => [...ui.querySelectorAll(s)];
  const set = (name, value) => {
    const el = q(`input[name="${name}"]`);
    el.value = String(value);
    el.dispatchEvent(new dom.window.Event('input', {bubbles: true}));
  };
  const click = el => el.dispatchEvent(new dom.window.MouseEvent('click', {bubbles: true}));
  return {dom, ui, q, qa, set, click};
};
const sensRow = (t, d, i) => sens.find(r => +r.total_pctile === t && +r.dcfc_pctile === d && +r.income_pctile === i);
const defaultRow = sensRow(0.3, 0.4, 0.5), income75 = sensRow(0.3, 0.4, 0.75);
const statusCounts = qa => Object.fromEntries(['selected-none', 'selected-some', 'not-selected', 'not-evaluated']
  .map(s => [s, qa(`.q7-county[data-status="${s}"]`).length]));
const byId = new Map(counties.map(d => [d.id, d]));

test('default render: counter, 3,144 paths, legend counts, table order, labels, verbatim text', () => {
  const {q, qa, ui} = mount();
  assert.ok(q('.q7-count').textContent.includes(fmt(+defaultRow.selected)));
  assert.equal(qa('path.q7-county').length, 3144);
  const legend = qa('.q7-legend [data-status] .q7-legend-count').map(n => +n.textContent.replace(/,/g, ''));
  assert.equal(legend.length, 4);
  assert.equal(legend.reduce((a, b) => a + b, 0), 3144);
  const rows = qa('.q7-table tbody tr');
  assert.equal(rows.length, +defaultRow.selected);
  const totals = rows.map(r => byId.get(r.dataset.fips).total);
  assert.deepEqual(totals, [...totals].sort((a, b) => a - b));
  assert.equal(totals[0], 0);
  assert.equal(q('.q7-label-total').textContent, `≤ 30th pct = ${(+defaultRow.total_cutoff_per_100k).toFixed(1)}`);
  assert.equal(q('.q7-label-dc').textContent, `≤ 40th pct = ${(+defaultRow.dcfc_cutoff_per_100k).toFixed(1)}`);
  assert.equal(q('.q7-label-income').textContent, `≤ 50th pct = $${fmt(+defaultRow.income_cutoff_usd)}`);
  assert.equal(q('.q7-rule').textContent, 'selected = total_rate ≤ cutoff AND dc_fast_rate ≤ cutoff AND income ≤ cutoff');
  assert.ok(q('.q7-rule-note').textContent.includes(fmt(counties.filter(d => d.eligible).length)));
  assert.equal(q('.q7-caption').textContent, Q7_CAPTION);
  assert.equal(q('.q7-source').textContent, 'AFDC station snapshot 2026-10-30 · ACS 2020–2024 5-yr · USDA RUCC 2023');
  assert.ok(Q7_CAPTION.startsWith('These counties meet the selected screening criteria and may merit closer review.'));
  assert.ok(!/gap|shortage/i.test(ui.textContent.replace(Q7_CAPTION, '')));
  assert.ok(qa('.q7-county[data-status="not-evaluated"]').every(n => n.getAttribute('stroke-dasharray')));
  assert.equal(qa('.q7-dot').filter(n => n.getAttribute('display') !== 'none').length, +defaultRow.selected - +defaultRow.selected_with_no_stations);
});

test('sliders have 5-point steps and the Q7_RANGE bounds', () => {
  const {q} = mount();
  for (const [name, [lo, hi]] of [['total', [25, 60]], ['dc', [25, 60]], ['income', [25, 75]]]) {
    const el = q(`input[name="${name}"]`);
    assert.equal(el.type, 'range');
    assert.deepEqual([+el.min, +el.max, +el.step], [lo, hi, 5]);
  }
});

test('slider updates all views; reset restores defaults', () => {
  const {q, qa, set, click} = mount();
  const before = qa('.q7-county').map(n => n.getAttribute('fill')).join();
  set('income', 75);
  assert.ok(q('.q7-count').textContent.includes(fmt(+income75.selected)));
  assert.ok(q('.q7-delta').textContent.includes(`+${income75.added_vs_default}`));
  assert.ok(q('.q7-delta').textContent.includes(`${fmt(+income75.selected_with_no_stations)} with no stations`));
  assert.ok(q('.q7-split').textContent.includes(`${fmt(+income75.selected_nonmetro)} nonmetro`));
  assert.equal(qa('.q7-table tbody tr').length, +income75.selected);
  assert.notEqual(qa('.q7-county').map(n => n.getAttribute('fill')).join(), before);
  const c = statusCounts(qa);
  assert.equal(c['selected-none'] + c['selected-some'], +income75.selected);
  assert.equal(q('.q7-label-income').textContent, `≤ 75th pct = $${fmt(+income75.income_cutoff_usd)}`);
  click(q('.q7-reset'));
  assert.ok(q('.q7-count').textContent.includes(fmt(+defaultRow.selected)));
  assert.equal(q('input[name="income"]').value, '50');
  assert.equal(qa('.q7-table tbody tr').length, +defaultRow.selected);
  assert.ok(q('.q7-delta').textContent.includes('+0'));
  assert.equal(qa('.q7-county').map(n => n.getAttribute('fill')).join(), before);
});

test('total slider at 25th shows the zero-only case from the CSV', () => {
  const {q, set} = mount();
  const r = sensRow(0.25, 0.4, 0.5);
  set('total', 25);
  assert.ok(q('.q7-count').textContent.includes(fmt(+r.selected)));
  assert.ok(q('.q7-delta').textContent.includes(`−${r.removed_vs_default}`));
});

test('clicking a county and a row stay linked; not-evaluated click is safe', () => {
  const {q, qa, click} = mount();
  const sel = screen(counties, Q7_DEFAULT).rows.find(d => d.status === 'selected-some');
  click(q(`.q7-county[data-fips="${sel.id}"]`));
  assert.equal(q(`.q7-table tbody tr[data-fips="${sel.id}"]`).classList.contains('is-active'), true);
  assert.equal(qa('.q7-table tr.is-active').length, 1);
  const other = qa('.q7-table tbody tr')[3];
  click(other);
  assert.equal(qa('.q7-table tr.is-active').length, 1);
  assert.equal(q('.q7-active-county').getAttribute('data-fips'), other.dataset.fips);
  assert.ok(q('.q7-active-county').getAttribute('d').length > 0);
  assert.doesNotThrow(() => click(q('.q7-county[data-fips="06095"]')));
});

test('not-evaluated toggle: hidden by default, shown last with dashes', () => {
  const {q, qa, dom, click} = mount();
  assert.equal(q('.q7-table tbody tr[data-fips="06095"]'), null);
  assert.equal(q('.q7-table tbody tr[data-fips="35011"]'), null);
  const box = q('.q7-show-ne');
  box.checked = true;
  box.dispatchEvent(new dom.window.Event('change', {bubbles: true}));
  const rows = qa('.q7-table tbody tr');
  assert.equal(rows.length, +defaultRow.selected + 2);
  assert.deepEqual(rows.slice(-2).map(r => r.dataset.fips).sort(), ['06095', '35011']);
  assert.ok(rows.at(-1).textContent.includes('—'));
  assert.ok(q('.q7-table tbody tr[data-fips="06095"]').textContent.includes('Not evaluated'));
  click(q('.q7-table th[data-key="total"] button'));
  assert.equal(q('.q7-table th[data-key="total"]').getAttribute('aria-sort'), 'descending');
  assert.deepEqual(qa('.q7-table tbody tr').slice(-2).map(r => r.dataset.fips).sort(), ['06095', '35011']);
  click(q('.q7-county[data-fips="06095"]'));
  assert.ok(q('.q7-table tbody tr[data-fips="06095"]').classList.contains('is-active'));
});

test('table headers sort asc/desc', () => {
  const {q, qa, click} = mount();
  const th = q('.q7-table th[data-key="income"] button');
  const inc = () => qa('.q7-table tbody tr').map(r => byId.get(r.dataset.fips).income);
  click(th);
  assert.deepEqual(inc(), [...inc()].sort((a, b) => a - b));
  click(th);
  assert.deepEqual(inc(), [...inc()].sort((a, b) => b - a));
});

test('hover tooltip shows county, rates, income and status', () => {
  const {q, dom} = mount();
  const d = screen(counties, Q7_DEFAULT).rows.find(r => r.status === 'selected-none');
  q(`.q7-county[data-fips="${d.id}"]`).dispatchEvent(new dom.window.MouseEvent('pointermove', {bubbles: true, clientX: 10, clientY: 10}));
  const tip = q('.q7-tooltip');
  assert.equal(tip.hidden, false);
  assert.ok(tip.textContent.includes(d.name));
  assert.ok(tip.textContent.includes('Selected'));
});

// Borderline counties computed straight from the processed CSV, independent of q7-data.js.
const nearFromCsv = pct => {
  const el = csv.filter(r => r.q7_eligible === 'True');
  const cutOf = (p, k) => d3.quantile(el, p, r => +r[k]);
  const cut = {total: cutOf(pct.total, 'ports_per_100k'), dc: cutOf(pct.dc, 'dcfc_per_100k'), income: cutOf(pct.income, 'median_hh_income')};
  const near = el.filter(r => +r.ports_per_100k <= cut.total && +r.dcfc_per_100k <= cut.dc && r.median_hh_income_moe !== ''
    && Math.abs(+r.median_hh_income - cut.income) <= +r.median_hh_income_moe);
  const inside = near.filter(r => +r.median_hh_income <= cut.income);
  return {nearIn: inside.length, nearOut: near.length - inside.length, ids: new Set(inside.map(r => r.county_fips))};
};

test('income MOE is kept and borderline counties match the CSV', () => {
  const moe = new Map(csv.map(r => [r.county_fips, r.median_hh_income_moe === '' ? null : +r.median_hh_income_moe]));
  for (const d of counties) assert.equal(d.incomeMoe, moe.get(d.id), d.id);
  for (const pct of [Q7_DEFAULT, {total: 0.6, dc: 0.6, income: 0.75}, {total: 0.25, dc: 0.25, income: 0.25}]) {
    const want = nearFromCsv(pct), {rows, summary} = screen(counties, pct);
    assert.equal(summary.nearIn, want.nearIn, JSON.stringify(pct));
    assert.equal(summary.nearOut, want.nearOut, JSON.stringify(pct));
    assert.deepEqual(new Set(rows.filter(d => d.near && d.status.startsWith('selected')).map(d => d.id)), want.ids);
  }
});

test('table, tooltip and summary show income MOE and borderline counties', () => {
  const {q, qa, set, dom} = mount();
  const want = nearFromCsv(Q7_DEFAULT);
  assert.ok(want.nearIn > 0);
  const note = q('.q7-uncertain').textContent;
  assert.ok(note.includes(`${fmt(want.nearIn)} selected counties`));
  assert.ok(note.includes(`${fmt(want.nearOut)} counties`));
  const col = qa('.q7-table thead th').findIndex(th => th.dataset.key === 'income');
  const flagged = () => new Set(qa('.q7-table tbody tr')
    .filter(tr => tr.children[col].textContent.includes('near cutoff')).map(tr => tr.dataset.fips));
  assert.deepEqual(flagged(), want.ids);
  const id = [...want.ids][0], d = byId.get(id);
  assert.ok(q(`.q7-table tbody tr[data-fips="${id}"]`).children[col].textContent.startsWith(`$${fmt(d.income)} ± ${fmt(d.incomeMoe)}`));
  q(`.q7-county[data-fips="${id}"]`).dispatchEvent(new dom.window.MouseEvent('pointermove', {bubbles: true, clientX: 10, clientY: 10}));
  assert.ok(q('.q7-tooltip').textContent.includes(`± ${fmt(d.incomeMoe)}`));
  assert.ok(q('.q7-tooltip').textContent.includes('margin of error'));
  set('income', 75);
  assert.deepEqual(flagged(), nearFromCsv({...Q7_DEFAULT, income: 0.75}).ids);
});
