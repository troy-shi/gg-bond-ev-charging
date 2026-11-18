import {quantile} from 'd3';
import {prepareCounties} from './q6-data.js';

export const Q7_DEFAULT = {total: 0.30, dc: 0.40, income: 0.50};
export const Q7_RANGE = {total: [0.25, 0.60], dc: [0.25, 0.60], income: [0.25, 0.75]};

export function prepareQ7(rows) {
  const counties = prepareCounties(rows);
  return counties.map((d, i) => {
    const moe = rows[i].median_hh_income_moe;
    return {...d, stations: Number(rows[i].stations), incomeMoe: moe === '' || moe == null ? null : Number(moe)};
  });
}

// Percentiles over the fixed eligible set (equal county weight, linear interpolation like pandas).
export function cutoffs(counties, pct) {
  const el = counties.filter(d => d.eligible);
  return {
    total: quantile(el, pct.total, d => d.total),
    dc: quantile(el, pct.dc, d => d.dc),
    income: quantile(el, pct.income, d => d.income)
  };
}

// ACS 90% margin of error: the income cutoff lies inside [income - MOE, income + MOE].
const nearIncomeCut = (d, cut) => d.income !== null && d.incomeMoe !== null && Math.abs(d.income - cut.income) <= d.incomeMoe;
const passesRates = (d, cut) => d.eligible && d.total <= cut.total && d.dc <= cut.dc;
const pick = (d, cut) => passesRates(d, cut) && d.income <= cut.income;

export function screen(counties, pct) {
  const cut = cutoffs(counties, pct);
  const base = cutoffs(counties, Q7_DEFAULT);
  const summary = {selected: 0, none: 0, some: 0, metro: 0, nonmetro: 0, added: 0, removed: 0, nearIn: 0, nearOut: 0};
  const rows = counties.map(d => {
    const on = pick(d, cut), wasOn = pick(d, base);
    const near = passesRates(d, cut) && nearIncomeCut(d, cut);
    if (near) summary[on ? 'nearIn' : 'nearOut']++;
    if (on) {
      summary.selected++;
      summary[d.stations === 0 ? 'none' : 'some']++;
      summary[d.type === 'Metro' ? 'metro' : 'nonmetro']++;
      if (!wasOn) summary.added++;
    } else if (wasOn) summary.removed++;
    const status = !d.eligible ? 'not-evaluated'
      : !on ? 'not-selected' : d.stations === 0 ? 'selected-none' : 'selected-some';
    return {...d, status, near};
  });
  return {cut, rows, summary};
}
