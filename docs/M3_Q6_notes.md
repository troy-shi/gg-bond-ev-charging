# Milestone 3 — Q6 implementation notes (development draft)

Team 9: GG BOND — Zihang Yu (zy3493), Zhangzhuoyue Shi (zs3699), Yaxi Wang (yw10340).

## Question

How does county income relate to ports per resident, and how do patterns differ between metro and nonmetro counties?

## Run and source

Run `npm ci` and `npm run dev` from the repository root. Open `/questions/q6` at the local address printed by Observable Framework. Q4, Q5 and Q6 are separate pages; there is no project homepage yet.

- [Q6 page](../src/questions/q6.md)
- [D3 visualization](../src/components/q6.js)
- [Eligibility, selection and summary logic](../src/components/q6-data.js)
- [County table export](../scripts/build_q6_data.js)
- [Original M2 sketch](../sketches/07_q6.png)

## Visualization and interactions

Two large scatterplots compare median household income with total public charging ports and DC fast ports per 100,000 residents. Each point is a county. Both plots use a fixed linear income domain of $20,000–$190,000 (2024 USD) and a fixed square-root rate domain of 0–1,700. These axes stay unchanged during filtering and brushing. Metro counties use green circles; nonmetro counties use gold triangles. Counties with zero ports remain on the baseline.

The initial example reproduces the sketch: income $60,000–$100,000 and total ports/100k 100–400 selects 273 counties, comprising 104 metro and 169 nonmetro counties. Their median total rate is 143.7 and their median DC fast rate rounds to 61.5. These are county medians, not population-weighted averages or national rates.

Dragging a rectangle in either plot replaces the brush in the other plot. The county-type selector intersects the current brush. All three views use the same selected FIPS IDs; counties outside the selection fade. The smaller map below locates the selection, with Alaska and Hawaii as insets. Its two excluded counties remain separately gray. The summary shows the selection size, type counts, brush ranges, and medians. An empty selection shows a count of zero and unavailable medians, rather than misleading zeros. Reset clears the brush and restores the All type filter; Escape clears the brush while preserving the type filter.

Hovering a point or county shows its name, state, population, metro classification, RUCC, income and ACS margin of error, and port counts/rates. The tooltip follows the pointer and flips at the dashboard edges. Hover outlines identify the same county in both plots and the map. Missing-income or incomplete-port counties can be inspected on the map but never enter the scatterplot selection. On narrow screens the scatterplot panels stack vertically.

## Data and interpretation

Sources are the team's processed AFDC snapshot dated 2026-10-30, ACS 2020–2024 five-year estimates, and USDA RUCC 2023. `src/data/q6_counties.csv` is a column subset of the existing `data/processed/county_summary.csv`, preserving its rates and missing values. Run `npm run data:q6` to reproduce this export. No new raw-data download or estimation is performed here.

Eligibility requires published income, positive population, complete port counts, finite rates, and a metro classification. Of 3,144 counties, 3,142 are eligible: 1,185 metro and 1,957 nonmetro. RUCC 1–3 maps to Metro and 4–9 to Nonmetro. Solano County, CA (06095) is excluded for incomplete ports; De Baca County, NM (35011) is excluded for unavailable income. Empty numeric fields remain missing, not zero.

`src/data/q6_map_paths.json` reuses the already projected county and state rings from the supplied final Q6 sketch (`Q6_linked_map_focus/map_paths.json`). It contains 3,144 county geometries and 51 state/DC geometries with Alaska/Hawaii insets. County FIPS coverage was checked against the processed table. D3 renders the existing projected rings as SVG paths; the upstream geographic conversion was not rerun in this implementation.

The scatterplots describe associations, not causal effects. Port rates measure recorded supply relative to resident population; they do not measure utilization, EV ownership, reliability or visitor demand. Small counties can have high rates with few ports. ACS margins of error matter when comparing incomes.

## Verification

- Twelve automated tests pass across Q4, Q5 and Q6.
- Q6 checks cover all county/geometry IDs, the two exclusions, missing versus zero, RUCC groups, shared domains, the 273-county default selection and its medians.
- Simulated mouse events exercise the actual D3 brush in both plots, type filtering, clearing the other brush, empty selections, reset, identical selected IDs across all three views, fixed axes, and tooltip positioning and linked hover.
- Static build succeeds for four pages with fifteen links validated; the local Q6 route responds successfully.
- An independent headless Chrome check verified the live Q6 page: the type filter changed 273 to 104; reset restored 3,142; moving the default brush changed the selection to 35; brushing the DC plot selected 1,368 identical county IDs in both plots and the map. No page errors were reported. A full-page screenshot was inspected. The in-app browser automation connection was unavailable; touch behavior was not tested.

This is the Q6 section draft for later incorporation into the team M3 report, not a completed team-wide submission.
