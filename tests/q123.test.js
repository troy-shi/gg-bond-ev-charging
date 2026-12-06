import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {csvParse, sum} from 'd3';
import {JSDOM} from 'jsdom';
import {prepareCounties, orderedCounties, countyColors, annualGroups, populationRateRange} from '../src/components/q123-data.js';
import {createQ1} from '../src/components/q1.js';
import {createQ2} from '../src/components/q2.js';
import {createQ3} from '../src/components/q3.js';
const read = name => csvParse(fs.readFileSync(`src/data/${name}`, 'utf8'));
const rows = read('q12_counties.csv'), states = read('state_summary.csv'), years = read('q3_opening_years.csv');
const counties = prepareCounties(rows), geo = JSON.parse(fs.readFileSync('src/data/q6_map_paths.json'));
const get = id => counties.find(d => d.id === id);
function withDOM(run) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>');
  globalThis.document = dom.window.document;
  try { run(dom.window); } finally { delete globalThis.document; dom.window.close(); }
}

test('Frozen county geometry and copied tables match; zero, incomplete and missing income remain distinct', () => {
  assert.equal(rows.length, 3144);
  assert.deepEqual(new Set(rows.map(d => d.county_fips)), new Set(geo.counties.map(d => d.id)));
  assert.equal(counties.filter(d => d.eligible).length, 3143);
  assert.equal(counties.filter(d => d.stations === 0).length, 795);
  assert.equal(get('06095').ports, null); assert.equal(get('06095').eligible, false);
  assert.equal(get('01009').ports, 0); assert.equal(get('01009').eligible, true);
  assert.equal(get('35011').eligible, true, 'Income is not required for Q2');
  assert.equal(fs.readFileSync('data/processed/county_summary.csv','utf8'), fs.readFileSync('src/data/q12_counties.csv','utf8'));
});

test('National ranks reproduce M2 examples; ties and rate-bin upper bounds are preserved', () => {
  assert.equal(orderedCounties(counties,'count')[0].id, '06037');
  assert.equal(orderedCounties(counties,'rate')[0].id, '08047');
  assert.equal(get('06037').rankRate, 150);
  assert.equal(get('08047').rankCount, 408); assert.equal(get('08047').rankChange, 407);
  assert.equal(get('31171').rankCount, 2059); assert.equal(get('31171').rankRate, 49);
  const zero = counties.filter(d => d.eligible && d.ports === 0);
  assert.equal(new Set(zero.map(d => d.rankRate)).size, 1);
  const colors = countyColors(counties,'rate');
  assert.equal(colors.color({...get('08047'),rate:10}), '#edf3df');
  assert.equal(colors.color({...get('08047'),rate:10.01}), '#d1e4ba');
  assert.notEqual(colors.color(get('06095')), colors.color(get('01009')));
  const counts = countyColors(counties,'count');
  assert.deepEqual(counts.cuts,[4,8,17.5,34,103]);
  assert.equal(counts.color({...get('08047'),ports:4}),'#d1e4ba');
});

test('Q1 draws all counties and 51 states, with a distinct incomplete symbol and no zero circles', () => withDOM(() => {
  const ui = createQ1(rows, states, geo); document.body.append(ui);
  assert.equal(ui.querySelectorAll('.q123-county').length,3144);
  assert.equal(ui.querySelectorAll('.state-row').length,51);
  assert.equal(ui.querySelector('.q1-port-circle[data-fips="01009"]'),null);
  assert.equal(ui.querySelector('.q1-port-circle[data-fips="06095"]').getAttribute('stroke-dasharray'),'2 1');
  assert.match(ui.querySelector('[data-state="CA"] title').textContent,/incomplete subtotal/);
  for(const p of ui.querySelectorAll('.q123-county')) assert.ok(p.getAttribute('d')&&!p.getAttribute('d').includes('NaN'));
}));

test('Q2 metric, map, dots, menu, keyboard, zero county and incomplete county share one selection', () => withDOM(w => {
  const ui = createQ2(rows,geo); document.body.append(ui);
  assert.equal(ui.querySelectorAll('.q2-dot-row').length,3143);
  assert.match(ui.querySelector('.q2-county-name').textContent,/Gilpin/);
  const before = ui.querySelector('.q2-dot-row[data-fips="08047"] .q2-dot').getAttribute('cx');
  ui.querySelector('button[data-metric="count"]').click();
  assert.equal(ui.dataset.metric,'count');
  assert.match(ui.querySelector('.q2-legend').textContent,/8–<17.5/);
  assert.match(ui.querySelector('.q2-county-name').textContent,/Gilpin/);
  assert.notEqual(ui.querySelector('.q2-dot-row[data-fips="08047"] .q2-dot').getAttribute('cx'),before);
  ui.querySelector('.q123-county[data-fips="06037"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  assert.match(ui.querySelector('.q2-county-name').textContent,/Los Angeles/);
  assert.equal(ui.querySelector('#q2-county').value,'06037');
  assert.equal(ui.querySelector('.q2-dot-row.is-selected').dataset.fips,'06037');
  ui.querySelector('.q2-dot-row[data-fips="31171"]').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  assert.match(ui.querySelector('.q2-county-name').textContent,/Thomas/);
  assert.match(ui.querySelector('.q123-warning').textContent,/Small denominator/);
  const menu = ui.querySelector('#q2-county');
  menu.value='06095'; menu.dispatchEvent(new w.Event('change'));
  assert.match(ui.querySelector('.q2-profile').textContent,/Not ranked/);
  assert.equal(ui.querySelectorAll('.q2-dot-row.is-selected').length,0);
  assert.equal(ui.querySelector('.q123-map-highlight').dataset.fips,'06095');
  menu.value='01009'; menu.dispatchEvent(new w.Event('change'));
  assert.match(ui.querySelector('.q2-county-name').textContent,/Blount/);
  assert.match(ui.querySelector('.q2-profile').textContent,/#2,349/);
  assert.match(ui.querySelector('.q123-county[data-fips="01009"]').getAttribute('fill'),/url\(/);
}));

test('Q3 reconciles all groups and represents bulk dates as part of totals, with a partial year', () => withDOM(() => {
  const data = annualGroups(years);
  assert.equal(sum(data,d=>d.stations),83666); assert.equal(sum(data,d=>d.bulk),8629);
  const ui = createQ3(years); document.body.append(ui);
  assert.equal(ui.querySelectorAll('.q3-year').length,12);
  assert.equal(ui.querySelectorAll('.q3-bulk').length,2);
  assert.equal(ui.querySelectorAll('.q3-partial').length,1);
  assert.equal(ui.querySelector('.q3-partial').closest('[data-year]').dataset.year,'2026');
  assert.match(ui.textContent,/Before 2015: 1,932/); assert.match(ui.textContent,/Missing \/ invalid date: 0/);
  assert.match(ui.querySelector('[data-year="2021"] title').textContent,/12,990.*6,694/);
  const y2021=ui.querySelector('[data-year="2021"]');
  const a=+y2021.querySelector('.q3-other').getAttribute('height'), b=+y2021.querySelector('.q3-bulk').getAttribute('height');
  assert.ok(Math.abs(a+b-(12990/14000*370))<1e-9,'Segments must sum to annual total');
}));


test('Population-only sensitivity handles nonzero MOE, zeros, missing counts and a nonpositive lower denominator', () => {
  const denali = get('02068');
  const range = populationRateRange(denali);
  assert.equal(range.low, 1800000 / 2050);
  assert.equal(range.high, 1800000 / 1888);
  assert.equal(populationRateRange(get('08047')), null, 'Zero reported MOE adds no range');
  assert.equal(populationRateRange(get('06095')), null, 'Incomplete ports must not produce a range');
  assert.deepEqual(populationRateRange({...denali, ports:0}), {low:0, high:0});
  assert.equal(populationRateRange({...denali, populationMoe:denali.population}).high, null);
});

test('Q2 exposes population uncertainty on selection, preserves it across modes, and removes stale notes', () => withDOM(w => {
  const ui=createQ2(rows,geo); document.body.append(ui);
  const menu=ui.querySelector('#q2-county');
  menu.value='02068'; menu.dispatchEvent(new w.Event('change'));
  assert.match(ui.querySelector('.q2-population-uncertainty').textContent,/1,969 ± 81/);
  assert.match(ui.querySelector('.q2-population-uncertainty').textContent,/878.05–953.39/);
  ui.querySelector('button[data-metric="count"]').click();
  assert.match(ui.querySelector('.q2-population-uncertainty').textContent,/90% margin of error/);
  menu.value='06095';menu.dispatchEvent(new w.Event('change'));
  assert.equal(ui.querySelector('.q2-population-uncertainty'),null);
}));
