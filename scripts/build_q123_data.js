import fs from 'node:fs';
import assert from 'node:assert/strict';
import {csvParse, sum} from 'd3';

const counties = csvParse(fs.readFileSync('data/processed/county_summary.csv', 'utf8'));
const states = csvParse(fs.readFileSync('data/processed/state_summary.csv', 'utf8'));
const years = csvParse(fs.readFileSync('data/processed/opening_year_summary.csv', 'utf8'));
const geo = JSON.parse(fs.readFileSync('src/data/q6_map_paths.json', 'utf8'));
assert.deepEqual(new Set(counties.map(d => d.county_fips)), new Set(geo.counties.map(d => d.id)));
assert.equal(counties.length, 3144);
assert.equal(counties.filter(d => d.q2_eligible === 'True').length, 3143);
assert.equal(sum(states, d => +d.stations), sum(years, d => +d.stations));
for (const [from, to] of [['county_summary.csv','q12_counties.csv'], ['opening_year_summary.csv','q3_opening_years.csv']]) {
  fs.copyFileSync(`data/processed/${from}`, `src/data/${to}`);
}
// Reuse the existing state table and county paths, keeping all six pages on one snapshot.
assert.equal(fs.readFileSync('src/data/state_summary.csv','utf8').replaceAll('\r',''), fs.readFileSync('data/processed/state_summary.csv','utf8').replaceAll('\r',''));
console.log('Q1–Q3: copied frozen tables; 3,144 county geometries join, 3,143 rank-eligible counties, and 83,666 station dates reconcile.');
