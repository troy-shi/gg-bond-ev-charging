# Q1–Q3: poster text and reusable figures

Owner: Zihang Yu (zy3493). These are components for a teammate's group poster, not a finished poster. Figures are exported from the same D3 components and frozen tables as the dashboard. The rank-example table is a selected-example graphic generated with D3; the live view still ranks all eligible counties.

## Problem and motivation

Public EV charging counts can conceal differences between locations, capacity, population-adjusted supply and recorded station dates. We compare these views without treating a resident-based rate as charging demand or a current snapshot as complete history.

## Q1: Half the recorded ports are in five states

**Copy-ready finding.** California, New York, Florida, Texas and Massachusetts account for 49.7% of recorded public charging ports. California alone contributes 26.5%. Massachusetts has more charging locations than Texas but fewer ports, showing why stations and ports should be compared separately.

**Figure choices.** [County port symbols: SVG](../../final/figures/q1_county_ports.svg) / [PNG](../../final/figures/q1_county_ports.png); [top-ten-state excerpt: SVG](../../final/figures/q1_state_top10.svg) / [PNG](../../final/figures/q1_state_top10.png).

**Keep with the figure.** Circle area = recorded ports. California and the national port sum are recorded subtotals because one station has incomplete counts. The state excerpt shows only the top 10; all 51 state/DC rows are in the live dashboard. No recorded stations does not establish no private or neighboring supply.

## Q2: The denominator changes the ranking

**Copy-ready finding.** Los Angeles County ranks #1 by port count and #150 per 100,000 residents. Gilpin County has 99 ports and 5,901 residents, moving from #408 to #1; Thomas County has only two ports and 564 residents, moving from #2,059 to #49. A high rate can reflect a small denominator, so retain counts and population beside rates.

**Figure choices.** [County rates: SVG](../../final/figures/q2_county_rates.svg) / [PNG](../../final/figures/q2_county_rates.png); [three rank examples: SVG](../../final/figures/q2_rank_examples.svg) / [PNG](../../final/figures/q2_rank_examples.png).

**Keep with the figure.** Rates use residents, not EVs, traffic or charging demand. Both rankings use 3,143 eligible counties; incomplete Solano County is not ranked, while zero-station counties remain. The new population-MOE profile shows sensitivity of the rate only, not uncertainty intervals for ranks.

## Q3: A recorded-date peak is not a construction history

**Copy-ready finding.** Of the 12,990 current stations recorded as opening in 2021, 6,694 share one date. Another 1,935 share one date in 2020. Together these dates account for 10.3% of the snapshot and suggest possible bulk entries. The 2026 bar is partial through October 30.

**Figure choices.** [Recorded opening years: SVG](../../final/figures/q3_opening_years.svg) / [PNG](../../final/figures/q3_opening_years.png).

**Keep with the figure.** Hatched segments are already included in annual totals. Closed stations are absent and recorded dates can be approximate; this chart does not reconstruct historical capacity. Before-2015 and missing/invalid groups remain visible in the figure.

## Conclusions and recommendations

Compare locations and ports together. Pair population-adjusted rates with their numerators and denominators, especially for small counties. Check EV ownership, travel patterns, neighboring chargers and operational conditions before making adequacy or investment claims. Verify date provenance before treating recorded opening years as evidence of historical expansion.

## Source and AI disclosure for the poster

**Source line.** AFDC public/available station snapshot 2026-10-30; ACS 2020–2024 five-year population; Census 2024 boundaries. 50 states plus DC. Port totals include the documented blank-to-zero assumption; see the repository README for flagged records.

**Copy-ready AI notice.** OpenAI Codex assisted with the Q1–Q3 D3 code, exported figures and proposed captions. Detailed scope and human/project inputs: repository M4 report, “AI-use statement (Zihang Yu, Q1–Q3)”. The final poster's assembler should add any further AI use in its layout or text.

Repository: https://github.com/troy-shi/gg-bond-ev-charging

## Export and print notes

Use SVG for scaling when supported. The PNGs are 2400 pixels wide: at 300 DPI each supports an 8-inch-wide placement. Do not enlarge a PNG beyond that size at 300 DPI; use its SVG instead. These assets are RGB exports, not a CMYK proof. The teammate/printer producing the full poster should handle CMYK conversion, overall size (no more than 36 × 24 in) and rigid mounting.

Regenerate metrics and SVGs with `npm run export:q123`. Optional raster export requires Playwright (not needed to run the dashboard): `npm install --no-save --package-lock=false playwright`, `npx playwright install chromium`, then `node scripts/rasterize_q123.mjs`. If using an installed compatible browser, set `CHROMIUM_PATH` to its executable. Rasterization uses a fresh browser context, not a saved user profile.
