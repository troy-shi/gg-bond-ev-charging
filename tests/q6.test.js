import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as d3 from 'd3';
import {JSDOM} from 'jsdom';
import {prepareCounties, selectCounties, summarize, incomeBorderline, initialBrush, incomeDomain, rateDomain} from '../src/components/q6-data.js';
import {createQ6} from '../src/components/q6.js';
const rows = d3.csvParse(fs.readFileSync('src/data/q6_counties.csv', 'utf8'));
const geography = JSON.parse(fs.readFileSync('src/data/q6_map_paths.json', 'utf8'));
const counties = prepareCounties(rows);

test('Q6 keeps leading-zero FIPS and accounts for all counties, missing data and both map layers', () => {
  assert.equal(counties.length,3144);
  assert.equal(new Set(counties.map(d=>d.id)).size,3144);
  assert.equal(selectCounties(counties).length,3142);
  assert.deepEqual(counties.filter(d=>!d.eligible).map(d=>d.id),['06095','35011']);
  assert.equal(counties.find(d=>d.id==='06095').total,null);
  assert.equal(counties.find(d=>d.id==='35011').income,null);
  assert.deepEqual(new Set(geography.counties.map(d=>d.id)),new Set(counties.map(d=>d.id)));
  assert.equal(geography.states.length,51);
  for(const d of selectCounties(counties)) {
    assert.ok(d.income>=incomeDomain[0]&&d.income<=incomeDomain[1]);
    assert.ok(d.dc>=rateDomain[0]&&d.total<=rateDomain[1]);
    assert.ok(d.dc<=d.total);
    assert.equal(d.type,d.rucc<=3?'Metro':'Nonmetro');
  }
});
test('Default selection reproduces the sketch; filters intersect it; empty and zero selections work', () => {
  assert.deepEqual(summarize(selectCounties(counties,'All',initialBrush)),{count:273,metro:104,nonmetro:169,total:143.7,dc:61.45});
  assert.equal(selectCounties(counties,'Metro',initialBrush).length,104);
  assert.equal(selectCounties(counties,'Nonmetro',initialBrush).length,169);
  assert.equal(selectCounties(counties,'Metro').length,1185);
  assert.equal(selectCounties(counties,'Nonmetro').length,1957);
  assert.deepEqual(summarize([]),{count:0,metro:0,nonmetro:0,total:null,dc:null});
  const zeros=selectCounties(counties,'All',{metric:'dc',income:incomeDomain,rate:[0,0]});
  assert.ok(zeros.length>0);assert.ok(zeros.every(d=>d.dc===0));
});
test('Income MOE near the brushed range is counted on both sides of each edge', () => {
  assert.deepEqual(incomeBorderline(counties,'All',null),{inside:0,outside:0});
  const all=incomeBorderline(counties,'All',initialBrush);
  assert.deepEqual(all,{inside:64,outside:49});
  const metro=incomeBorderline(counties,'Metro',initialBrush),non=incomeBorderline(counties,'Nonmetro',initialBrush);
  assert.equal(metro.inside+non.inside,all.inside);assert.equal(metro.outside+non.outside,all.outside);
  // Independent recount: selected counties whose income ± MOE crosses an edge.
  const [lo,hi]=initialBrush.income;
  const inside=selectCounties(counties,'All',initialBrush).filter(d=>d.income-d.moe<lo||d.income+d.moe>hi).length;
  assert.equal(inside,all.inside);
});
test('Actual D3 brush, filter, reset, map and tooltip stay linked', async () => {
  const dom=new JSDOM('<html><body></body></html>',{pretendToBeVisual:true});
  globalThis.document=dom.window.document;
  const ui=createQ6(rows,geography);document.body.append(ui);
  const q=s=>ui.querySelector(s),qa=s=>[...ui.querySelectorAll(s)];
  const ids=selector=>qa(selector).map(n=>n.dataset.fips).sort();
  const assertLinked=expected=> {
    const fips=expected.map(d=>d.id).sort();
    for(const sel of ['[data-metric="total"] .q6-point','[data-metric="dc"] .q6-point','.q6-county'])
      assert.deepEqual(ids(`${sel}[data-selected="true"]`),fips);
    assert.equal(q('.q6-count').textContent,d3.format(',')(expected.length));
  };
  assertLinked(selectCounties(counties,'All',initialBrush));
  assert.equal(q('.q6-dc-median').textContent,'61.5');
  assert.match(q('.q6-borderline').textContent,/64 selected counties.*49 more/);
  const axisBefore=qa('.q6-x-axis,.q6-y-axis').map(n=>n.innerHTML);
  const select=q('select');select.value='Nonmetro';select.dispatchEvent(new dom.window.Event('change'));
  assertLinked(selectCounties(counties,'Nonmetro',initialBrush));
  const x=d3.scaleLinear().domain(incomeDomain).range([61,620]);
  const y=d3.scaleSqrt().domain(rateDomain).range([412,22]);
  // SVG coordinates map to client coordinates in jsdom; exercise D3's real mouse handlers.
  const drag=(metric,a,b)=> {
    const overlay=q(`[data-metric="${metric}"] .overlay`);
    overlay.dispatchEvent(new dom.window.MouseEvent('mousedown',{bubbles:true,view:dom.window,clientX:a[0],clientY:a[1],buttons:1}));
    dom.window.dispatchEvent(new dom.window.MouseEvent('mousemove',{bubbles:true,view:dom.window,clientX:b[0],clientY:b[1],buttons:1}));
    dom.window.dispatchEvent(new dom.window.MouseEvent('mouseup',{bubbles:true,view:dom.window,clientX:b[0],clientY:b[1]}));
  };
  const dcBrush={metric:'dc',income:[50000,110000],rate:[20,250]};
  drag('dc',[x(50000),y(250)],[x(110000),y(20)]);
  assertLinked(selectCounties(counties,'Nonmetro',dcBrush));
  assert.equal(d3.brushSelection(q('[data-metric="total"] .q6-brush')),null);
  assert.equal(q('.q6-rate-label').textContent,'DC fast ports / 100k');
  assert.deepEqual(qa('.q6-x-axis,.q6-y-axis').map(n=>n.innerHTML),axisBefore);
  drag('total',[x(170000),y(1600)],[x(180000),y(1500)]);
  assertLinked([]);assert.equal(q('.q6-total-median').textContent,'—');assert.match(q('.q6-selection-help').textContent,/No counties/);
  // D3 suppresses the click immediately following a drag; the next real click occurs on a later tick.
  await new Promise(resolve => setTimeout(resolve, 10));
  q('.q6-reset').click();
  assert.equal(select.value,'All');assertLinked(selectCounties(counties));
  assert.equal(q('.q6-borderline').hidden,true);
  assert.ok(qa('.q6-brush').every(n=>d3.brushSelection(n)===null));
  const tip=q('.q6-tooltip');
  ui.getBoundingClientRect=()=>({left:100,top:50,width:900,height:1200});
  tip.getBoundingClientRect=()=>({width:300,height:130});
  const county=q('.q6-county[data-fips="06095"]');
  county.dispatchEvent(new dom.window.MouseEvent('pointerenter',{clientX:400,clientY:850}));
  assert.equal(tip.hidden,false);assert.match(tip.textContent,/Solano County/);assert.match(tip.textContent,/incomplete/);
  assert.equal(tip.style.left,'314px');assert.equal(tip.style.top,'814px');
  county.dispatchEvent(new dom.window.MouseEvent('pointermove',{clientX:990,clientY:1240}));
  assert.equal(tip.style.left,'576px');assert.equal(tip.style.top,'1046px');
  // Scatter hover passes through the brush to retrieve the nearest county.
  const d=counties.find(d=>d.id==='51107');
  q('[data-metric="total"]').dispatchEvent(new dom.window.MouseEvent('pointermove',{clientX:x(d.income),clientY:y(d.total)}));
  assert.match(tip.textContent,/Loudoun County/);assert.match(tip.textContent,/ACS MOE/);
  assert.ok(qa('.q6-hover-point,.q6-hover-county').every(n=>n.dataset.fips==='51107'&&n.getAttribute('display')!=='none'));
  q('[data-metric="total"]').dispatchEvent(new dom.window.MouseEvent('pointerleave'));
  assert.equal(tip.hidden,true);
  dom.window.close();delete globalThis.document;
});
