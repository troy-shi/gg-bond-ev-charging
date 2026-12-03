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

// A brushed income range is a cutoff: count counties whose ACS 90% margin of error crosses its edges.
// inside: selected, but income ± MOE reaches past an edge. outside: within the rate range and
// county type, income outside the range, but income ± MOE reaches into it.
export function incomeBorderline(counties, type = 'All', brush = null) {
  const result = {inside: 0, outside: 0};
  if (!brush) return result;
  const [lo, hi] = brush.income;
  for (const d of counties) {
    if (!d.eligible || (type !== 'All' && d.type !== type) || d.moe === null) continue;
    if (d[brush.metric] < brush.rate[0] || d[brush.metric] > brush.rate[1]) continue;
    const low = d.income - d.moe, high = d.income + d.moe;
    if (d.income >= lo && d.income <= hi) { if (low < lo || high > hi) result.inside++; }
    else if (high >= lo && low <= hi) result.outside++;
  }
  return result;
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
