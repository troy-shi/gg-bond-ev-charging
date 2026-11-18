# Milestone 3 — Q5 implementation notes (development draft)

Team 9: GG BOND — Zihang Yu (zy3493), Zhangzhuoyue Shi (zs3699), Yaxi Wang (yw10340).

## Question

Which networks have the most recorded stations in a selected state, and which connector types are listed at those stations?

## Run and source

From the repository root, run `npm ci` and `npm run dev`. Open `/questions/q5` at the local address printed by Observable Framework. The project homepage links to Q4, Q5 and Q6; Q4 now lives at `/questions/q4`.

- [Q5 page](../src/questions/q5.md)
- [D3 visualization](../src/components/q5.js)
- [Grouping and data logic](../src/components/q5-data.js)
- [Data preparation script](../scripts/build_q5_data.js)
- [Original M2 sketch](../sketches/06_q5.png)

## Visualization and interpretation

The initial selection is New York, matching the supplied sketch. The selector includes United States (all), the 50 states and DC. Horizontal bars show distinct station counts; aligned heatmap cells show connector presence among stations with known connector information. The connector columns are CCS1, CHAdeMO, J1772, NACS and Other. Percentages are printed in each cell and use a fixed green 0–100% scale. The bar axis starts at zero and rescales when the selected area changes.

The largest ten network categories are shown, followed by an aggregated All other networks row when a remainder exists. Non-Networked uses a gray bar and stays separate; if it is outside the top ten, it gets an additional row and is excluded from the remainder. Areas with fewer than ten categories show all categories without an empty remainder row. Equal station counts are ordered by network name.

Hovering a cell reveals its numerator and denominator next to the pointer; the tooltip moves and flips at panel edges. Keyboard focus exposes the same information. On narrow screens the chart scrolls horizontally so labels remain readable. No network sorting controls or pinned comparison panel are included in this version, matching the revised top-ten sketch.

In New York, ChargePoint Network has 2,614 stations: 92.3% list J1772 and 1.8% list NACS among stations with known connector information. Tesla Destination has 413 stations, all listing NACS; 77 of those also list J1772 (18.6%). These percentages describe listed equipment, not charging-port counts, service reliability or guaranteed access for every vehicle.

## Processing and definitions

The committed runtime file `src/data/q5_networks.json` is generated from the existing `data/processed/stations_clean.csv`. Run `npm run data:q5` to regenerate it from the same snapshot. The preparation script reconciles counts and denominators against the team's `network_connector_summary.csv`; the four main connector numerators are also checked against that table. No raw data is downloaded in this step. The page only loads the small aggregate file, not the station-level table.

Each unique station ID counts once in its network, once in its state and once in the national view. A station with at least one listed connector contributes to the denominator. A station can contribute to multiple main connector numerators, so row percentages can exceed 100%. Other counts the union of stations listing any connector outside the four main types, never the sum of minor-connector counts. Duplicate station IDs cause the preparation script to fail rather than silently inflate totals.

For All other networks, numerators and denominators are summed before computing percentages. A zero known-station denominator yields n/a; a positive denominator with zero listed connectors yields 0.0%. Network names, including Tesla and Tesla Destination, are kept separate. Missing connector information is reported by selected geography: 0 stations for New York and 3 nationwide in this snapshot.

Source: AFDC 2026-10-30 snapshot, already processed by the team. Dataset access and original processing steps remain documented in the repository README and M2 report. The two Q5 code modules, page and data-preparation script use JavaScript/D3.

## Verification

- 52 areas (50 states + DC + national) generated; 13,200 existing processed rows reconciled.
- National total: 83,666 distinct station IDs. Each state's station total matches `state_summary.csv`.
- All New York displayed rows, including the 627-station remainder and its connector counts, match the supplied sketch.
- Twelve automated checks pass across Q4, Q5 and Q6, including missing-vs-zero values, station union, weighted remainder, selector changes in every area, and tooltip movement/edge handling in a simulated DOM.
- Static build succeeds for the overview, Q4, Q5 and Q6 pages, with fifteen internal links validated.
- Q5 verification above uses a simulated DOM and a static build. The independent Chrome interaction checks subsequently performed for Q6 do not constitute a full real-browser Q5 regression check.

This is the Q5 section draft, not the completed team-wide M3 report.
