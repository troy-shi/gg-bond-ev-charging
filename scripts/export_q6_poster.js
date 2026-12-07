// Q6 poster panel: county income vs ports per 100k, with the median of each income quarter.
// Writes docs/final/figures/q6_poster.svg and q6_poster.png (needs Google Chrome for the PNG).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import * as d3 from 'd3';
import {JSDOM} from 'jsdom';
import {prepareCounties, incomeDomain, rateDomain} from '../src/components/q6-data.js';

const output = 'docs/final/figures';
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const counties = prepareCounties(d3.csvParse(fs.readFileSync('src/data/q6_counties.csv', 'utf8'))).filter(d => d.eligible);

// income quarters use quantile cut points, same as the report
const cuts = [.25, .5, .75].map(p => d3.quantile(counties.map(d => d.income).sort(d3.ascending), p));
const quarters = d3.range(4).map(i => counties.filter(d => d3.bisectLeft(cuts, d.income) === i));
const noStation = g => g.filter(d => d.ports === 0).length / g.length;
const metro = counties.filter(d => d.type === 'Metro'), nonmetro = counties.filter(d => d.type === 'Nonmetro');
const fmt = d3.format('.1f'), pct = d3.format('.1%'), int = d3.format(',');

const colors = {Metro: '#25745c', Nonmetro: '#ba8534', ink: '#193c34', muted: '#5f7469', grid: '#e3e9df'};
const W = 1600, H = 1000, m = {left: 110, right: 560, top: 230, bottom: 150};
const x = d3.scaleLinear().domain(incomeDomain).range([m.left, W - m.right]);
const y = d3.scaleSqrt().domain(rateDomain).range([H - m.bottom, m.top]);

const dom = new JSDOM('<!doctype html><body></body>');
const svg = d3.select(dom.window.document.body).append('svg')
  .attr('xmlns', 'http://www.w3.org/2000/svg').attr('viewBox', `0 0 ${W} ${H}`).attr('width', W).attr('height', H)
  .attr('font-family', 'Arial, Helvetica, sans-serif').attr('fill', colors.ink);
svg.append('rect').attr('width', W).attr('height', H).attr('fill', 'white');
const text = (g, xx, yy, s, size, opts = {}) => g.append('text').attr('x', xx).attr('y', yy).attr('font-size', size)
  .attr('font-weight', opts.weight).attr('fill', opts.fill || colors.ink).attr('text-anchor', opts.anchor).text(s);

text(svg, m.left - 50, 82, 'Q6 · Does charging follow income?', 54, {weight: 700});
text(svg, m.left - 50, 135, 'Higher-income counties have more public charging ports per resident.', 30, {fill: colors.Metro});

// axes
const yTicks = [0, 25, 100, 400, 900, 1700];
const g = svg.append('g');
for (const t of yTicks) {
  g.append('line').attr('x1', m.left).attr('x2', W - m.right).attr('y1', y(t)).attr('y2', y(t)).attr('stroke', colors.grid);
  text(g, m.left - 14, y(t) + 7, int(t), 20, {fill: colors.muted, anchor: 'end'});
}
for (const t of [40000, 80000, 120000, 160000]) text(g, x(t), H - m.bottom + 36, `$${t / 1000}k`, 20, {fill: colors.muted, anchor: 'middle'});
text(g, (m.left + W - m.right) / 2, H - m.bottom + 80, 'Median household income', 22, {fill: colors.muted, anchor: 'middle'});
text(g, m.left - 60, m.top - 30, 'Ports per 100,000 residents (square-root scale)', 22, {fill: colors.muted});

// counties: circle = metro, triangle = nonmetro
const symbol = d3.symbol().size(46);
g.append('g').selectAll('path').data([...nonmetro, ...metro]).join('path')
  .attr('d', d => symbol.type(d.type === 'Metro' ? d3.symbolCircle : d3.symbolTriangle)())
  .attr('transform', d => `translate(${x(d.income)},${y(d.total)})`)
  .attr('fill', d => colors[d.type]).attr('fill-opacity', .32);

// quarter medians as steps (2nd label below its line, the middle quarters are narrow)
const edges = [incomeDomain[0] + 6000, ...cuts, d3.max(counties, d => d.income)];
quarters.forEach((q, i) => {
  const yy = y(d3.median(q, d => d.total)), x0 = x(edges[i]) + 4, x1 = x(Math.min(edges[i + 1], 150000)) - 4;
  g.append('line').attr('x1', x0).attr('x2', x1).attr('y1', yy).attr('y2', yy)
    .attr('stroke', 'white').attr('stroke-width', 13).attr('stroke-linecap', 'round');
  g.append('line').attr('x1', x0).attr('x2', x1).attr('y1', yy).attr('y2', yy)
    .attr('stroke', colors.ink).attr('stroke-width', 7).attr('stroke-linecap', 'round');
  const label = text(g, (x0 + x1) / 2, i === 1 ? yy + 40 : yy - 18, fmt(d3.median(q, d => d.total)), 28, {weight: 700, anchor: 'middle'});
  label.attr('stroke', 'white').attr('stroke-width', 6).attr('paint-order', 'stroke');
});

// legend
const lg = svg.append('g').attr('transform', `translate(${m.left},${H - 26})`);
lg.append('path').attr('d', d3.symbol().type(d3.symbolCircle).size(160)()).attr('transform', 'translate(8,-7)').attr('fill', colors.Metro);
text(lg, 26, 0, 'Metro county', 21);
lg.append('path').attr('d', d3.symbol().type(d3.symbolTriangle).size(160)()).attr('transform', 'translate(208,-6)').attr('fill', colors.Nonmetro);
text(lg, 226, 0, 'Nonmetro county', 21);
lg.append('line').attr('x1', 430).attr('x2', 480).attr('y1', -7).attr('y2', -7).attr('stroke', colors.ink).attr('stroke-width', 7).attr('stroke-linecap', 'round');
text(lg, 494, 0, 'Median of each income quarter', 21);

// stat cards on the right
const cards = [
  [`${fmt(d3.median(quarters[0], d => d.total))} → ${fmt(d3.median(quarters[3], d => d.total))}`, 'median ports per 100k,', 'lowest vs highest income quarter'],
  [`${pct(noStation(quarters[0])).replace('.0%', '%')} → ${pct(noStation(quarters[3]))}`, 'of counties have no station,', 'lowest vs highest income quarter'],
  [`${fmt(d3.median(nonmetro, d => d.dc)).replace('.0', '')}`, 'median DC fast ports per 100k', `in nonmetro counties (metro: ${fmt(d3.median(metro, d => d.dc))})`]
];
const cx = W - m.right + 70, cw = m.right - 110;
cards.forEach(([big, l1, l2], i) => {
  const cy = m.top - 20 + i * 205;
  svg.append('rect').attr('x', cx).attr('y', cy).attr('width', cw).attr('height', 180).attr('rx', 22)
    .attr('fill', i === 2 ? colors.ink : '#eef4e8');
  const on = i === 2 ? 'white' : colors.ink, sub = i === 2 ? '#c9dccf' : colors.muted;
  text(svg, cx + 30, cy + 78, big, 56, {weight: 700, fill: i === 2 ? '#e1f0ae' : on});
  text(svg, cx + 30, cy + 120, l1, 22, {fill: sub});
  text(svg, cx + 30, cy + 150, l2, 22, {fill: sub});
});

const note = text(svg, cx, m.top + 625, '', 18, {fill: colors.muted});
[`Each mark is a county (${int(counties.length)}).`, 'Nonmetro counties also have lower',
  `income ($${int(d3.median(nonmetro, d => d.income))} vs $${int(d3.median(metro, d => d.income))} metro),`, 'so the gaps overlap. Association, not cause.',
  'AFDC 2026-10-30 · ACS 2020–2024 · RUCC 2023']
  .forEach((s, i) => note.append('tspan').attr('x', cx).attr('dy', i ? 26 : 0).text(s));

fs.mkdirSync(output, {recursive: true});
const markup = svg.node().outerHTML;
fs.writeFileSync(path.join(output, 'q6_poster.svg'), markup + '\n');
console.log(`Wrote ${output}/q6_poster.svg`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gg-bond-q6-'));
const page = path.join(tmp, 'q6.html');
fs.writeFileSync(page, `<!doctype html><body style="margin:0">${markup.replace('<svg ', '<svg style="display:block;width:1600px;height:1000px" ')}</body>`);
const png = path.resolve(output, 'q6_poster.png');
execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=3',
  '--window-size=1600,1000', `--screenshot=${png}`, 'file://' + page], {stdio: 'ignore'});
console.log(`Wrote ${path.relative('.', png)} (4800 px wide)`);
fs.rmSync(tmp, {recursive: true, force: true});
