import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {csvParse} from 'd3';
import {JSDOM} from 'jsdom';
import {aggregateStations,displayNetworks,share} from '../src/components/q5-data.js';
import {createQ5} from '../src/components/q5.js';
const data=JSON.parse(fs.readFileSync('src/data/q5_networks.json','utf8'));
const states=csvParse(fs.readFileSync('src/data/state_summary.csv','utf8'));
test('Q5 reconciles all areas with the state station totals; displayed groups never lose stations',()=>{
 assert.equal(Object.keys(data.areas).length,52);
 assert.equal(data.areas.US.reduce((s,d)=>s+d.stations,0),states.reduce((s,d)=>s+Number(d.stations),0));
 for(const s of states)assert.equal(data.areas[s.state].reduce((sum,d)=>sum+d.stations,0),Number(s.stations),s.state);
 for(const [area,rows] of Object.entries(data.areas)){
  const shown=displayNetworks(rows);assert.equal(shown.reduce((s,d)=>s+d.stations,0),rows.reduce((s,d)=>s+d.stations,0),area);
  assert.equal(shown.reduce((s,d)=>s+d.known,0),rows.reduce((s,d)=>s+d.known,0),area);
  for(const r of shown)for(const n of r.counts)assert.ok(n>=0&&n<=r.known);
 }
});
test('NY reproduces sketch values, including weighted remainder percentages',()=>{
 const rows=displayNetworks(data.areas.NY);assert.equal(rows.length,11);
 assert.deepEqual(rows[0],{network:'ChargePoint Network',stations:2614,known:2614,counts:[199,129,2414,46,0]});
 const tesla=rows.find(d=>d.network==='Tesla Destination');assert.equal(tesla.counts[2],77);assert.equal(tesla.known,413);
 const other=rows.at(-1);assert.equal(other.stations,627);assert.deepEqual(other.counts,[249,84,403,40,0]);
 assert.equal((100*share(other.counts[0],other.known)).toFixed(1),'39.7');
});
test('Other is a station union, unknown differs from zero, duplicate IDs fail',()=>{
 const rows=[{station_id:'1',state:'NY',network:'A',connectors:'NEMA515 NEMA520 J1772'},
 {station_id:'2',state:'NY',network:'A',connectors:''},
 {station_id:'3',state:'NY',network:'A',connectors:'J1772'}];
 const result=aggregateStations(rows).NY[0];assert.equal(result.stations,3);assert.equal(result.known,2);assert.equal(result.counts[4],1);
 assert.equal(share(0,0),null);assert.equal(share(0,2),0);
 assert.throws(()=>aggregateStations([...rows,rows[0]]),/Duplicate/);
});
test('Non-Networked stays separate outside top ten; pooled shares use counts',()=>{
 const rows=Array.from({length:10},(_,i)=>({network:`N${i}`,stations:100-i,known:100-i,counts:[0,0,0,0,0]}));
 rows.push({network:'Non-Networked',stations:9,known:9,counts:[0,0,0,0,0]},
 {network:'A',stations:8,known:8,counts:[8,0,0,0,0]}, {network:'B',stations:2,known:2,counts:[0,0,0,0,0]});
 const shown=displayNetworks(rows);assert.equal(shown.length,12);assert.equal(shown[10].network,'Non-Networked');
 assert.equal(share(shown[11].counts[0],shown[11].known),.8);
});
test('State selection updates bars, cells and missing counts; tooltip follows pointer and flips',()=>{
 const dom=new JSDOM('<html><body></body></html>');globalThis.document=dom.window.document;
 const ui=createQ5(data,states);document.body.append(ui);
 assert.equal(ui.querySelectorAll('option').length,52);assert.equal(ui.querySelectorAll('.network-row').length,11);
 const cell=ui.querySelector('[data-network="Tesla Destination"] [data-connector="J1772"]');
 assert.equal(cell.querySelector('text').textContent,'18.6%');
 const panel=ui.querySelector('.q5-panel'),tip=ui.querySelector('.q5-tooltip');
 panel.getBoundingClientRect=()=>({left:100,top:50,width:800,height:500});tip.getBoundingClientRect=()=>({width:200,height:40});
 cell.dispatchEvent(new dom.window.MouseEvent('pointerenter',{clientX:400,clientY:250}));
 assert.match(tip.textContent,/77 of 413/);assert.equal(tip.style.left,'314px');assert.equal(tip.hidden,false);
 cell.dispatchEvent(new dom.window.MouseEvent('pointermove',{clientX:890,clientY:540}));assert.equal(tip.style.left,'576px');assert.equal(tip.style.top,'436px');
 const select=ui.querySelector('select');select.value='US';select.dispatchEvent(new dom.window.Event('change'));
 assert.equal(tip.hidden,true);assert.match(ui.querySelector('.q5-summary').textContent,/83,666/);assert.match(ui.querySelector('.q5-missing').textContent,/3 stations with missing/);
 for(const area of Object.keys(data.areas)){
  select.value=area;select.dispatchEvent(new dom.window.Event('change'));
  assert.equal(ui.querySelectorAll('.network-row').length,displayNetworks(data.areas[area]).length);
  for(const bar of ui.querySelectorAll('.station-bar'))assert.ok(Number.isFinite(Number(bar.getAttribute('width'))));
 }
 dom.window.close();delete globalThis.document;
});
