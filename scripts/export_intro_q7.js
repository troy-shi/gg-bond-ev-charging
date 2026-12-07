// Poster figures for the Intro and Q7, rendered from the same components as the site.
// Writes docs/final/figures/intro_vocabulary.png, q7_screening_map.svg and q7_screening_map.png.
// PNGs need Google Chrome (set CHROME_PATH if it is not in the default macOS location).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import * as d3 from 'd3';
import {JSDOM} from 'jsdom';
import {createIntro} from '../src/components/intro.js';
import {createQ7, Q7_SOURCE} from '../src/components/q7.js';

const output = 'docs/final/figures';
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const WIDTH = 1200, SCALE = 2;
fs.mkdirSync(output, {recursive: true});
const read = name => d3.csvParse(fs.readFileSync(`data/processed/${name}`, 'utf8'));
const states = read('state_summary.csv'), counties = read('county_summary.csv');
const networks = JSON.parse(fs.readFileSync('src/data/q5_networks.json', 'utf8'));
const geography = JSON.parse(fs.readFileSync('src/data/q6_map_paths.json', 'utf8'));

const dom = new JSDOM('<!doctype html><html><body></body></html>');
globalThis.document = dom.window.document;
const intro = createIntro(states, networks), q7 = createQ7(counties, geography);
const text = selector => q7.querySelector(selector).textContent.trim();

// Chrome screenshots a fixed window, so the page height is measured first.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gg-bond-figures-'));
function screenshot(name, html, height) {
  const page = path.join(tmp, `${name}.html`);
  fs.writeFileSync(page, html);
  const url = 'file://' + page;
  const flags = ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--force-device-scale-factor=${SCALE}`];
  if (!height) {
    const dumped = execFileSync(chrome, [...flags, `--window-size=${WIDTH},2000`, '--virtual-time-budget=3000', '--dump-dom', url], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']});
    height = Number(dumped.match(/data-height="(\d+)"/)[1]);
  }
  const png = path.resolve(output, `${name}.png`);
  execFileSync(chrome, [...flags, `--window-size=${WIDTH},${height}`, '--virtual-time-budget=3000', `--screenshot=${png}`, url], {stdio: 'ignore'});
  console.log(`Wrote ${path.relative('.', png)} (${WIDTH * SCALE} px wide).`);
}

// Intro: the four-term diagram and its note are HTML cards, so the page CSS is reused as is.
const css = fs.readFileSync('src/style.css', 'utf8').replace(/^@import[^\n]*\n/, '');
const panel = intro.querySelector('.intro-panel').outerHTML;
screenshot('intro_vocabulary', `<!doctype html><html><head><meta charset="utf-8"><style>${css}
body{margin:0;background:white}.intro-panel{border:0;border-radius:0}</style></head>
<body><div id="figure" style="width:${WIDTH}px;box-sizing:border-box">${panel}</div>
<script>document.body.dataset.height = Math.ceil(document.getElementById('figure').getBoundingClientRect().height);</script></body></html>`);

// Q7: the county map at the default cutoffs, with the page's labels and counts.
const map = q7.querySelector('.q7-map');
const [vx, vy, vw, vh] = map.getAttribute('viewBox').split(' ').map(Number);
for (const e of map.querySelectorAll('.q7-county')) {
  const ne = e.getAttribute('data-status') === 'not-evaluated';
  e.setAttribute('stroke', ne ? '#193c34' : '#fff');
  e.setAttribute('stroke-width', ne ? '.9' : '.35');
  e.setAttribute('stroke-linejoin', 'round');
}
for (const e of map.querySelectorAll('.q7-state-borders')) { e.setAttribute('fill', 'none'); e.setAttribute('stroke', '#8aa092'); e.setAttribute('stroke-width', '.8'); }
for (const e of map.querySelectorAll('.q7-dot')) { e.setAttribute('fill', '#e1f0ae'); e.setAttribute('stroke', '#193c34'); e.setAttribute('stroke-width', '.4'); }
map.querySelector('.q7-active-county').remove();

const W = 1000, mapH = Math.round(W * vh / vw), top = 96, legendY = top + mapH + 24;
const svg = d3.create('svg').attr('xmlns', 'http://www.w3.org/2000/svg').attr('font-family', 'Arial, Helvetica, sans-serif');
svg.append('rect').attr('width', W).attr('fill', 'white').attr('class', 'background');
const say = (x, y, s, size = 13, fill = '#527264', weight = null) =>
  svg.append('text').attr('x', x).attr('y', y).attr('font-size', size).attr('fill', fill).attr('font-weight', weight).text(s);
say(18, 32, 'Q7 | Counties that may merit a closer look', 24, '#193c34', 600);
const labels = ['total', 'dc', 'income'].map(k => text(`.q7-label-${k}`));
say(18, 58, `Selected when all three hold: total ports per 100k ${labels[0]}, DC fast ports per 100k ${labels[1]},`);
say(18, 77, `median household income ${labels[2]} (percentiles of ${text('.q7-rule-note').match(/[\d,]+/)[0]} eligible counties; ties included).`);
const inner = map.cloneNode(true);
inner.setAttribute('x', 0); inner.setAttribute('y', top); inner.setAttribute('width', W); inner.setAttribute('height', mapH);
svg.node().append(inner);

const swatch = {
  'selected-none': g => g.append('rect').attr('fill', '#193c34'),
  'selected-some': g => { g.append('rect').attr('fill', '#193c34'); g.append('circle').attr('cx', 7).attr('cy', 7).attr('r', 2.6).attr('fill', '#e1f0ae'); },
  'not-selected': g => g.append('rect').attr('fill', '#dfe7dd').attr('stroke', '#c5d1c3'),
  'not-evaluated': g => g.append('rect').attr('fill', 'white').attr('stroke', '#193c34').attr('stroke-dasharray', '2 1.5')
};
[...q7.querySelectorAll('.q7-legend li')].forEach((li, i) => {
  const g = svg.append('g').attr('transform', `translate(${18 + (i % 2) * 480},${legendY + Math.floor(i / 2) * 26})`);
  swatch[li.dataset.status](g);
  g.selectAll('rect').attr('width', 14).attr('height', 14).attr('rx', 3);
  g.append('text').attr('x', 24).attr('y', 12).attr('font-size', 14).attr('fill', '#193c34')
    .text(`${li.querySelector('.q7-legend-label').textContent} · ${li.querySelector('.q7-legend-count').textContent}`);
});
const notes = [
  [`${text('.q7-count')} counties selected: ${text('.q7-delta').split(' · ')[0]}; ${text('.q7-split')}.`, 15, '#193c34', 600],
  [text('.q7-uncertain'), 13, '#785b28'],
  [text('.q7-ne-note'), 12],
  ['A screening rule, not proof of a shortage: rates count residents, not EVs, visitors or highway traffic.', 12],
  [`${Q7_SOURCE} · Census 2024 boundaries; Alaska and Hawaii as insets.`, 12]
];
let y = legendY + 76;
for (const [s, size, fill, weight] of notes) {
  // Wrap long lines at about 130 characters for the 1000-unit width.
  const words = s.split(' '), lines = [''];
  for (const w of words) (lines.at(-1) + ' ' + w).length > 130 ? lines.push(w) : lines[lines.length - 1] = (lines.at(-1) + ' ' + w).trim();
  for (const l of lines) { say(18, y, l, size, fill, weight); y += size + 7; }
  y += 4;
}
const H = Math.ceil(y + 6);
svg.attr('viewBox', `0 0 ${W} ${H}`).attr('width', W).attr('height', H).select('.background').attr('height', H);
fs.writeFileSync(path.join(output, 'q7_screening_map.svg'), svg.node().outerHTML + '\n');
console.log(`Wrote ${output}/q7_screening_map.svg.`);
screenshot('q7_screening_map', `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;background:white">
${svg.node().outerHTML.replace('<svg ', `<svg style="display:block;width:${WIDTH}px;height:auto" `)}</body></html>`, Math.ceil(WIDTH * H / W));

fs.rmSync(tmp, {recursive: true, force: true});
delete globalThis.document;
dom.window.close();
