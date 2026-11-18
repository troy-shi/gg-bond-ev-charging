import {median} from 'd3';

export const incomeDomain = [20000, 190000];
export const rateDomain = [0, 1700];
export const initialBrush = {metric: 'total', income: [60000, 100000], rate: [100, 400]};
const numeric = value => value == null || String(value).trim() === '' ? null : Number(value);

export function prepareCounties(rows) {
  return rows.map(row => {
    const d = {
      id: row.county_fips, name: row.county_name, state: row.state,
      type: row.metro_status, rucc: numeric(row.rucc_2023),
      income: numeric(row.median_hh_income), moe: numeric(row.median_hh_income_moe),
      population: numeric(row.population), ports: numeric(row.total_ports),
      dcPorts: numeric(row.dcfc_ports), total: numeric(row.ports_per_100k), dc: numeric(row.dcfc_per_100k)
    };
    d.eligible = row.ports_complete === 'True' && d.population > 0 &&
      [d.income, d.total, d.dc].every(v => v !== null && Number.isFinite(v)) &&
      ['Metro', 'Nonmetro'].includes(d.type);
    d.exclusion = d.eligible ? '' : d.income === null ? 'Income unavailable' : 'Port counts incomplete';
    return d;
  });
}

export function selectCounties(counties, type = 'All', brush = null) {
  return counties.filter(d => d.eligible && (type === 'All' || d.type === type) &&
    (!brush || (d.income >= brush.income[0] && d.income <= brush.income[1] &&
      d[brush.metric] >= brush.rate[0] && d[brush.metric] <= brush.rate[1])));
}

export function summarize(counties) {
  return {
    count: counties.length,
    metro: counties.filter(d => d.type === 'Metro').length,
    nonmetro: counties.filter(d => d.type === 'Nonmetro').length,
    total: median(counties, d => d.total) ?? null,
    dc: median(counties, d => d.dc) ?? null
  };
}
