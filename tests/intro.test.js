import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as d3 from 'd3';
import {JSDOM} from 'jsdom';
import {createIntro, vocabularyCounts} from '../src/components/intro.js';

const states = d3.csvParse(fs.readFileSync('src/data/state_summary.csv', 'utf8'));
const networks = JSON.parse(fs.readFileSync('src/data/q5_networks.json', 'utf8'));
const key = JSON.parse(fs.readFileSync('docs/samples/key_numbers.json', 'utf8'));
const fmt = d3.format(',');

// Transition column of the storyboard table in the M2 report.
const transitions = fs.readFileSync('docs/M2_report.md', 'utf8').split('\n')
  .filter(l => /^\| (Intro|Q[1-7]) \|/.test(l))
  .map(l => l.split('|').map(c => c.trim()).at(-2).replace(/^"|"$/g, ''));

const mount = () => {
  const dom = new JSDOM('<html><body></body></html>');
  globalThis.document = dom.window.document;
  const ui = createIntro(states, networks);
  document.body.append(ui);
  return ui;
};

test('vocabularyCounts reproduces the national key numbers', () => {
  const v = vocabularyCounts(states, networks);
  assert.equal(v.stations, key.stations);
  assert.equal(v.ports, key.total_ports);
  assert.deepEqual(v.levels, {l1: key.l1_ports, l2: key.l2_ports, dcfc: key.dcfc_ports});
});

test('connector counts follow the Q5 order and sum over US networks', () => {
  const v = vocabularyCounts(states, networks);
  assert.deepEqual(v.connectors.map(c => c.name), ['CCS1', 'CHAdeMO', 'J1772', 'NACS', 'Other']);
  v.connectors.forEach((c, i) => {
    assert.equal(c.stations, d3.sum(networks.areas.US, n => n.counts[i]));
    assert.ok(c.stations > 0);
  });
});

test('diagram has four labelled boxes in order with numbers', () => {
  const ui = mount();
  const boxes = [...ui.querySelectorAll('.intro-box')];
  assert.deepEqual(boxes.map(g => g.querySelector('.intro-title').textContent),
    ['Station', 'Port', 'Charging level', 'Connector']);
  assert.equal(ui.querySelectorAll('svg .intro-link').length, 3);
  assert.ok(boxes[0].textContent.includes(fmt(key.stations)));
  assert.ok(boxes[1].textContent.includes(fmt(key.total_ports)));
  for (const g of boxes) assert.ok(g.querySelector('.intro-def').textContent.length > 10);
  const segs = [...boxes[2].querySelectorAll('.intro-seg')];
  assert.equal(segs.length, 3);
  const fills = segs.map(s => s.style.fill);
  assert.ok(fills.every(Boolean));
  assert.equal(new Set(fills).size, 3);
  assert.ok(segs.every(s => +s.getAttribute('width') > 0));
  assert.match(boxes[2].textContent, /DC fast [\d.]+%/);
  assert.ok(boxes[2].textContent.includes(`L1 ${d3.format('.1%')(key.l1_ports / key.total_ports)}`));
});

test('stylesheet does not override share-bar segment fills', () => {
  const css = fs.readFileSync('src/style.css', 'utf8');
  const selectors = [...css.matchAll(/([^{}]+)\{[^{}]*\}/g)].map(m => m[1].trim()).join(',').split(',');
  for (const sel of selectors.filter(x => x.includes('.intro-box')))
    assert.doesNotMatch(sel, /(^|[\s>+~])rect\b/, sel);
});

test('charging-level bar tiles the full width without overlaps or gaps', () => {
  const ui = mount();
  const segments = [...ui.querySelectorAll('.intro-seg')];
  const counts = [key.l1_ports, key.l2_ports, key.dcfc_ports];
  let edge = 0;
  segments.forEach((segment, i) => {
    const x = Number(segment.getAttribute('x'));
    const width = Number(segment.getAttribute('width'));
    assert.ok(Math.abs(x - edge) < 1e-9, 'Each segment starts at the preceding edge');
    assert.ok(Math.abs(width - counts[i] / key.total_ports * 100) < 1e-9);
    edge = x + width;
  });
  assert.ok(Math.abs(edge - 100) < 1e-9, 'Segments cover exactly 100%');
});

test('footnote counts incomplete stations from the data', () => {
  const ui = mount();
  const n = d3.sum(states, d => +d.stations_ports_incomplete);
  assert.equal(n, 1);
  assert.match(ui.querySelector('.intro-note').textContent, /California/);
  assert.match(ui.querySelector('.intro-note').textContent, new RegExp(`${n} station`));
});

test('storyline: transitions once each, in order, Q1-Q7 linked', () => {
  assert.equal(transitions.length, 8);
  const ui = mount();
  const lead = ui.querySelector('.intro-lead').textContent;
  assert.equal(lead, transitions[0]);
  const items = [...ui.querySelectorAll('.intro-story li')];
  assert.equal(items.length, 7);
  items.forEach((li, i) => {
    assert.match(li.textContent, new RegExp(`^Q${i + 1}\\b`));
    assert.ok(li.textContent.includes(transitions[i + 1] === 'Conclusion' ? 'Conclusion' : transitions[i + 1]));
  });
  const text = ui.textContent;
  for (const t of transitions.slice(0, 7)) assert.equal(text.split(t).length - 1, 1, t);
  const hrefs = items.map(li => li.querySelector('a')?.getAttribute('href') ?? null);
  assert.deepEqual(hrefs, items.map((_, i) => `./q${i + 1}`));
  assert.doesNotMatch(text, /\b(gap|shortage)\b/i);
});
