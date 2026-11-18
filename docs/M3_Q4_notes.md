# Milestone 3 — Q4 implementation notes (development draft)

Team 9: GG BOND — Zihang Yu (zy3493), Zhangzhuoyue Shi (zs3699), Yaxi Wang (yw10340).

This project explores the distribution and characteristics of public EV charging infrastructure across the United States. This section documents Yaxi Wang's Q4 implementation; it is not a completed all-question M3 submission. The original M2 report and sketches remain unchanged.

## Question and visualization

Which states have a higher share of Level 2 ports, and which have relatively little DC fast supply per resident?

Run `npm ci` then `npm run dev` from the repository root. Open `/questions/q4` at the localhost URL printed by Observable Framework. The page contains the D3 visualization, interaction controls and concise data notes. The question, methods and interpretation are documented in this report.

- Page and explanatory text: [`../src/questions/q4.md`](../src/questions/q4.md).
- D3 source: [`../src/components/q4.js`](../src/components/q4.js).
- Styling: [`../src/style.css`](../src/style.css).
- Original sketch: [`../sketches/05_q4.png`](../sketches/05_q4.png).

The choropleth uses D3's Albers USA projection with Alaska/Hawaii insets. DC is accessible through a separate button. A metric toggle updates map colors and legend; selecting a state updates the numeric profile and charging-level bar. Hover/focus exposes a state's metric, and Enter/Space selects a focused state. The dropdown provides an alternative to clicking small polygons.

Darker green indicates higher values within each measure. The two metrics have different units and legends; their colors should not be compared as if they were the same quantity. DC fast supply uses fixed bins 0–10, >10–20, >20–30, >30–40, >40–50 and >50. Level 2 share uses 0–50%, >50–60%, >60–70%, >70–80%, >80–90% and >90–100%. These Level 2 intervals make the prototype's previously unspecified bins explicit.

New York has a high Level 2 share (83.7%) and 16.8 DC fast ports per 100,000 residents. Louisiana's 49.6% DC fast share coexists with a low rate of 9.1 per 100,000 residents. The visualization helps distinguish composition from supply relative to population; it does not measure utilization, travel demand or charging reliability.

## Calculation methods

DC fast supply = DC fast ports / state population × 100,000. Level 2 share = Level 2 ports / total ports. Both are calculated from counts before display rounding. The Level 2 map uses fixed percentage bins; the DC fast map uses the fixed rate bins described above.

## Data and provenance

`src/data/state_summary.csv` is an unchanged copy of the team's `data/processed/state_summary.csv`, AFDC snapshot 2026-10-30 and ACS 2020–2024 population. No new AFDC download was performed. Rates and shares are computed from counts, before display rounding. Level 1 shares below 0.1% are labeled `<0.1%` rather than zero.

California has an incomplete port-count flag. It stays gray under both metrics; recorded counts are explicitly subtotals and its rates/shares are withheld. Missing data and a true zero remain distinct. A zero total would make shares unavailable.

`src/data/states.geojson` reuses the existing local M2 map geometry (`Q4_Q6_sketches_v2/states.geojson`). Its accompanying README identifies Census 2024 1:20m state boundaries as the source. The file was checked for 51 unique matching state/DC codes; the original shapefile-to-GeoJSON conversion was not rerun in this step. Original boundary download: https://www2.census.gov/geo/tiger/GENZ2024/shp/cb_2024_us_state_20m.zip . Dataset access for the shared processing pipeline remains in the root README.

If the processed snapshot is deliberately changed later, update `src/data/state_summary.csv` and the displayed snapshot date together. Do not relabel the old numbers as a newer snapshot.

## Verification status

- `npm test`: four tests passed, covering all 51 joins/count sums, NY values, California suppression, missing vs zero, bin boundaries, and metric/state/dropdown/keyboard/DC updates in a simulated DOM.
- `npm run build`: passed, producing the static site in `dist/`.
- M2 report and sketch files were compared byte-for-byte against the supplied download.
- Automated live-browser inspection could not initialize because the local Codex sandbox rejects a configured writable path containing a symlink. Simulated-DOM tests do not establish visual layout quality in a real browser. Review desktop and narrow-screen appearance in the opened preview before submission.
- The npm dependency audit reports inherited Framework toolchain advisories. This draft starts its preview on loopback only. Dependency remediation and public deployment are not completed in this step.
