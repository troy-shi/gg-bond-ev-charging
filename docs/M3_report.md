# Public EV Charging Infrastructure in the United States
## Milestone 3: D3 Visualizations

CS-GY 6313 Information Visualization | Fall 2026 | **Team 9: GG BOND**

| Name | NetID | GitHub | Milestone 3 questions |
|---|---|---|---|
| Zihang Yu | zy3493 | [Zihangyu600](https://github.com/Zihangyu600) | Q1, Q2, Q3 |
| Zhangzhuoyue Shi | zs3699 | [troy-shi](https://github.com/troy-shi) | Intro, Q7 |
| Yaxi Wang | yw10340 | [Wyxx0305](https://github.com/Wyxx0305) | Q4, Q5, Q6 |

**GitHub repository:** https://github.com/troy-shi/gg-bond-ev-charging

**How to run:** see [§2](#2-how-to-access-and-run-the-visualizations).

**AI use:** see the [AI-use statement](#ai-use-statement) below.

**Earlier milestones:** this file is the Milestone 3 record. The Milestone 2 report is unchanged in [`M2_report.md`](M2_report.md), and the M2 sketches remain in [`../sketches/`](../sketches/).

---

## 1. Project introduction

This project is a D3 visual narrative about public electric-vehicle (EV) charging supply in the 50 U.S. states and Washington, DC. It asks where public chargers are, how supply compares with the number of residents, when today's stations were recorded as opening, which charging levels, networks and connectors are available, how supply relates to county income and rurality, and which counties may merit a closer look.

All views use one frozen data snapshot: the U.S. Department of Energy AFDC station list retrieved on **2026-10-30** (public, available electric stations), ACS 2020–2024 five-year population and income estimates, Census 2024 boundary files and USDA Rural-Urban Continuum Codes 2023. Data access, cleaning steps and measure definitions are documented in the repository [README](../README.md) and in §1 of the [M2 report](M2_report.md). In response to the M2 feedback, the README now states that recoding blank port counts to 0 is an assumption, not a documented AFDC convention, and flags the 3 stations where it conflicts with the listed connectors ([Blank port counts](../README.md#blank-port-counts-assumption-and-uncertainty-flag)).

Key terms: a **station** is a physical charging location; a **port** charges one vehicle at a time; **level** is Level 1, Level 2 or DC fast; a **connector** is the plug type (CCS1, CHAdeMO, J1772, NACS).

## 2. How to access and run the visualizations

The visualizations are built with D3 inside [Observable Framework](https://observablehq.com/framework/). Requires Node.js 18+ and npm. Q1–Q3 were additionally verified on Windows with Node 20.12.2 and npm 10.5.0.

```bash
npm ci
npm run dev
```

Then open the page for each question at the local address printed in the terminal (normally `http://127.0.0.1:3000`):

| Question | Page | Owner |
|---|---|---|
| Intro | `/questions/intro` | Zhangzhuoyue Shi |
| Q1 | `/questions/q1` | Zihang Yu |
| Q2 | `/questions/q2` | Zihang Yu |
| Q3 | `/questions/q3` | Zihang Yu |
| Q4 | `/questions/q4` | Yaxi Wang |
| Q5 | `/questions/q5` | Yaxi Wang |
| Q6 | `/questions/q6` | Yaxi Wang |
| Q7 | `/questions/q7` | Zhangzhuoyue Shi |

The root page (`/`) and the navigation bar link to the Intro and Q1–Q7. Each question is a separate page. Browser data is committed in `src/data/`; no AFDC/ACS re-download or API key is needed. Initial install/build may need internet access for npm and Framework dependencies.

Run `npm test` for data and interaction regression checks and `npm run build` for the production build. To regenerate the copied Q1–Q3 browser tables from the frozen snapshot, run `npm run data:q123`. The Q1/Q2 county map reuses `src/data/q6_map_paths.json`.

## 3. Questions and visualizations

### 3.1 Q1. Geographic distribution

*Section owner: Zihang Yu*

**Question.** Where are public charging stations and ports concentrated across states, and what local patterns appear within states?

![Q1 D3 visualization: county proportional-symbol map and aligned state station and port bars](m3_images/q1.png)

**Code.** [`q1.js`](../src/components/q1.js) · page [`q1.md`](../src/questions/q1.md) · shared [data](../src/components/q123-data.js) and [map helpers](../src/components/q123-ui.js).

**What it shows.** County circle area represents total ports (square-root radius), with reference sizes of 100, 1,000 and 10,000. The Albers USA county map includes Alaska and Hawaii as insets. Counties with no stations have no circle; Solano County, CA uses a hollow dashed symbol for incomplete ports. Two aligned bar panels show all 51 states/DC in the same order, sorted by recorded ports, on separately labeled linear axes (0–21,000 stations and 0–70,000 ports). Their rows scroll together while the axes remain visible. Hover details show the county/state and counts by charging level.

**Findings.** The snapshot has 83,666 stations and a recorded national subtotal of 263,062 ports. California contributes 69,630 recorded ports (26.5%); CA, NY, FL, TX and MA together contribute 49.7% of that subtotal. Comparing both bars distinguishes locations from capacity: Massachusetts has 4,617 stations and 11,842 ports, while Texas has 3,867 stations and 13,160 ports. Los Angeles County has 18,829 recorded ports. There are 795 counties with no recorded stations.

**Limits.** California's ports are an incomplete recorded subtotal, marked with a dagger and dashed outline, because one station has no reported port fields. The percentages refer to recorded subtotals, not unreported capacity. State totals use the AFDC state field; county totals use spatial assignment, exclude two unresolved stations and reassign three cross-border stations. Absolute counts do not establish sufficient supply relative to residents or demand.

### 3.2 Q2. Population-adjusted supply

*Section owner: Zihang Yu*

**Question.** How do county rankings differ between total ports and ports per 100,000 residents?

![Q2 D3 visualization: county choropleth, ranked dots and the selected Gilpin County profile](m3_images/q2.png)

**Code.** [`q2.js`](../src/components/q2.js) · page [`q2.md`](../src/questions/q2.md) · shared [data](../src/components/q123-data.js) and [map helpers](../src/components/q123-ui.js).

**What it shows.** Switching between total ports and ports per 100,000 residents updates the county choropleth, legend, ranked-dot positions, county order and axis. Rate mode uses positive intervals (0,10], (10,25], (25,50], (50,100], (100,200], and >200. Count mode uses positive-count quantiles with exact thresholds 4, 8, 17.5, 34 and 103 (upper endpoints exclusive). Hatched counties have no stations; incomplete ports are white with a dashed outline. Dot positions use a square-root scale, with fixed domains 0–18,829 ports and 0–1,700 ports/100,000. Hollow dots flag populations below 10,000.

**Working interaction.** Select a county on the map, on a dot row (click or Enter/Space), or in the county menu. Both views highlight the same county, and the profile shows its ports, population, rate, both ranks and rank change. Map/menu selection scrolls the dot list to the county. Selection persists when switching measures. National ranks are preserved from the processed table before display rounding, on the same 3,143 eligible counties; ties share the lowest numerical rank. Solano County remains selectable but has no ranked dot because its ports are incomplete. Missing income does not exclude De Baca County from Q2.

**Findings.** Los Angeles County has 18,829 ports, ranking #1 by count and #150 per capita. Gilpin County, CO has 99 ports and 5,901 residents: #408 by count and #1 per capita (1,677.68 ports/100,000). Thomas County, NE has two ports and 564 residents, moving from #2,059 to #49. Rank improvement equals count rank minus rate rank. These examples show why raw counts and population remain visible beside the rate.

**Limits.** The denominator measures residents, not EV ownership, highway traffic, visitors or charging demand. It says nothing about reliability, price or waiting time. A high rate in a small county does not establish adequate service. One incomplete county is excluded from both rankings; zero-station counties remain included.

### 3.3 Q3. Recorded opening dates of current stations

*Section owner: Zihang Yu*

**Question.** Among stations present in our snapshot, how many have recorded opening dates in each year since 2015?

![Q3 D3 visualization: station counts by recorded opening year, shared-date segments and partial 2026](m3_images/q3.png)

**Code.** [`q3.js`](../src/components/q3.js) · page [`q3.md`](../src/questions/q3.md) · [annual-group parsing](../src/components/q123-data.js). The input, `src/data/q3_opening_years.csv`, is copied without changing the frozen `opening_year_summary.csv`.

**What it shows.** Twelve annual bars (2015–2026) use a linear station-count axis from 0 to 14,000. Hatched segments show stations on flagged shared dates **within each annual total**, not additional observations. The 2026 bar has a lighter fill, dashed outline and a permanent partial-year label. Side summaries retain the 1,932 stations before 2015 and 0 missing/invalid dates. All 14 groups sum to 83,666 stations. Hovering or focusing a bar shows exact counts, the share of the current snapshot and the flagged count.

**Findings.** Of the 12,990 stations recorded in 2021, 6,694 share 2021-01-27. In 2020, 1,935 of 5,281 share 2020-06-12. Together these two dates account for 8,629 stations (10.3% of the snapshot). Their concentration suggests possible bulk database entries, so the large 2021 bar should not be interpreted as evidence of a simultaneous construction surge. The 2025 group has 12,824 stations; 2026 has 10,115 through October 30 and is a partial year.

**Limits, printed beside the chart.** This is the recorded opening-year distribution of stations still in the current snapshot. Closed stations are absent, and dates can be approximate or reflect database entry. It does not reconstruct historical charging supply. Today's port counts are not assigned to past years, and a partial 2026 is not directly comparable to complete calendar years.

### 3.4 Q4. Charging-level mix and DC fast supply

*Section owner: Yaxi Wang*

**Question.** Which states have a higher share of Level 2 ports, and which have relatively little DC fast supply per resident?

![Q4 D3 visualization: state map of DC fast ports per 100,000 residents with the New York profile selected](m3_images/q4.png)

**Code.** [`src/components/q4.js`](../src/components/q4.js) (D3 map and panel) · page [`src/questions/q4.md`](../src/questions/q4.md)

**What it shows.** A state map colored by **DC fast ports per 100,000 residents**; a switch recolors it by **Level 2 share of ports**. Clicking a state (or choosing it in the dropdown) updates the side panel with its rate, station and port counts, and its Level 1 / Level 2 / DC fast mix.

The view separates *mix* from *supply*: New York has an 83.7% Level 2 share and 16.8 DC fast ports per 100,000 residents, while Louisiana has a large DC fast share (49.6%) but only 9.1 per 100,000. California is gray because its port counts are incomplete. Rates are per resident, so they do not measure use or travel demand.

### 3.5 Q5. Networks and connectors

*Section owner: Yaxi Wang*

**Question.** Which networks have the most recorded stations in a selected state, and which connector types are listed at those stations?

![Q5 D3 visualization: top 10 New York charging networks with connector-share heatmap](m3_images/q5.png)

**Code.** [`src/components/q5.js`](../src/components/q5.js) (D3 chart) · [`q5-data.js`](../src/components/q5-data.js) (grouping) · page [`src/questions/q5.md`](../src/questions/q5.md)

**What it shows.** For the state chosen in the dropdown (default New York), bars show the station count of the **ten largest networks** plus "All other networks", and the aligned heatmap shows the **share of each network's stations that list each connector**. Hovering a bar or cell shows the counts.

In New York, ChargePoint is the largest network (2,614 stations): 92.3% of its stations list J1772 and only 1.8% list NACS, while Tesla stations list NACS at 100%. A station can list several connectors, so a row can exceed 100%, and a listed plug does not guarantee access for every vehicle.

### 3.6 Q6. Income and rural–urban context

*Section owner: Yaxi Wang*

**Question.** How does county income relate to ports per resident, and how do patterns differ between metro and nonmetro counties?

![Q6 D3 visualization: two brushed income-vs-ports scatterplots, linked county map and selection summary](m3_images/q6.png)

**Code.** [`src/components/q6.js`](../src/components/q6.js) (D3 plots, brush, map) · [`q6-data.js`](../src/components/q6-data.js) (selection logic) · page [`src/questions/q6.md`](../src/questions/q6.md)

**What it shows.** Two scatterplots plot each county's median household income against **all ports** and **DC fast ports per 100,000 residents** (metro = green circles, nonmetro = gold triangles). Dragging a box in either plot selects the same counties in both plots and on the **linked map**; a county-type filter narrows the selection, and the summary panel gives the count and median rates.

The default selection (income $60,000–$100,000, 100–400 ports per 100,000) holds 273 counties, 104 metro and 169 nonmetro, with medians of 143.7 total and 61.5 DC fast ports per 100,000. The plots show associations, not causes, and small counties can reach high rates with only a few ports. Two counties without complete data are left out.

### 3.7 Q7. Counties for closer review

*Section owner: Zhangzhuoyue Shi*

**Question.** Which counties combine low total charging supply per resident, low DC fast supply per resident, and lower household income, and how does the selected set change with the cutoffs?

![Q7 D3 visualization: three percentile sliders, selection summary, county map of screening status and the county table](m3_images/q7.png)

**Code.** [`src/components/q7.js`](../src/components/q7.js) (D3 sliders, map, table) · [`q7-data.js`](../src/components/q7-data.js) (cutoffs and selection) · loader [`src/data/q7_counties.csv.js`](../src/data/q7_counties.csv.js) · page [`src/questions/q7.md`](../src/questions/q7.md) · intro [`src/components/intro.js`](../src/components/intro.js), page [`src/questions/intro.md`](../src/questions/intro.md)

**What it shows.** Three sliders set cutoffs for **total ports per 100,000 residents**, **DC fast ports per 100,000** and **median household income**, each labelled with its percentile and actual value. A county is selected when all three hold (`≤`, ties included); percentiles are taken over the fixed set of 3,142 eligible counties. The summary, the county map and the sortable table update together, and clicking a county on the map highlights its table row and the reverse. The map shows four statuses: selected with no stations, selected with some stations (dot), not selected, and not evaluated (dashed outline). Reset returns to the defaults.

At the defaults (30th, 40th and 50th percentiles: 9.4 and 2.4 ports per 100,000 and $65,671) the screen selects 575 counties: 526 have no recorded station, 49 have some, and 501 are nonmetro. Income moves the set most: the 25th percentile selects 336 counties and the 75th selects 775. Income is shown with its ACS 90% margin of error, and the view counts borderline cases: for 187 selected counties the income cutoff lies within that margin, and 150 more meet both rate cutoffs but sit just above the income cutoff within theirs. The cutoffs therefore mark counties to review, not a definitive class, and the permanent caption says the screen does not prove a shortage. Solano, CA (incomplete port counts) and De Baca, NM (no income estimate) are not evaluated. Rates use population point estimates; 130 counties have a nonzero population MOE that is not shown.

The **Intro** page defines station, port, level and connector with national counts and lists the storyline from Q1 to Q7 with the M2 storyboard transitions, each linked to its page.

### AI-use statement

Each member reports their own Milestone 3 AI use: which models were used, where (coding, debugging, writing, proofreading, …), and how the work was divided between the AI and the member.

- **Yaxi Wang** (Q4–Q6):
  - **Models:** Codex (OpenAI) while writing the Q4–Q6 code; Claude (Anthropic), through Claude Code, while organizing the repository and this report.
  - **Coding help (Codex):**
    - **Syntax fixes.** It corrected syntax errors in my JavaScript/D3 code.
    - **Colors.** My chart colors did not match the M2 sketches at first. The AI extracted the colors from the sketches, and I used them for the map bins, the heatmap scale and the metro/nonmetro marks.
    - **Hover tooltips.** I had forgotten how to build hover tooltips in D3. The AI helped me write the pointer-hover code that shows a state's, network's or county's values (Q4–Q6).
    - **Q6 rectangle selection.** It helped me implement dragging a rectangle (`d3.brush`) in the Q6 scatterplots and linking the selected counties to the other plot and the map.
  - **Report help (Claude):** helped me move my three Q4–Q6 pages into separate standalone pages and take the page screenshots. It also merged my earlier Q4–Q6 notes into this M3 report and shortened the text.
  - **My own work:** I chose the questions and designed the views from my M2 sketches, and wrote the main structure of the pages. I also decided what each view shows. I tested every AI suggestion by running the pages, and checked the displayed numbers against the team's processed data. I edited the report text before submission.
- **Zihang Yu** (Q1–Q3): OpenAI Codex (a GPT-6-based coding agent) was used to implement the Milestone 2 designs as D3/Observable Framework pages. It generated the initial JavaScript components, shared map/data helpers, copied-data preparation script, navigation, CSS and regression tests, and drafted the English descriptions in §3.1–§3.3 and the README run instructions. It also operated automated tests and a local Edge browser to check county joins, published rank examples, zero versus incomplete counties, measure switching, linked selection and small-screen layouts, and to capture screenshots. The questions, frozen dataset and initial visualization specifications came from the team's existing repository.
- **Zhangzhuoyue Shi** (Intro, Q7):
  - **Tool and models.** Claude Code (Anthropic). Claude Opus 5.5 coordinated the work and reviewed it. Claude Sonnet 5.5 and Claude Haiku 5.5 sub-agents wrote the D3 code, the tests, the CSS, the page markup and the draft of this section. Each change was checked by a separate AI review pass.
  - **Sketch.** For the M2 Q7 sketch, Claude suggested the design, wrote the sketch specification and generated a reference layout; I drew the final sketch in Excalidraw (M2 report §8). The D3 view follows that sketch and the M2 §3.7 specification.
  - **What I did.** I decided the scope (the intro, the transitions between questions, and Q7), chose to build inside the team's Observable Framework site, and set the constraints: no duplicated code, text or data, and a clean repository. After reading the M2 feedback I asked for the income margin of error and the borderline counts to be added. I approved the design and the plan, checked the pages in the browser, and confirmed this write-up.
  - **Estimated split.** Nearly all code was generated by AI. The text of §3.7 and this statement was drafted by AI from my instructions; I reviewed it, asked for changes, and confirmed the final wording. I took part throughout: I reviewed the generated code and pages, asked for corrections where something was wrong or missing, and checked each result before accepting it. My part was choosing the scope and the build approach, setting the constraints, approving the design and plan, checking the pages in the browser, and confirming this write-up.

The Milestone 2 AI-use statement is unchanged in §8 of the [M2 report](M2_report.md#8-ai-use-statement).

### Validation of the Q1–Q3 first draft

The Q1–Q3 addition passed `npm test` (17 tests across Q1–Q6) and `npm run build` (seven pages). Tests reconcile the 3,144 county geometries, 3,143 Q2-eligible counties, frozen source copies and opening-year total. Real browser checks in local Microsoft Edge exercised map selection, metric switching with selection preserved, county-menu selection, incomplete and zero-station counties, automatic scrolling to the selected dot, and keyboard access to Q3 tooltips. Q1–Q3 were checked at widths 390, 768 and 1440 pixels, and Q4–Q6 were smoke-tested after adding shared navigation. The images are screenshots of running D3 pages, not Milestone 2 sketches.
