# Q6: poster text and figure

Owner: Yaxi Wang (yw10340). Component for the group poster, not a finished poster. The figure is generated from the frozen county table (`src/data/q6_counties.csv`) by `scripts/export_q6_poster.js`.

## Figure

[`figures/q6_poster.svg`](figures/q6_poster.svg) / [PNG](figures/q6_poster.png): county income vs ports per 100,000 residents, with the median of each income quarter and three stat cards. Prefer the SVG for printing; the PNG is 4800 px wide (16 in at 300 DPI), RGB.

## Q6: Does charging follow income?

**Finding.** Higher-income counties have more public charging ports per resident. From the lowest to the highest income quarter of counties, the median rate grows from 12.9 to 48.6 ports per 100,000 residents, and the share of counties with no station falls from 38.8% to 11.6%. The median nonmetro county has no DC fast port (metro: 15.2).

**Keep with the figure.** Each mark is a county (3,142); circles are metro (RUCC 1–3), triangles nonmetro (RUCC 4–9). Square-root y scale. Nonmetro counties also have lower income ($61,240 vs $74,983), so the two gaps overlap. Association, not cause.

**Recommendation.** Low-income and nonmetro counties have the least charging, especially fast charging; look there first, after checking EV ownership and travel demand.

## Source and AI notice

**Source line.** AFDC snapshot 2026-10-30; ACS 2020–2024 five-year estimates; USDA RUCC 2023.

**AI notice.** AI helped with the Q6 code (Codex) and with the poster figure script and this text (Claude Opus 5.5). Details: M4 report, “AI-use statement (Yaxi Wang, Q4–Q6)”.

Regenerate the figure with `node scripts/export_q6_poster.js` (needs Google Chrome; set `CHROME_PATH` if it is elsewhere).
