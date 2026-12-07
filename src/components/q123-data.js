import * as d3 from 'd3';

export const integer = d3.format(',');
export const decimal = d3.format('.2f');
export const number = value => value == null || String(value).trim() === '' || !Number.isFinite(Number(value)) ? null : Number(value);
export const truth = value => value === true || String(value).toLowerCase() === 'true';
export const palette = ['#edf3df', '#d1e4ba', '#a6ca94', '#72a77a', '#40815d', '#193c34'];
export const metricLabel = metric => metric === 'count' ? 'Total ports' : 'Ports per 100,000 residents';
export const shown = value => value === null ? 'Unavailable' : integer(value);

export function prepareCounties(rows) {
  return rows.map(row => ({
    id: String(row.county_fips).padStart(5, '0'), name: row.county_name, state: row.state,
    stations: number(row.stations), ports: number(row.total_ports),
    l1: number(row.l1_ports), l2: number(row.l2_ports), dc: number(row.dcfc_ports),
    population: number(row.population), populationMoe: number(row.population_moe),
    rate: number(row.ports_per_100k), rankCount: number(row.rank_total_ports),
    rankRate: number(row.rank_ports_per_100k), rankChange: number(row.rank_change),
    complete: truth(row.ports_complete), eligible: truth(row.q2_eligible),
    small: truth(row.small_population_flag), status: row.supply_status
  }));
}

// Use committed national ranks, calculated before rates are rounded for export.
// Filtering or switching the metric must never rerank a subset of counties.
export function orderedCounties(counties, metric) {
  const key = metric === 'count' ? 'rankCount' : 'rankRate';
  return counties.filter(d => d.eligible).sort((a, b) => d3.ascending(a[key], b[key]) || d3.ascending(`${a.name}, ${a.state}`, `${b.name}, ${b.state}`));
}

export function countyColors(counties, metric) {
  const positives = counties.filter(d => d.eligible && d.ports > 0).map(d => d.ports);
  const counts = d3.scaleQuantile().domain(positives).range(palette);
  const cuts = metric === 'count' ? counts.quantiles() : [10, 25, 50, 100, 200];
  return {
    cuts,
    color(d) {
      if (!d?.eligible) return '#ffffff';
      if (d.ports === 0) return '#e2e6df';
      if (metric === 'count') return counts(d.ports);
      // Upper bounds are inclusive in the rate legend.
      return palette[d3.bisectLeft(cuts, d.rate)];
    }
  };
}

// Sensitivity to the ACS population margin only: port counts are held fixed.
// This is not a confidence interval for charging demand or a rank interval.
export function populationRateRange(county) {
  if (!county.eligible || county.ports === null || !(county.population > 0) || !(county.populationMoe > 0)) return null;
  const lowerPopulation = county.population - county.populationMoe;
  return {
    low: 100000 * county.ports / (county.population + county.populationMoe),
    high: lowerPopulation > 0 ? 100000 * county.ports / lowerPopulation : null
  };
}

export function annualGroups(rows) {
  return rows.map(row => ({
    year: row.opening_year_group, stations: number(row.stations), bulk: number(row.stations_on_bulk_dates),
    partial: truth(row.is_partial_year), note: row.note
  }));
}

// Links are relative so the menu works when the site is served from a subpath (GitHub Pages).
export function navigation(current = '') {
  const root = current === 'home' ? './' : '../';
  return `<nav class="page-nav" aria-label="Project questions"><a href="${root}" ${current === 'home' ? 'aria-current="page"' : ''}>Overview</a><a href="${root}questions/intro" ${current === 'intro' ? 'aria-current="page"' : ''}>Intro</a>${[1,2,3,4,5,6,7].map(n => `<a href="${root}questions/q${n}" ${current === `q${n}` ? 'aria-current="page"' : ''}>Q${n} · ${['','Geography','Per capita','Opening years','Charging levels','Networks','Income','Closer look'][n]}</a>`).join('')}</nav>`;
}
