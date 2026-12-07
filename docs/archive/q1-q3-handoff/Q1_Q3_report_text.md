# Final report contribution: Q1–Q3

Owner: Zihang Yu (zy3493), Team 9: GG BOND.

## Q1. Geographic distribution

**Question.** Where are public charging stations and ports concentrated across states, and what local patterns appear within states?

**D3 visualization.** Page [`/questions/q1`](../../../src/questions/q1.md) · code [`q1.js`](../../../src/components/q1.js) · shared [data helpers](../../../src/components/q123-data.js) and [map helpers](../../../src/components/q123-ui.js).

![Q1 final D3 page: county port symbols and aligned state station/port bars](../../final/screenshots/q1.png)

**What it shows.** Circle area represents each county's recorded total ports, with reference sizes of 100, 1,000 and 10,000. The map uses real Census county geometry in Albers USA with Alaska and Hawaii as insets. Counties with no recorded station have no circle; Solano County, CA has a hollow dashed symbol for incomplete ports. Two aligned bar panels show stations and ports in the same state order, with separate fixed linear axes and hover details. All 50 states and DC are included.

**Answer.** Recorded supply is concentrated: California has 69,630 ports, 26.5% of the recorded national subtotal; California, New York, Florida, Texas and Massachusetts together hold 49.7%. Los Angeles County has 18,829 recorded ports. Locations and capacity differ: Massachusetts has 4,617 stations versus Texas's 3,867, but fewer ports (11,842 versus 13,160). There are 795 counties with no stations recorded.

**Limits.** The national 263,062 ports and California count are recorded subtotals because one station lacks all port counts. County and state totals use different geographic assignments: two unresolved stations remain in state totals but not county aggregates; three cross-border stations follow the spatial join at county level. Recoding a blank level count to zero is the team's assumption; three connector/count conflicts are flagged in the pipeline. Counts do not establish adequate supply relative to demand.

## Q2. Population-adjusted supply

**Question.** How do county rankings differ between total ports and ports per 100,000 residents?

**D3 visualization.** Page [`/questions/q2`](../../../src/questions/q2.md) · code [`q2.js`](../../../src/components/q2.js) · ranking, colors and population sensitivity [`q123-data.js`](../../../src/components/q123-data.js).

![Q2 final D3 page: linked county choropleth, ranked dots and county details](../../final/screenshots/q2.png)

**What it shows.** The measure switch updates the map, legend, square-root dot-plot axis and county order while preserving the selected county. Clicking the map/dots or using the county menu updates both highlights and the detail panel. The ranking contains the same 3,143 eligible counties in both modes; committed national ranks preserve ties before display rounding. Hollow dots flag populations below 10,000. Hatched counties have no recorded station; the incomplete county is selectable but has no rank.

**Answer.** Los Angeles County is #1 by count (18,829 ports), but #150 per capita (191.96 ports/100,000). Gilpin County, CO has 99 ports and 5,901 residents: #408 by count and #1 per capita (1,677.68). Thomas County, NE has two ports and 564 residents: #2,059 by count and #49 per capita (354.61). Population adjustment therefore changes which places appear well supplied; the numerator and denominator must remain visible together.

**Population uncertainty added for the final iteration.** Of the 3,144 county rows, 130 have a nonzero published ACS population margin of error. For selected eligible counties with positive MOE, the profile now shows population ± the published 90% MOE and a population-only rate range, holding ports fixed: `100000 × ports / (population + MOE)` to `100000 × ports / (population - MOE)`. A nonpositive lower denominator has no finite upper rate. For Denali Borough, AK, 18 ports and 1,969 ± 81 residents imply a rate range of 878.05–953.39 versus a point estimate of 914.17. Rankings continue to use population point estimates; the range is not a confidence interval for ranks or charging demand.

**Limits.** The rate describes residents, not EV ownership, highway traffic, visitors, use or operating conditions. Small counties can have high rates from very few ports. The population-only range excludes port-count uncertainty; a zero published MOE does not establish absence of all uncertainty. Solano County is excluded because ports are incomplete; De Baca County remains eligible because income is not needed for Q2.

## Q3. Recorded opening years of current stations

**Question.** Among stations present in our snapshot, how many have recorded opening dates in each year since 2015?

**D3 visualization.** Page [`/questions/q3`](../../../src/questions/q3.md) · code [`q3.js`](../../../src/components/q3.js) · input [`opening_year_summary.csv`](../../../data/processed/opening_year_summary.csv).

![Q3 final D3 page: annual recorded opening counts, flagged shared dates and partial 2026](../../final/screenshots/q3.png)

**What it shows.** Annual bars cover 2015–2026 on a linear station-count axis. Hatched segments are part of annual totals and identify dates shared by at least 500 stations. The lighter, dashed 2026 bar is explicitly partial through October 30. Summaries retain 1,932 stations recorded before 2015 and zero missing/invalid dates, so all 14 groups reconcile to 83,666. Hover or keyboard focus exposes counts and shares.

**Answer.** The 2021 group has 12,990 stations, but 6,694 share January 27. In 2020, 1,935 of 5,281 share June 12. Together the two dates account for 8,629 stations (10.3% of the current snapshot), suggesting possible bulk database entries. The 2021 peak should therefore not be read as evidence of a construction surge. The 2025 group has 12,824 stations, while 2026 has 10,115 through October 30 and is not a complete calendar year.

**Limits.** These are recorded dates for stations still present in a current snapshot. Closed stations are absent and dates may be approximate or reflect database entry; bulk entry is a plausible interpretation, not a proven cause. The plot does not reconstruct historical supply, and current port counts are not assigned to past opening years.

### AI-use statement (Zihang Yu, Q1–Q3)

- **Models and purposes:** OpenAI Codex (a GPT-6-based coding agent) assisted with the Q1–Q3 sketches/prose in M2, the D3 implementation and M3 report, and the final changes for these questions. In this final iteration it was used for coding, data checks, figure/PDF generation and English writing.
- **AI-generated or assisted segments:** the initial Q1–Q3 component code and shared helpers; final page takeaways and limitations; the Q2 population-MOE range and tests; the final Q1–Q3 report sections; the metric/export/PDF scripts; the five D3-derived poster figures and proposed poster captions; and this disclosure. The assistant ran automated checks and browser QA and captured the screenshots.
- **Human/project inputs:** the assignment, question ownership, the existing team research questions, frozen dataset, M2 specifications and established site design came from the project. Zihang requested the scope and revisions, including keeping AI disclosure under a small heading and supplying only Q1–Q3 for teammate integration. The assistant's tests do not imply that Zihang has independently checked every result; any subsequent personal review or edits should be reflected in the final team disclosure.
- **Work split:** the new implementation and first prose draft were substantially AI-generated. No measured percentage is available. The integrated group PDF and poster will be assembled by a teammate; this contribution supplies figures and text for those artifacts, not the final poster layout. Poster use of these supplied figures/captions should cite this disclosure.

