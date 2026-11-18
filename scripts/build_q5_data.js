// Run from the repository root: node scripts/build_q5_data.js
import fs from 'node:fs';
import {csvParse} from 'd3';
import {aggregateStations} from '../src/components/q5-data.js';
const stations=csvParse(fs.readFileSync('data/processed/stations_clean.csv','utf8'));
const summaries=aggregateStations(stations);
// Compare every existing connector count and denominator to the team's processed table.
const expected=csvParse(fs.readFileSync('data/processed/network_connector_summary.csv','utf8'));
const codes=['J1772COMBO','CHADEMO','J1772','TESLA'];
for(const row of expected){
  const actual=summaries[row.state]?.find(d=>d.network===row.network);
  if(!actual || actual.stations!==Number(row.network_stations) || actual.known!==Number(row.stations_connector_known)) throw Error(`Network mismatch: ${row.state} / ${row.network}`);
  const index=codes.indexOf(row.connector_code);
  if(index>=0 && actual.counts[index]!==Number(row.stations_listing_connector)) throw Error(`Connector mismatch: ${row.state} / ${row.network} / ${row.connector_code}`);
}
fs.writeFileSync('src/data/q5_networks.json',JSON.stringify({snapshot:'2026-10-30',areas:summaries}));
console.log(`Q5: ${Object.keys(summaries).length} areas; ${expected.length} processed rows reconciled; ${summaries.US.reduce((s,d)=>s+d.stations,0)} stations.`);
