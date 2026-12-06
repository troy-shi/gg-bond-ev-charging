# Milestone 4_report

Team 9: GG BOND. This file holds Yaxi Wang's Milestone 4 sections for Q4–Q6 and Zhangzhuoyue Shi's sections for the Intro and Q7, to be merged into the team's Milestone 4 report. The Milestone 3 record in [`M3_report.md`](M3_report.md) is unchanged.

**Run:** `npm ci` then `npm run dev` from the repository root, and open `/questions/intro`, `/questions/q4`, `/questions/q5`, `/questions/q6` and `/questions/q7` at the printed local address. See the [README](../README.md#how-to-run-the-d3-visualizations-milestone-3).

**AI use:** see the AI-use statements of [Yaxi Wang](#ai-use-statement-yaxi-wang-q4q6) and [Zhangzhuoyue Shi](#ai-use-statement-zhangzhuoyue-shi-intro-and-q7) at the end of this file.

---

## Intro. How to read the project

**Purpose.** The Intro page defines the four terms every later chart relies on and sets out the storyline, so readers know what is being counted before they compare places.

**D3 visualization.** Page [`/questions/intro`](../src/questions/intro.md) · code [`intro.js`](../src/components/intro.js).

**What it shows.** Four linked boxes, station → port → charging level → connector, each with a one-line definition and the national figure from the processed tables: 83,666 stations and 263,062 ports; a bar splits the ports into Level 1 (0.3%), Level 2 (69.5%) and DC fast (30.2%); the connector box counts stations by listed plug, led by J1772 (66,205 stations). A note says that California's port count is a subtotal and that connectors are counted by station, so one station can appear under several plugs. Below, a numbered storyline lists Q1–Q7, each linked to its page, with the transition sentence from the M2 storyboard that leads into the next question.

## Q4. Charging-level mix and DC fast supply

**Question.** Which states have a higher share of Level 2 ports, and which have relatively little DC fast supply per resident?

**D3 visualization.** Page [`/questions/q4`](../src/questions/q4.md) · code [`q4.js`](../src/components/q4.js).

**What it shows.** A state choropleth (Albers USA, Alaska and Hawaii as insets) colored by one of two measures, chosen with a switch: **DC fast ports per 100,000 residents** (bins 0–10 … >50) or **Level 2 share of recorded ports** (bins 0–50% … >90%). Each measure has its own legend title and bins. Clicking a state, choosing it in the dropdown, or the DC button selects it; the side panel then shows the current measure as its headline, the station and port counts, the population, and a Level 1 / Level 2 / DC fast bar. California is gray because one station has no port counts, so its rates and shares are withheld and only subtotals are shown.

**Answer.** Level 2 dominates in the Northeast: DC (93.5%), Connecticut (84.3%), New York (83.7%) and Massachusetts (83.2%) have the highest Level 2 shares; Oklahoma (38.4%), Wyoming (44.7%) and Montana (45.5%) the lowest. DC fast supply per resident is lowest in Louisiana (9.1 per 100,000), Arkansas (9.9), DC (10.1) and Kentucky (10.4), against a state median of 18.4; Vermont (52.1), Nevada (40.3) and Wyoming (34.5) are highest. The two measures answer different questions: Louisiana has a high DC fast *share* (49.6%) but one of the lowest DC fast *rates*, while New York combines a high Level 2 share with a below-median DC fast rate (16.8). Eleven jurisdictions are above the median Level 2 share and below the median DC fast rate: NY, NC, MI, OH, MO, TN, KS, AR, DC, HI and RI.

**Limits.** Rates count residents, not EVs, visitors or highway traffic, so a low rate does not by itself mean unmet demand. Shares describe recorded ports, not use, price or reliability.

## Q5. Networks and connectors

**Question.** Which networks have the most recorded stations in a selected state, and which connector types are listed at those stations?

**D3 visualization.** Page [`/questions/q5`](../src/questions/q5.md) · code [`q5.js`](../src/components/q5.js), grouping [`q5-data.js`](../src/components/q5-data.js).

**What it shows.** For the area chosen in the dropdown (the United States or any state; New York by default), bars give the station count of the ten largest networks plus "All other networks". The aligned heatmap gives, for each network, the share of its stations with known connector information that list CCS1, CHAdeMO, J1772, NACS or another connector. The legend names this denominator, and the tooltip on each cell gives "x of y stations". A station can list several connectors, so a row can add up to more than 100%. Gray cells mean no known connector information.

**Answer.** Nationally, ChargePoint is by far the largest network (48,938 stations), and its stations are overwhelmingly J1772 (90.8%) with few NACS listings (2.8%). Tesla and Tesla Destination stations list NACS at 100%. In New York, ChargePoint leads with 2,614 stations (92.3% J1772, 1.8% NACS). The largest networks therefore differ mainly in plug type: J1772 for most Level 2 networks, NACS for Tesla, CCS1 and CHAdeMO for DC fast networks.

**Limits.** Percentages are of stations, not ports. A listed plug does not guarantee that every vehicle can use the station (adapters, access rules, payment).

## Q6. Income and rural–urban context

**Question.** How does county income relate to ports per resident, and how do patterns differ between metro and nonmetro counties?

**D3 visualization.** Page [`/questions/q6`](../src/questions/q6.md) · code [`q6.js`](../src/components/q6.js), selection logic [`q6-data.js`](../src/components/q6-data.js).

**What it shows.** Two scatterplots share the same axes: median household income (x) against **all ports** and **DC fast ports per 100,000 residents** (y, square-root scale, labelled under each title). Metro counties are green circles and nonmetro counties gold triangles. Dragging a box in either plot selects the same counties in both plots and on the county map; a county-type filter narrows the selection; Reset or Escape clears it. Brushing never changes the axes. The summary gives the count, metro/nonmetro split and median rates. Hovering a point or county shows its raw counts, rates and income with its ACS margin of error.

**Answer.** Supply per resident rises with income. Split into income quartiles over the 3,142 eligible counties, the median total rate grows from 12.9 to 23.1, 34.0 and 48.6 ports per 100,000, and the share of counties with no station falls from 38.8% to 11.6%. Nonmetro counties have lower supply: median 20.9 total and 0 DC fast ports per 100,000 (33.9% have no station), against 38.4 and 15.2 in metro counties (11.1%). Part of this gap overlaps with income, since the nonmetro median income is $61,240 against $74,983 for metro counties. The default selection ($60,000–$100,000 and 100–400 ports per 100,000) holds 273 counties, 104 metro and 169 nonmetro.

**Limits.** These are associations, not causes. Small counties can reach high rates with a few ports. Solano, CA (incomplete ports) and De Baca, NM (no income estimate) are excluded.

## Q7. Counties for closer review

**Question.** Which counties combine low total charging supply per resident, low DC fast supply per resident, and lower household income, and how does the selected set change with the cutoffs?

**D3 visualization.** Page [`/questions/q7`](../src/questions/q7.md) · code [`q7.js`](../src/components/q7.js), cutoffs and selection [`q7-data.js`](../src/components/q7-data.js), data loader [`q7_counties.csv.js`](../src/data/q7_counties.csv.js).

**What it shows.** Three sliders set the cutoffs for total ports per 100,000 residents, DC fast ports per 100,000 (both 25th–60th percentile) and median household income (25th–75th), each labelled with its percentile and actual value. A county is selected when all three hold (`≤`, ties included); percentiles are taken over the fixed set of 3,142 eligible counties. The summary gives the count, the split between selected counties with no station and with some, the metro/nonmetro split and the change from the default. The county map shows four statuses (selected with no station, selected with some stations as a dot, not selected, and not evaluated with a dashed outline) and is linked to a sortable table: clicking a county highlights its row and the reverse. Income is shown with its ACS 90% margin of error, and counties whose margin contains the income cutoff are marked "near cutoff". Reset returns to the defaults, and a permanent caption says the screen does not prove a shortage.

**Answer.** At the defaults (30th, 40th and 50th percentiles: 9.4 and 2.4 ports per 100,000 and $65,671) the screen selects 575 counties in 35 states. Counties with no charging drive the result: 526 of the 575 have no recorded station, which is every zero-station county with income at or below the cutoff (795 eligible counties have no station). The other 49 have very little (median 1 station, 7.1 ports per 100,000). The selected counties are small and rural: 501 are nonmetro, a quarter (25.6%) of all nonmetro counties against 6.2% of metro counties; their median population is 10,115 against 25,961 for all eligible counties, and together they hold 2.4% of the residents. Texas (59), Kentucky (52), Missouri (42) and Mississippi (41) have the most. Income moves the set most: the 25th percentile selects 336 counties and the 75th selects 775. The total-rate slider adds counties only once its cutoff is above 0 (526 at the 25th percentile, 735 at the 60th), and the DC fast slider changes little (569–614). The income edge is soft: for 187 selected counties the cutoff lies within their margin of error, and 150 more meet both rate cutoffs but sit just above it.

**Limits.** This is a screening rule, not a verdict. Rates count residents, not EVs, visitors or highway traffic, and ignore chargers just across a county line. Population estimates also have margins of error (nonzero in 130 counties), which are not shown. DC fast counts in 3 counties may be slightly low (README, "Blank port counts"). Solano, CA (incomplete ports) and De Baca, NM (no income estimate) are not evaluated.

---

## What changed since Milestone 3

These changes respond to the Milestone 2 feedback, which also applied to Milestone 3.

| View | Change | Feedback it answers |
|---|---|---|
| Q4 | The side panel's headline now follows the map measure: DC fast ports per 100,000 in DC fast mode, Level 2 share in Level 2 mode, each with its own label. Before, it always showed the DC fast rate. | "A Level 2 share and DC-fast-per-resident rate need separate legends and labels when switched." |
| Q4 | The page footnote now names the boundary source (Census 2024, 1:20m) instead of "State geometry reused from the M2 sketch", which read as a schematic map. | "Keep schematic sketches distinct from data geography." |
| Q6 | The selection summary now counts counties whose ACS income margin of error crosses an edge of the brushed income range: in the default selection, 64 selected counties and 49 just outside it. The note asks readers to treat the edges as approximate. | "Explain how uncertainty affects threshold membership … acknowledge borderline selections." |
| README | New "Map geometry" section: where `states.geojson` and `q6_map_paths.json` come from, how they were projected, and which tests check that every state and county joins. | "Verify join coverage … before carrying geographic claims into the final view." |
| Q7 | Income is shown with its ACS margin of error in the table and tooltip, counties whose margin contains the income cutoff are marked "near cutoff", and the summary counts them (187 selected, 150 just above the cutoff at the defaults). Added on Nov 18, after the first M3 submission. | "Show [MOEs] in the county details and acknowledge borderline selections." |
| Data | The README now says that recoding blank port counts to 0 is our assumption, cites AFDC's field definitions, and the pipeline flags the 3 stations where a blank DC fast count conflicts with a listed DC-only connector (`qa_report.json`). | "Support the blank-to-zero assumption with documentation … or retain an uncertainty flag." |
| Intro | The storyline links every question, Q1–Q7, and the Intro and Q7 are in the site navigation. | "Organize the views in a readable narrative with clear sections or navigation." |
| Report | Each question now states an answer from the visualization and its limits. | M4 requirement. |

**Checks.** `npm test` passes (39 tests), including a new test that recounts the Q6 borderline counties and checks the note, and an updated Q4 test for the switching headline. `npm run build` succeeds. Q4 and Q6 were checked in the browser: switching the Q4 measure updates the map, legend and panel headline together, and the Q6 note appears with the default selection and disappears after Reset, with no console errors.

**Known issues.** Q5 has no linked map; it shows one area at a time by design. `q6_map_paths.json` was projected once while preparing the Q6 sketch, and that one-off script is not in the repository (documented in the README).

## Contributions (Yaxi Wang)

Q4, Q5 and Q6: question design, M2 sketches, D3 pages and components, data preparation scripts `build_q5_data.js` and `build_q6_data.js`, tests `q4`–`q6`, the M3 and M4 report sections for these questions, and the Milestone 4 changes listed above.

## AI-use statement (Yaxi Wang, Q4–Q6)

- **Models:** Codex (OpenAI) while writing the Q4–Q6 code in Milestone 3; Claude Opus 5.5 (Anthropic), through Claude Code, for the Milestone 4 changes and this report section.
- **Design help:**
  - **Page colors.** AI helped me choose the color palette of the Q4–Q6 pages (the dark green and light green theme, the map bins, the heatmap scale and the metro/nonmetro marks), based on the colors of my M2 sketches.
  - **Car and charging-station illustration.** AI drew the small car and charging-station illustration at the top of the Q4–Q6 pages and chose its colors.
- **Coding help in Milestone 3 (Codex):**
  - **Syntax fixes.** It corrected syntax errors in my JavaScript/D3 code.
  - **Hover tooltips.** It helped me write the pointer-hover code that shows a state's, network's or county's values.
  - **Q6 rectangle selection.** It helped me implement dragging a rectangle (`d3.brush`) in the Q6 scatterplots and linking the selected counties to the other plot and the map.
- **Help in Milestone 4 (Claude):** I gave Claude the instructor's Milestone 2 feedback and asked it to check my Q4–Q6 against it. At my request it then:
  - wrote the code changes listed above (the Q4 headline that follows the map measure, the Q4 footnote, and the Q6 count of counties near the income cutoff, with their tests);
  - traced where the map files came from and wrote the README "Map geometry" section;
  - computed the numbers in the answers from the committed data, and drafted this report section.
- **My own work:** I chose the three questions and designed the views from my M2 sketches, and wrote the main structure of the pages. I decided what each view shows and which feedback points to address in Milestone 4. I tested every AI suggestion by running the pages, checked the displayed numbers against the team's processed data, and edited the report text.
- **Estimated split:** about 30% AI and 70% my own work.

## Contributions (Zhangzhuoyue Shi)

Data pipeline and processed tables (`scripts/00`–`02`, `data/processed/`), including the blank-port check; the storyboard, Intro and Q7 sketches and the compiled M2 report; the Intro and Q7 D3 pages and components, `q7-data.js`, the Q7 data loader and the tests `intro` and `q7`; adding the Intro and Q7 to the site navigation; the M3 and M4 report sections for the Intro and Q7.

## AI-use statement (Zhangzhuoyue Shi, Intro and Q7)

_To be written by Zhangzhuoyue Shi._
