import fs from 'node:fs';
import {csvParse, csvFormat} from 'd3';

const columns = ['county_fips', 'county_name', 'state', 'metro_status', 'rucc_2023', 'median_hh_income',
  'median_hh_income_moe', 'population', 'stations', 'total_ports', 'dcfc_ports', 'ports_per_100k',
  'dcfc_per_100k', 'ports_complete'];
const rows = csvParse(fs.readFileSync('data/processed/county_summary.csv', 'utf8'));
process.stdout.write(csvFormat(rows, columns) + '\n');
