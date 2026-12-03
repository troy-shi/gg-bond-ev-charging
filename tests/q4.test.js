import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {csvParse} from 'd3';
import {JSDOM} from 'jsdom';
import {createQ4, parseState, metricValue, colorFor, percent} from '../src/components/q4.js';
const rows=csvParse(fs.readFileSync('src/data/state_summary.csv','utf8'));
const geo=JSON.parse(fs.readFileSync('src/data/states.geojson','utf8'));
const parsed=rows.map(parseState);
const get=code=>parsed.find(r=>r.state===code);
test('All 51 jurisdictions join once; all counts reconcile with levels',()=>{
 assert.equal(rows.length,51); assert.equal(new Set(rows.map(r=>r.state)).size,51);
 assert.equal(geo.features.length,51);
 assert.deepEqual(new Set(geo.features.map(f=>f.id)),new Set(rows.map(r=>r.state)));
 for(const r of parsed) assert.equal(r.l1_ports+r.l2_ports+r.dcfc_ports,r.total_ports,r.state);
});
test('NY reproduces the sketch without rounding away Level 1; CA excluded',()=>{
 assert.equal(metricValue(get('NY'),'dc').toFixed(1),'16.8');
 assert.equal(percent(metricValue(get('NY'),'l2')),'83.7%');
 assert.equal(percent(get('NY').l1_ports/get('NY').total_ports),'<0.1%');
 assert.equal(metricValue(get('CA'),'dc'),null);assert.equal(metricValue(get('CA'),'l2'),null);
 assert.equal(colorFor(get('CA'),'dc'),'#d8ded8');
});
test('Zero is valid, missing stays unavailable, exact upper bin boundary is inclusive',()=>{
 const base={complete:true,total_ports:10,population:100000,dcfc_ports:0,l2_ports:0};
 assert.equal(metricValue(base,'dc'),0);assert.equal(metricValue({...base,dcfc_ports:null},'dc'),null);
 assert.equal(metricValue({...base,population:0},'dc'),null);
 assert.equal(colorFor({...base,dcfc_ports:10},'dc'),'#e8f2d8');
 assert.equal(colorFor({...base,dcfc_ports:10.1},'dc'),'#c8dfae');
});
test('Metric click, state click, keyboard selection and DC shortcut update the same view',()=>{
 const dom=new JSDOM('<!doctype html><html><body></body></html>');globalThis.document=dom.window.document;
 const ui=createQ4(rows,geo);document.body.append(ui);
 assert.equal(ui.querySelectorAll('path.state').length,51);
 for(const p of ui.querySelectorAll('path.state')) assert.ok(p.getAttribute('d')&&!p.getAttribute('d').includes('NaN'));
 assert.equal(ui.querySelector('.state-name').textContent,'New York');
 const ny=ui.querySelector('[data-state="NY"]'); const previous=ny.getAttribute('fill');
 ui.querySelector('[data-metric="l2"]').click();
 assert.notEqual(ny.getAttribute('fill'),previous);assert.match(ui.querySelector('.legend-title').textContent,/Level 2/);
 ui.querySelector('[data-state="CA"]').dispatchEvent(new dom.window.MouseEvent('click',{bubbles:true}));
 assert.equal(ui.querySelector('.state-name').textContent,'California');assert.equal(ui.querySelector('.rate').textContent,'n/a');
 assert.ok(ui.querySelector('.battery').hidden);assert.match(ui.querySelector('.quality-note').textContent,/1 station/);
 // The profile headline follows the map metric.
 const picker=ui.querySelector('select');picker.value='NY';picker.dispatchEvent(new dom.window.Event('change'));
 assert.equal(ui.querySelector('.rate').textContent,'83.7%');assert.match(ui.querySelector('.rate-label').textContent,/Level 2 share/);
 ui.querySelector('[data-metric="dc"]').click();
 assert.match(ui.querySelector('.rate-label').textContent,/DC fast ports/);
 ui.querySelector('[data-state="LA"]').dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
 assert.equal(ui.querySelector('.rate').textContent,'9.1');assert.equal(ui.querySelector('select').value,'LA');
 ui.querySelector('.dc-button').click();assert.equal(ui.querySelector('.state-code').textContent,'DC');
 const select=ui.querySelector('select');select.value='NY';select.dispatchEvent(new dom.window.Event('change'));
 assert.equal(ui.querySelector('.rate').textContent,'16.8');assert.equal(ui.querySelectorAll('.state.selected').length,1);
 dom.window.close();delete globalThis.document;
});
