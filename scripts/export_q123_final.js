import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as d3 from 'd3';
import {JSDOM} from 'jsdom';
import {createQ1} from '../src/components/q1.js';
import {createQ2} from '../src/components/q2.js';
import {createQ3} from '../src/components/q3.js';
import {prepareCounties, populationRateRange} from '../src/components/q123-data.js';

const output = 'docs/final';
fs.mkdirSync(path.join(output, 'figures'), {recursive:true});
const read = name => d3.csvParse(fs.readFileSync(`data/processed/${name}`, 'utf8'));
const counties = read('county_summary.csv'), states = read('state_summary.csv'), years = read('opening_year_summary.csv');
const geography = JSON.parse(fs.readFileSync('src/data/q6_map_paths.json','utf8'));
const stations = read('stations_clean.csv');
const qa = JSON.parse(fs.readFileSync('data/processed/qa_report.json','utf8'));
const parsed = prepareCounties(counties);
const totalPorts = d3.sum(states, d=>+d.total_ports), totalStations = d3.sum(states,d=>+d.stations);
const top = [...states].sort((a,b)=>+b.total_ports-+a.total_ports);
const exampleIds = ['06037','08047','31171'];
const metrics = {
  snapshot:'2026-10-30', stations:totalStations, recorded_ports:totalPorts,
  states_and_dc:states.length, counties:counties.length, counties_no_stations:counties.filter(d=>+d.stations===0).length,
  q2_eligible:parsed.filter(d=>d.eligible).length,
  top_five:top.slice(0,5).map(d=>d.state), top_five_recorded_share:d3.sum(top.slice(0,5),d=>+d.total_ports)/totalPorts,
  california_recorded_ports:+top[0].total_ports, california_recorded_share:+top[0].total_ports/totalPorts,
  top_ten_states:top.slice(0,10).map(d=>({state:d.state,name:d.state_name,stations:+d.stations,ports:+d.total_ports})),
  rank_examples:exampleIds.map(id=>{const d=parsed.find(c=>c.id===id);return {id,name:d.name,state:d.state,ports:d.ports,population:d.population,rate:d.rate,count_rank:d.rankCount,rate_rank:d.rankRate};}),
  population_moe_nonzero:parsed.filter(d=>d.populationMoe>0).length,
  population_example:(()=>{const d=parsed.find(c=>c.id==='02068');return {id:d.id,name:d.name,population:d.population,moe:d.populationMoe,ports:d.ports,rate:d.rate,range:populationRateRange(d)};})(),
  annual:years.map(d=>({group:d.opening_year_group,stations:+d.stations,flagged:+d.stations_on_bulk_dates,partial:d.is_partial_year==='True'})),
  flagged_dates:qa.bulk_open_dates,
  flagged_date_stations:d3.sum(years,d=>+d.stations_on_bulk_dates),
  flagged_date_share:d3.sum(years,d=>+d.stations_on_bulk_dates)/totalStations,
  blank_dc_connector_flags:stations.filter(d=>qa.stations_dcfc_blank_with_dc_connector.includes(+d.station_id)).map(d=>({station_id:+d.station_id,county_fips:d.county_fips,state:d.state})),
  county_join:{resolved_stations:d3.sum(counties,d=>+d.stations),unresolved_stations:qa.county_match.unresolved,cross_border_stations:qa.afdc_state_differs_from_county_state}
};
assert.equal(d3.sum(years,d=>+d.stations),totalStations);
assert.equal(totalStations,83666); assert.equal(totalPorts,263062);
fs.writeFileSync(path.join(output,'q123_metrics.json'),JSON.stringify(metrics,null,2)+'\n');

const dom = new JSDOM('<!doctype html><html><body></body></html>');
globalThis.document = dom.window.document;
const q1=createQ1(counties,states,geography), q2=createQ2(counties,geography), q3=createQ3(years);
function frame(w,h,title,subtitle) {
 const svg=d3.create('svg').attr('xmlns','http://www.w3.org/2000/svg').attr('viewBox',`0 0 ${w} ${h}`).attr('width',w).attr('height',h).attr('font-family','Arial, Helvetica, sans-serif').attr('font-size',14);
 svg.append('rect').attr('width',w).attr('height',h).attr('fill','white');
 svg.append('text').attr('x',18).attr('y',30).attr('font-size',22).attr('font-weight',600).attr('fill','#193c34').text(title);
 svg.append('text').attr('x',18).attr('y',55).attr('font-size',13).attr('fill','#527264').text(subtitle);
 return svg;
}
function inline(svg) {
 for(const e of svg.querySelectorAll('.q123-county')) {e.setAttribute('stroke','#fff');e.setAttribute('stroke-width','.3');}
 for(const e of svg.querySelectorAll('.q123-state-borders')) {e.setAttribute('fill','none');e.setAttribute('stroke','#8aa092');e.setAttribute('stroke-width','.6');}
 for(const e of svg.querySelectorAll('.q123-map-highlight')) {e.setAttribute('fill','none');e.setAttribute('stroke','#c2892f');e.setAttribute('stroke-width','2');}
 for(const e of svg.querySelectorAll('text')) {if(!e.hasAttribute('fill'))e.setAttribute('fill','#193c34');if(!e.hasAttribute('font-size'))e.setAttribute('font-size','14');}
 for(const e of svg.querySelectorAll('.q1-value'))e.setAttribute('font-size','12');
 for(const e of svg.querySelectorAll('.q3-y-axis line'))e.setAttribute('stroke','#e2e9dc');
 for(const e of svg.querySelectorAll('.q3-bulk-label'))e.setAttribute('fill','#193c34');
 for(const e of svg.querySelectorAll('.q3-count-label'))e.setAttribute('font-weight','600');
 return svg;
}
function nest(outer,node,x,y,w,h,viewBox) {
 const clone=node.cloneNode(true); clone.setAttribute('x',x); clone.setAttribute('y',y);clone.setAttribute('width',w);clone.setAttribute('height',h);
 if(viewBox)clone.setAttribute('viewBox',viewBox);
 inline(clone);outer.node().append(clone);return clone;
}
function save(name,svg) {inline(svg.node());fs.writeFileSync(path.join(output,'figures',name+'.svg'),svg.node().outerHTML+'\n');}
const map=q1.querySelector('.q123-map'), [,,mw,mh]=map.getAttribute('viewBox').split(' ').map(Number);
const a=frame(mw,mh+176,'Q1 | Where recorded ports are located','County circle area = recorded ports; Alaska and Hawaii are insets.');
nest(a,map,0,70,mw,mh);
nest(a,q1.querySelector('.q1-size-key svg'),0,mh+72,mw,66);
a.append('text').attr('x',18).attr('y',mh+149).attr('font-size',11).text('No circle: 795 counties with no stations. Dashed hollow circle: incomplete ports.');
a.append('text').attr('x',18).attr('y',mh+167).attr('font-size',11).text('AFDC 2026-10-30; Census 2024 boundaries. Absolute counts do not measure demand.');save('q1_county_ports',a);
const b=frame(680,510,'Q1 | Locations and ports describe different things','Top 10 states by recorded ports; separate linear axes; same state order.');
nest(b,q1.querySelector('.q1-bars-axis svg'),18,70,644,73,'0 0 620 68');
const bars=nest(b,q1.querySelector('.q1-bars-scroll svg'),18,144,644,322,'0 0 620 300');
[...bars.querySelectorAll('.state-row')].slice(10).forEach(e=>e.remove());
// Ten rows use 300 source units, preserving all ten complete rows.
bars.setAttribute('viewBox','0 0 620 300');
b.append('text').attr('x',18).attr('y',495).attr('font-size',11).text('California ports are an incomplete recorded subtotal. All 51 rows remain in the live view.');
// Leave room for the printed caption below the tenth row.
save('q1_state_top10',b);
const c=frame(mw,mh+188,'Q2 | Ports per 100,000 residents','Resident-based rate; not EV ownership, traffic or charging demand.');
nest(c,q2.querySelector('.q123-map'),0,70,mw,mh);
const labels=['(0, 10]','(10, 25]','(25, 50]','(50, 100]','(100, 200]','>200'];
const colors=['#edf3df','#d1e4ba','#a6ca94','#72a77a','#40815d','#193c34'];
labels.forEach((label,i)=>{const x=18+i*(mw-36)/6;c.append('rect').attr('x',x).attr('y',mh+80).attr('width',(mw-66)/6).attr('height',12).attr('fill',colors[i]);c.append('text').attr('x',x).attr('y',mh+111).attr('font-size',12).text(label);});
c.append('text').attr('x',18).attr('y',mh+139).attr('font-size',11).text('Hatching: no stations. White dashed: incomplete ports. Gold ring: Gilpin County.');
c.append('text').attr('x',18).attr('y',mh+158).attr('font-size',11).text('3,143 rank-eligible counties. AFDC 2026-10-30; ACS 2020–2024; Census 2024.');
c.append('text').attr('x',18).attr('y',mh+177).attr('font-size',11).text('Small populations can produce high rates from very few ports.');save('q2_county_rates',c);
const table=frame(970,286,'Q2 | County ranks change with the denominator','Selected examples, not the full ranking. Ranks use the same 3,143 eligible counties.');
const tx=[18,306,415,566,706,833];
['County','Ports','Population','Ports / 100k','Count rank','Rate rank'].forEach((v,i)=>table.append('text').attr('x',tx[i]).attr('y',98).attr('font-size',15).attr('font-weight',600).text(v));
metrics.rank_examples.forEach((d,i)=>{const y=124+i*45;table.append('rect').attr('x',12).attr('y',y-5).attr('width',944).attr('height',39).attr('fill',i%2?'#edf3df':'#f6f8f2');[`${d.name}, ${d.state}`,d3.format(',')(d.ports),d3.format(',')(d.population),d3.format(',.2f')(d.rate),'#'+d3.format(',')(d.count_rank),'#'+d3.format(',')(d.rate_rank)].forEach((v,j)=>table.append('text').attr('x',tx[j]).attr('y',y+21).attr('font-size',16).text(v));});
table.append('text').attr('x',18).attr('y',276).attr('font-size',12).text('Small-denominator examples are descriptive and do not establish adequate service. AFDC / ACS fixed snapshot.');save('q2_rank_examples',table);
const d=frame(1120,624,"Q3 | When today's stations were recorded as opening",'Annual counts of stations present in the 2026-10-30 snapshot; not historical charging capacity.');
nest(d,q3.querySelector('.q3-chart'),0,70,1120,490);
d.append('text').attr('x',70).attr('y',578).attr('font-size',14).text('Hatched segments are included in totals: 1,935 (2020), 6,694 (2021). 2026 is partial through 30 October.');
d.append('text').attr('x',70).attr('y',600).attr('font-size',14).text('Before 2015: 1,932; missing / invalid: 0. Closed stations are absent; recorded dates may be approximate.');
d.append('text').attr('x',70).attr('y',619).attr('font-size',12).text('All 14 groups total 83,666 stations. Source: AFDC frozen snapshot 2026-10-30.');save('q3_opening_years',d);

delete globalThis.document;dom.window.close();
console.log(`Exported verified metrics and five D3 SVG figures to ${output}/.`);
