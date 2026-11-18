import fs from 'node:fs';
import assert from 'node:assert/strict';
import {csvParse, csvFormat} from 'd3';
import {prepareCounties} from '../src/components/q6-data.js';

const rows = csvParse(fs.readFileSync('data/processed/county_summary.csv', 'utf8'));
const columns = ['county_fips','county_name','state','metro_status','rucc_2023','median_hh_income',
  'median_hh_income_moe','population','total_ports','dcfc_ports','ports_per_100k','dcfc_per_100k','ports_complete'];
const counties = prepareCounties(rows);
const geography = JSON.parse(fs.readFileSync('src/data/q6_map_paths.json','utf8'));
assert.equal(new Set(counties.map(d=>d.id)).size, counties.length, 'Duplicate county IDs');
assert.deepEqual(new Set(geography.counties.map(d=>d.id)), new Set(counties.map(d=>d.id)), 'Geometry and county table must match');
fs.writeFileSync('src/data/q6_counties.csv', csvFormat(rows, columns)+'\n');
console.log(`Wrote ${counties.length} counties, ${counties.filter(d=>d.eligible).length} eligible. Rates and missing values preserved from the processed table.`);
