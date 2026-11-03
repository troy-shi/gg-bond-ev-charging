# Public EV Charging Infrastructure in the United States
## Milestone 2: Data Analysis & Sketches

CS-GY 6313 Information Visualization | Fall 2026 | **Team 9: GG BOND**

| Name | NetID | GitHub |
|---|---|---|
| Zihang Yu | zy3493 | [Zihangyu600](https://github.com/Zihangyu600) |
| Zhangzhuoyue Shi | zs3699 | [troy-shi](https://github.com/troy-shi) |
| Yaxi Wang | yw10340 | [Wyxx0305](https://github.com/Wyxx0305) |

**GitHub repository:** https://github.com/troy-shi/gg-bond-ev-charging (private; shared with `ctsilva` and `kimryan0416`)

**Data access and run instructions:** see the repository `README.md`.

**AI use:** each member's AI use is described in [§8](#8-ai-use-statement); sketches made with AI assistance carry a note below the image.

**Section owners:** each section names the member responsible for it, and each member drew three sketches (Zhangzhuoyue Shi: storyboard, intro, Q7; Zihang Yu: Q1–Q3; Yaxi Wang: Q4–Q6). First drafts of the shared sections (§0–§2, §4–§7) were prepared by Zhangzhuoyue Shi with AI assistance (see §8); the named owner is responsible for reviewing and maintaining the section.

---

## 0. What changed since Milestone 1

*Section owners: rows are owned by the member responsible for that question (last column); compiled by Zhangzhuoyue Shi.*

The table below lists every change to the questions, designs, and data handling since the V1 proposal (Oct 19). It covers the three points in the instructor feedback and the issues we found once we processed the real data.

| # | Area | V1 proposal | Milestone 2 decision | Why | Owner |
|---|---|---|---|---|---|
| C1 | **Q3 question** | "How has public charging grown since 2015, and where has DC fast capacity expanded fastest?" Cumulative line chart by level + year-slider map. | **"Among stations present in our snapshot, how many have recorded opening dates in each year since 2015?"** Annual bar chart of station counts, with a permanent on-chart note. | Feedback point 1. The snapshot excludes closed stations, and `open_date` is approximate. We also found that **8.0% of all stations share one opening date (2021-01-27)** and 2.3% share another (2020-06-12). These look like bulk database loads (§1.3). Today's port counts cannot be assigned to past years. | Zihang Yu |
| C2 | **Q7 framing** | "Potential supply gaps." | **"Counties for closer review."** The rule, actual cutoff values, sensitivity counts, and a permanent caption sit next to the map and table. | Feedback point 2. A screen identifies places to look at; it does not prove a shortage. | Zhangzhuoyue Shi |
| C3 | **Q7 default cutoffs** | Total and DC fast rates at or below the 25th percentile; sliders from 10th to 50th. | Defaults are **30th percentile (total rate) and 40th percentile (DC fast rate)**. Rate sliders run from **25th to 60th**. Income is unchanged (50th; 25th–75th). | Data finding: **25.3%** of counties have zero recorded ports and **39.0%** have zero DC fast ports. Every rate percentile below those shares gives a cutoff of exactly 0. Under the old defaults, all 526 selected counties had no stations at all, and the 10th–25th part of the slider did nothing (§3.7). | Zhangzhuoyue Shi |
| C4 | **Essential interactions** | Interaction in every view (toggle, linked maps, year slider, level filter, …). | **Three core coordinated interactions:** Q2 linked map ↔ dot plot, Q5 state dropdown, Q7 threshold sliders. **Two secondary interactions** were added in the final M2 sketches: Q4 metric switch + state selection, and Q6 brushing + county-type filter. Q1 and Q3 use hover only. | Feedback point 3. The three core views carry the main comparisons and are built first in M3. The Q4 and Q6 additions widen the scope, so they are built after the core views and can fall back to hover-only versions if time runs short (§6). | Yaxi Wang |
| C5 | **Q1** | Station/port toggle on the map. | Port-count map plus two aligned state bar charts (stations, ports). No toggle. | Showing both measures side by side makes "many locations vs. many ports" visible without any interaction. | Zihang Yu |
| C6 | **Q4** | Stacked bars + linked DC fast map. | **State map** colored by DC fast ports per 100,000 residents, with a **metric switch** to Level 2 share, and a **selected-state detail panel** (DC fast rate, stations, ports, population, charging-level mix). This replaces the stacked-bar + dot-plot design in our earlier M2 draft. | The map shows the geographic pattern, and the detail panel keeps absolute counts and the level mix next to the rate, so a high share is not mistaken for high supply. | Yaxi Wang |
| C7 | **Q5** | Heatmap with state **and charging-level** filters; claimed to show "where NACS has spread". | State dropdown only, with the **top 10 networks plus "All other networks"**. We dropped the level filter and the NACS-spread claim. | `ev_connector_types` lists connectors per **station**, not per port or per level, and has no history. It cannot support a level filter or an adoption timeline. | Yaxi Wang |
| C8 | **Q6** | One scatterplot with a total/DC fast toggle; color for rural/urban. | Two side-by-side scatterplots (total, DC fast) with shared axes. Metro/nonmetro shown with **color and shape**. **Brushing** either plot highlights the same counties in both plots and on a **linked county map**, with a **county-type filter** and a **selection summary**. | Removes a toggle and allows direct comparison without relying on color alone. Brushing lets readers see where a band of income and supply sits geographically. | Yaxi Wang |
| C9 | **Port-count missingness** | "Missing counts stay distinct from verified zeros." | AFDC writes zero ports at a level as a **blank**. A blank level is recoded to 0 when the station reports ports at another level. A station with **all three** levels blank is "incomplete" (1 station). | Data finding: the file contains no explicit zeros, and 83,665 of 83,666 stations report at least one level (§1.3). | Zhangzhuoyue Shi |
| C10 | **ACS source** | Census Data API. | ACS **table-based Summary File** (same tables and estimates). | The Census API now requires a key. The summary file is keyless and reproducible. | Zhangzhuoyue Shi |
| C11 | **Storyline** | Implicit. | Explicit storyboard (§2) with a short introduction that defines station / port / level / connector. | Recommended design direction: "Keep one storyline." | Zhangzhuoyue Shi |
| C12 | **Per-capita caveat** | Mentioned in text. | A note next to Q2 and Q6 states what "per 100,000 residents" measures and what it does not. | Recommended design direction: "Ask what per-capita supply answers." | Zihang Yu |

Not changed: the problem context, the seven questions' scope (apart from the Q3 wording), the data sources, and the optional second denominator (EV registrations / traffic). We keep that last one optional and do not plan it for this project.

---

## 1. Data snapshot and processing

### 1.1 Sources (frozen snapshot)

*Section owner: Zhangzhuoyue Shi*

| Source | What we use | Vintage / retrieval | Rows used |
|---|---|---|---|
| AFDC Alternative Fueling Station Locator (DOE / NLR) | Station ID, location, port counts by level, network, connectors, open date | Snapshot dated **2026-10-30** (max `Updated At`), retrieved 2026-10-30 | 83,666 stations |
| ACS 2020–2024 5-year, B01003 | County and state population + MOE | 2020–2024 estimates, retrieved 2026-10-30 | 3,144 counties, 51 states |
| ACS 2020–2024 5-year, B19013 | Median household income (2024 $) + MOE | 2020–2024 estimates, retrieved 2026-10-30 | 3,143 counties with a value |
| Census 2024 cartographic boundaries | County polygons (1:500k for joins; 1:20m for maps) | 2024 | 3,144 counties |
| USDA ERS Rural-Urban Continuum Codes | `RUCC_2023` (1–3 metro, 4–9 nonmetro) | 2023 | 3,144 counties |

Access URLs and a one-command download script (`scripts/00_download.sh`) are in the README. County identifiers match across all three county sources (3,144 = 3,144 = 3,144). This includes Connecticut's nine planning regions (`09110`–`09190`), which ACS 2024, the 2024 boundaries, and RUCC 2023 all use.

### 1.2 Pipeline (`scripts/01_build_tables.py`)

*Section owner: Zhangzhuoyue Shi*

| Step | Operation | Records after step |
|---|---|---|
| 1 | Download all AFDC records with `fuel_type=ELEC`, `status=E`, `access=public`, `country=US` | 83,686 |
| 2 | Deduplicate by AFDC `id` | 83,686 (0 duplicates) |
| 3 | Keep 50 states + DC (drops 20 Puerto Rico stations) | 83,666 |
| 4 | Validate coordinates (in U.S. bounding range, non-null) | 83,666 (0 invalid) |
| 5 | Recode port blanks (see C9); flag stations with all levels blank | 1 station flagged incomplete |
| 6 | Assign county by **point-in-polygon** (1:500k boundaries) | 83,648 within a polygon |
| 7 | For points just outside a polygon (piers, coastline), assign the nearest county **within 5 km** and flag it | +16 (`nearest_within_5km`) |
| 8 | Report the rest as unresolved; never drop silently | 2 unresolved (kept in station table, excluded from county sums) |
| 9 | Start from **all 3,144 counties**, left-join station sums, ACS, RUCC | 3,144 counties; 795 with no stations |
| 10 | Compute rates, ranks, percentiles, flags; write tables | see §1.4 |

QA output is written to `data/processed/qa_report.json`. Three stations sit in a county whose state differs from AFDC's `state` field (e.g. a mall on the NH/MA line). We trust the geometry and keep a flag.

### 1.3 What the data told us (findings that changed the plan)

*Section owner: Zihang Yu*

1. **Opening dates are complete but partly synthetic.** No station is missing `open_date`. However, **6,694 stations (8.0%) share 2021-01-27** and **1,935 (2.3%) share 2020-06-12**. Almost all of them are ChargePoint stations (99.9% and 98.9%), which points to a network data feed being loaded on those days rather than to real opening dates. Only those two dates are shared by 500 or more stations. We flag them as likely bulk-load dates (`stations_on_bulk_dates`) and show them as a separate bar segment in Q3. → **C1**
2. **Zero ports are blanks.** In all three level fields the minimum non-blank value is 1. A blank therefore means "none at this level". Only one station (Vallejo Ferry Terminal, Solano County, CA) has all three blank. Under our rule ("an incomplete sum is not presented as complete") this makes **Solano County "port counts incomplete"**: it is excluded from Q2 ranks and Q7, and is shown with the missing-data style. → **C9**
3. **A quarter of counties have no recorded charging.** 795 of 3,144 counties (25.3%) have zero stations, and 1,225 (39.0%) have zero DC fast ports. This makes low percentiles degenerate. → **C3**
4. **Supply is concentrated.** California holds **26.5%** of all ports. The top five states (CA, NY, FL, TX, MA) hold **49.7%**. Nationally, ports split into 182,819 Level 2 (69.5%), 79,555 DC fast (30.2%), and only 688 Level 1 (0.3%).
5. **Small denominators dominate per-capita ranks.** Gilpin County, CO (pop. 5,901; casinos) ranks **#1** per capita with 99 ports, against #408 by count. Thomas County, NE (pop. 564) jumps from #2,059 to #49 with just 2 ports. → Q2 shows raw counts and population beside every rate and flags counties under 10,000 residents.

### 1.4 Processed tables (each supports one or more questions)

*Section owner: Zihang Yu*

| Table | Unit of observation | Rows | Supports |
|---|---|---|---|
| `stations_clean.csv` | One AFDC station | 83,666 | Input to all; Q1 hover |
| `county_summary.csv` | One county / county-equivalent | 3,144 | **Q1, Q2, Q6, Q7** |
| `state_summary.csv` | One state or DC | 51 | **Q1, Q4** |
| `opening_year_summary.csv` | One opening-year group | 14 | **Q3** |
| `network_connector_summary.csv` | One state × network × connector (plus `state = US`) | 13,200 | **Q5** |
| `q7_sensitivity.csv` | One cutoff setting | 13 | **Q7** |

### 1.5 Measure definitions

*Section owner: Zihang Yu*

| Measure | Definition | Undefined when |
|---|---|---|
| Stations | Distinct AFDC `id` | — |
| Total ports | L1 + L2 + DC fast ports | Any station in the area has all levels blank |
| Ports per 100k | `100000 × total_ports / population` | Ports incomplete or population ≤ 0 |
| DC fast per 100k | `100000 × dcfc_ports / population` | Same as above |
| Level share | Level ports / total ports | Total ports = 0 or incomplete |
| Network stations | Distinct stations whose `ev_network` = network | — |
| Connector % | Stations listing connector / stations with any connector listed (same network, same state) | Denominator = 0 |
| Rank (Q2) | Rank on the common eligible set (3,143 counties), 1 = most supply, ties share the lowest rank | Not eligible |
| Percentile (Q7) | Share of the 3,142 eligible counties at or below the value (equal county weight) | Not eligible |

> **Interpretation note (used beside Q2 and Q6):** "Ports per 100,000 residents" measures recorded public supply relative to the people who live in a county. It does **not** measure supply relative to EV ownership, highway traffic, visitors, or charging demand, and it says nothing about reliability, price, or waiting time.

---

## 2. Storyboard

*Section owner: Zhangzhuoyue Shi*

The article is a single scroll. Each step answers one question and sets up the next one.

| Step | View | Reader takeaway | Transition to next |
|---|---|---|---|
| Intro | Four small icons: station, port, level (L1/L2/DC fast), connector | The vocabulary used in the charts | "Let's start with where chargers are." |
| Q1 | County port map + state bars | Supply is concentrated on the coasts and in big metros | "But big places have more people. What if we divide by residents?" |
| Q2 | Linked choropleth + ranked dot plot ★ | Rankings reshuffle; small counties jump | "When did these stations appear?" |
| Q3 | Opening-year bars | Most stations in today's data are recent, with caveats | "Not all chargers are equal. How fast, and which plug?" |
| Q4 | State map (DC fast/100k or Level 2 share) + selected-state panel | DC fast supply per resident varies more than five-fold (LA 9.1 vs. VT 52.1) | "Who runs them, and which cars can plug in?" |
| Q5 | State dropdown → top-10 network bars + connector heatmap ★ | A few networks dominate; plug standards differ by network | "Does supply follow income or rurality?" |
| Q6 | Two scatterplots with shared axes; brushing + county-type filter → linked county map and selection summary | Weak positive association; nonmetro counties lower | "Which counties combine all three conditions?" |
| Q7 | Sliders → summary + map + table ★ | An adjustable shortlist, not a verdict | Conclusion |

★ = one of the three core coordinated interactions. Q4 (metric switch + state selection) and Q6 (brushing + county-type filter) add secondary interactions, shown with dashed red frames in the storyboard.

![Storyboard sketch: eight steps from Intro to Q7 with transitions](../sketches/00_storyboard.png)

*Prepared by Zhangzhuoyue Shi from written specifications and a data sheet drafted with Claude (Anthropic); see [§8](#8-ai-use-statement) for AI use.*

![Intro explainer sketch: station, port, charging level, connector](../sketches/01_intro.png)

*Prepared by Zhangzhuoyue Shi from written specifications and a data sheet drafted with Claude (Anthropic); see [§8](#8-ai-use-statement) for AI use.*

---

## 3. Questions, processed data, and sketches

Sketch convention: every sketch shows the title, axis labels with units, the legend, the data source and snapshot date, the permanent notes, and the interactions marked in red.

### 3.1 Q1. Geographic distribution

*Section owner: Zihang Yu*

**Question (unchanged):** Where are public charging stations and ports concentrated across states, and what local patterns appear within states?

**Processed data:** `county_summary.csv` (unit: county) and `state_summary.csv` (unit: state).
**Transformation:** station → county by point-in-polygon; sum ports by level; count distinct station IDs; carry a completeness flag.

Sample, `state_summary.csv` (top 5 and bottom 3 by total ports):

| state | state_name | stations | total_ports | ports_per_station |
|---|---|---:|---:|---:|
| CA | California | 20,380 | 69,630 | 3.42 |
| NY | New York | 5,540 | 20,563 | 3.71 |
| FL | Florida | 4,464 | 15,490 | 3.47 |
| TX | Texas | 3,867 | 13,160 | 3.40 |
| MA | Massachusetts | 4,617 | 11,842 | 2.56 |
| SD | South Dakota | 114 | 329 | 2.89 |
| ND | North Dakota | 108 | 283 | 2.62 |
| AK | Alaska | 70 | 194 | 2.77 |

(The county-level columns for Q1 are in the Q2 sample below; it is the same table.)

**Sketch: views and encodings**

| Element | Specification |
|---|---|
| Title | "Where public chargers are: ports by county" |
| Map | Albers USA, county outlines in light gray. **Circle at each county centroid; area ∝ total ports** (sqrt scale, 0 – 18,829). Counties with 0 stations: no circle. Solano (incomplete): hollow dashed circle + legend entry "port count incomplete". |
| Bars (right) | Two aligned horizontal bar charts with one state per row, sorted by total ports. Left panel: **stations** (x: 0–21k). Right panel: **ports** (x: 0–70k). Each panel has its own labeled axis. |
| Legend | Three reference circles (100, 1,000, 10,000 ports) + "incomplete" symbol |
| Hover | County/state name, stations, L1/L2/DC fast ports, completeness |
| Note | "Source: AFDC snapshot 2026-10-30. Circle area = ports." |

![Q1 sketch: county port map and aligned state bars](../sketches/02_q1.png)

### 3.2 Q2. Population-adjusted supply ★

*Section owner: Zihang Yu*

**Question (unchanged):** How do county rankings differ between total ports and ports per 100,000 residents?

**Processed data:** `county_summary.csv` (unit: county).
**Transformation:** join ACS population; compute `ports_per_100k`; rank both measures **on the same 3,143 eligible counties** (complete ports, population > 0), so that rank changes come only from the denominator.

| county_fips | county_name | state | stations | l1 | l2 | dcfc | total_ports | population | ports_per_100k | rank_total | rank_per_100k | supply_status |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 06037 | Los Angeles County | CA | 4,883 | 57 | 15,272 | 3,500 | 18,829 | 9,808,667 | 191.96 | 1 | 150 | complete |
| 17031 | Cook County | IL | 813 | 0 | 1,656 | 982 | 2,638 | 5,182,090 | 50.91 | 12 | 1,016 | complete |
| 36061 | New York County | NY | 386 | 0 | 1,601 | 62 | 1,663 | 1,629,477 | 102.06 | 21 | 436 | complete |
| 08047 | Gilpin County | CO | 38 | 0 | 97 | 2 | 99 | 5,901 | 1,677.68 | 408 | **1** | complete |
| 31171 | Thomas County | NE | 2 | 0 | 0 | 2 | 2 | 564 | 354.61 | 2,059 | 49 | complete |
| 39049 | Franklin County | OH | 428 | 0 | 883 | 207 | 1,090 | 1,333,048 | 81.77 | 43 | 592 | complete |
| 47157 | Shelby County | TN | 81 | 0 | 126 | 86 | 212 | 919,173 | 23.06 | 233 | 1,750 | complete |
| 01025 | Clarke County | AL | 1 | 0 | 0 | 2 | 2 | 22,543 | 8.87 | 2,059 | 2,220 | complete |
| 01009 | Blount County | AL | 0 | 0 | 0 | 0 | 0 | 59,518 | 0.00 | 2,349 | 2,349 | no stations recorded in this snapshot |
| 06095 | Solano County | CA | 161 | — | — | — | — | 451,918 | — | — | — | port counts incomplete |

Distribution of `ports_per_100k` (eligible counties): 0 → 795; (0, 10] → 166; (10, 25] → 488; (25, 50] → 665; (50, 100] → 578; (100, 200] → 313; > 200 → 138.

**Sketch: views and encodings**

| Element | Specification |
|---|---|
| Title | "Same chargers, different story: counts vs. ports per 100,000 residents" |
| Control | Segmented toggle **[Total ports | Ports per 100k]** shared by both views |
| Map (left) | County choropleth, sequential single hue. Bins for the rate: (0,10], (10,25], (25,50], (50,100], (100,200], >200. Bins for the count: quantile bins. **0 = light gray with a diagonal hatch**, labeled "no stations recorded". **Incomplete = white with a dashed outline.** Legend shows all bins, including zero and incomplete. |
| Dot plot (right) | One row per county, sorted by the selected measure. x = selected measure (count: 0–18,829 sqrt; rate: 0–1,700 sqrt), with the scale fixed per measure. Scrollable list with a sticky axis. Counties with population under 10,000 drawn as **hollow dots**, plus a legend entry. |
| Linking | Click a county in either view → highlighted in both (thick outline / enlarged dot) + **detail box**: name, ports, population, rate, rank by count, rank by rate, Δ rank |
| Note (always visible) | "Ports per 100,000 residents measures supply relative to residents, not highway travel demand. Rates in small counties can change greatly when a single station is added." |

![Q2 sketch: linked choropleth and ranked dot plot with count/rate toggle](../sketches/03_q2.png)

### 3.3 Q3. Recorded opening dates of current stations (**revised, see C1**)

*Section owner: Zihang Yu*

**Question:** Among stations present in our snapshot, how many have recorded opening dates in each year since 2015?

**Processed data:** `opening_year_summary.csv` (unit: opening-year group).
**Transformation:** parse `open_date` → year; group years before 2015 into one bin; mark the snapshot year as partial; count stations on dates shared by ≥ 500 stations (bulk-load flag). Invalid and future dates go to a separate "missing or invalid" group (0 in this snapshot).

| opening_year_group | stations | stations_on_bulk_dates | share_of_stations | is_partial_year | note |
|---|---:|---:|---:|---|---|
| before 2015 | 1,932 | 0 | 2.3% | False | |
| 2015 | 1,111 | 0 | 1.3% | False | |
| 2016 | 1,199 | 0 | 1.4% | False | |
| 2017 | 1,399 | 0 | 1.7% | False | |
| 2018 | 1,701 | 0 | 2.0% | False | |
| 2019 | 2,348 | 0 | 2.8% | False | |
| 2020 | 5,281 | **1,935** | 6.3% | False | |
| 2021 | 12,990 | **6,694** | 15.5% | False | |
| 2022 | 9,262 | 0 | 11.1% | False | |
| 2023 | 11,601 | 0 | 13.9% | False | |
| 2024 | 11,903 | 0 | 14.2% | False | |
| 2025 | 12,824 | 0 | 15.3% | False | |
| 2026 | 10,115 | 0 | 12.1% | **True** | partial year: through 2026-10-30 |
| missing or invalid date | 0 | 0 | 0.0% | False | |

**Sketch: views and encodings**

| Element | Specification |
|---|---|
| Title | "When today's stations were recorded as opening" |
| Bars | x = year 2015 … 2026; y = **station count** (0–14,000). Bulk-date stations are a **hatched segment** on top of the 2020 and 2021 bars, labeled "single shared date (likely bulk entry)". 2026 is drawn with a lighter fill and a dashed outline, labeled "partial year (through Oct 30)". |
| Side summaries | Two small labeled boxes to the left/right of the axis: "Before 2015: 1,932" and "Missing/invalid date: 0" (kept even when 0) |
| Note **under the chart, always visible** | "This chart groups stations in the current snapshot by their recorded opening year. Closed stations are absent. Some dates are approximate or reflect when a station first appeared in the database; 8,629 stations share just two dates. These counts do not reconstruct the full history of charging supply." |
| Interaction | Hover only (exact count, share, bulk-date count) |

![Q3 sketch: opening-year bars with bulk-date segments and permanent note](../sketches/04_q3.png)

### 3.4 Q4. Charging-level mix

*Section owner: Yaxi Wang*

**Question (unchanged):** Which states have a higher share of Level 2 ports, and which have relatively little DC fast supply per resident?

**Processed data:** `state_summary.csv` (unit: state).
**Transformation:** sum ports by level per state; shares = level / total; DC fast rate uses the **state** ACS population.

Sample (four lowest DC fast rates, three large states, three highest):

| state | total_ports | l1 | l2 | dcfc | l1_share | l2_share | dcfc_share | population | dcfc_per_100k |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| LA | 848 | 0 | 427 | 421 | 0.000 | 0.504 | 0.496 | 4,611,961 | 9.1 |
| AR | 1,111 | 0 | 810 | 301 | 0.000 | 0.729 | 0.271 | 3,049,391 | 9.9 |
| DC | 1,096 | 2 | 1,025 | 69 | 0.002 | 0.935 | 0.063 | 681,294 | 10.1 |
| KY | 1,208 | 4 | 731 | 473 | 0.003 | 0.605 | 0.392 | 4,534,824 | 10.4 |
| NY | 20,563 | 9 | 17,221 | 3,333 | 0.000 | 0.837 | 0.162 | 19,852,366 | 16.8 |
| TX | 13,160 | 0 | 7,452 | 5,708 | 0.000 | 0.566 | 0.434 | 30,188,424 | 18.9 |
| FL | 15,490 | 33 | 9,957 | 5,500 | 0.002 | 0.643 | 0.355 | 22,416,077 | 24.5 |
| NV | 2,866 | 3 | 1,580 | 1,283 | 0.001 | 0.551 | 0.448 | 3,184,612 | 40.3 |
| CA | 69,630 | 284 | 49,688 | 19,658 | n/a | n/a | n/a | 39,287,377 | n/a |
| VT | 1,360 | 16 | 1,007 | 337 | 0.012 | 0.740 | 0.248 | 647,106 | 52.1 |

Early observation: a high DC fast **share** does not mean high DC fast **supply**. Louisiana has the highest share (49.6%) but the lowest rate (9.1 per 100k). This is why the Q4 detail panel shows the charging-level mix next to the DC fast rate, and the map can switch between the two measures.

California's counts are recorded subtotals: one station has all three port-count fields missing. Following our incomplete-data rule, we do not display California's level shares or per-capita rate as complete estimates, and the map shows California in gray.

**Sketch: views and encodings**

**Design update:** We changed Q4 from stacked bars and a dot plot to a state map with a detail panel. This lets readers explore the geographic pattern and check the charging-level mix of a selected state.

| Element | Specification |
|---|---|
| Title | "A clearer view of charging." |
| Main view | A U.S. state map, with Alaska and Hawaii shown as insets and DC shown separately. |
| Map color | Color represents DC fast ports per 100,000 residents by default. Darker green indicates a higher value. The legend shows the intervals used. |
| Metric switch | Readers can switch between "DC fast ports / 100k" and "Level 2 share". The map colors and legend update to match the selected measure. |
| State selection | Clicking a state highlights its boundary and updates the detail panel. The sketch shows New York as an example. |
| Detail panel | Shows the state's DC fast rate, public station count, recorded port count, population, and charging-level mix. |
| Charging-level mix | A stacked bar shows the shares of Level 1, Level 2, and DC fast ports. Counts and percentages are listed below it. |
| Missing data | States with incomplete port counts are gray and labeled "Incomplete counts". Their rates and level shares are not presented as complete estimates. |
| Hover | Shows the state name and the selected measure's value, or its incomplete-data status. |

![Q4 sketch: state map with a metric switch and selected-state charging profile](../sketches/05_q4.png)

New York illustrates the difference between charging-level mix and supply per resident: 83.7% of its recorded ports are Level 2, while its DC fast rate is 16.8 ports per 100,000 residents.

Source: AFDC snapshot 2026-10-30; ACS 2020–2024 five-year estimates. The image is a static sketch of the planned interactions.

### 3.5 Q5. Networks and connectors ★

*Section owner: Yaxi Wang*

**Question (unchanged; scope narrowed, see C7):** Which networks have the most recorded stations in a selected state, and which connector types are listed at those stations?

**Processed data:** `network_connector_summary.csv` (unit: state × network × connector; `state = US` for the national default).
**Transformation:** split `ev_connector_types` on spaces; per state and network, count distinct stations (bar length) and the stations with any connector listed (denominator); per connector, count the stations listing it (numerator). `pct_of_known` = numerator / denominator. Connector labels: J1772, CCS1 (`J1772COMBO`), CHAdeMO, NACS (Tesla), NEMA 14-50, NEMA 5-20, NEMA 5-15, J3271 (MCS). Only 3 stations nationwide list no connector.

Long-format sample (dropdown = New York, top 3 networks, 4 main connectors):

| state | network | rank | network_stations | stations_connector_known | connector | stations_listing_connector | pct_of_known |
|---|---|---:|---:|---:|---|---:|---:|
| NY | ChargePoint Network | 1 | 2,614 | 2,614 | J1772 | 2,414 | 92.3 |
| NY | ChargePoint Network | 1 | 2,614 | 2,614 | CCS1 | 199 | 7.6 |
| NY | ChargePoint Network | 1 | 2,614 | 2,614 | CHAdeMO | 129 | 4.9 |
| NY | ChargePoint Network | 1 | 2,614 | 2,614 | NACS (Tesla) | 46 | 1.8 |
| NY | VIALYNK | 2 | 677 | 677 | J1772 | 654 | 96.6 |
| NY | VIALYNK | 2 | 677 | 677 | CCS1 | 38 | 5.6 |
| NY | VIALYNK | 2 | 677 | 677 | CHAdeMO | 0 | 0.0 |
| NY | VIALYNK | 2 | 677 | 677 | NACS (Tesla) | 8 | 1.2 |
| NY | Tesla Destination | 3 | 413 | 413 | J1772 | 77 | 18.6 |
| NY | Tesla Destination | 3 | 413 | 413 | NACS (Tesla) | 413 | 100.0 |

The same data as it feeds the heatmap (rows = networks, cells = % of stations listing the connector):

| network | stations | CCS1 | CHAdeMO | J1772 | NACS (Tesla) |
|---|---:|---:|---:|---:|---:|
| ChargePoint Network | 2,614 | 7.6 | 4.9 | 92.3 | 1.8 |
| VIALYNK | 677 | 5.6 | 0.0 | 96.6 | 1.2 |
| Tesla Destination | 413 | 0.0 | 0.0 | 18.6 | 100.0 |
| EVOKE | 259 | 2.7 | 0.0 | 97.3 | 0.0 |

Nationally there are 98 networks (median 32 per state). ChargePoint operates 58.5% of all stations. AFDC lists "Tesla" (Supercharger) and "Tesla Destination" as separate networks; we keep them separate. "Non-Networked" is kept as its own category.

**Sketch: views and encodings**

| Element | Specification |
|---|---|
| Title | "Find the right connection." |
| State selector | A dropdown includes "United States (all)", the 50 states, and DC. The sketch shows New York. Selecting a different area updates both the bars and the heatmap. |
| Network rows | Show the top 10 network categories by distinct station count, followed by "All other networks". "Non-Networked" remains a separate category and uses a gray bar. |
| Bars | Bar length represents the number of distinct stations. Counts are printed beside the bars, and the axis starts at zero. |
| Heatmap | Rows match the network bars. Columns are CCS1, CHAdeMO, J1772, NACS, and Other. Each cell shows the percentage of stations with known connector information that list that connector. |
| Color scale | A fixed 0–100% sequential green scale is used across states. Darker cells indicate higher percentages. Each cell also displays its value. |
| Hover | Shows the connector count and denominator, for example: "Tesla Destination / J1772: 77 of 413 stations (18.6%)." |
| Missing data | A percentage is shown as "n/a" when no stations in that group have known connector information. This is different from 0%, which means none of the stations with known information list that connector. |

![Q5 sketch: top 10 networks and other networks, with station bars and a connector heatmap](../sketches/06_q5.png)

**Reading notes:** A station can list several connector types, so the percentages in a row can add up to more than 100%. These percentages describe stations, not individual charging ports, and a listed connector does not guarantee access for every vehicle.

"Other*" counts stations listing at least one connector outside CCS1, CHAdeMO, J1772, and NACS. Each station is counted once in this column, even if it lists several other connector types. For "All other networks", percentages are calculated from the combined station counts, rather than by averaging the networks' percentages. New York has 0 stations with missing connector information in this snapshot.

Source: AFDC snapshot 2026-10-30. The image is a static sketch of the planned state selection and hover interactions.

### 3.6 Q6. Income and rural-urban context

*Section owner: Yaxi Wang*

**Question (unchanged):** How does county income relate to ports per resident, and how do the patterns differ between metro and nonmetro counties?

**Processed data:** `county_summary.csv` (unit: county; 3,142 counties with income, population, and complete ports).
**Transformation:** join ACS income + MOE and RUCC 2023; `metro_status` = Metro if RUCC 1–3, Nonmetro if 4–9.

| county_fips | county_name | state | median_hh_income | income_moe | population | ports_per_100k | dcfc_per_100k | rucc_2023 | metro_status |
|---|---|---|---:|---:|---:|---:|---:|---:|---|
| 21189 | Owsley County | KY | 22,188 | 9,297 | 3,971 | 0.00 | 0.00 | 9 | Nonmetro |
| 54047 | McDowell County | WV | 31,559 | 2,515 | 17,943 | 0.00 | 0.00 | 9 | Nonmetro |
| 28101 | Newton County | MS | 50,540 | 5,200 | 21,093 | 9.48 | 0.00 | 8 | Nonmetro |
| 42117 | Tioga County | PA | 64,899 | 2,262 | 40,945 | 39.08 | 9.77 | 8 | Nonmetro |
| 51073 | Gloucester County | VA | 84,306 | 4,938 | 39,526 | 0.00 | 0.00 | 1 | Metro |
| 06037 | Los Angeles County | CA | 90,112 | 392 | 9,808,667 | 191.96 | 35.68 | 1 | Metro |
| 08014 | Broomfield County | CO | 123,874 | 3,714 | 76,304 | 305.36 | 51.11 | 1 | Metro |
| 51107 | Loudoun County | VA | 181,765 | 3,438 | 432,998 | 112.93 | 36.49 | 1 | Metro |

Preliminary association (descriptive only, Spearman ρ):

| Group | Counties | ρ(income, ports/100k) | ρ(income, DC fast/100k) | Median ports/100k | Share with 0 ports |
|---|---:|---:|---:|---:|---:|
| Metro | 1,185 | 0.36 | 0.22 | 38.4 | 11.1% |
| Nonmetro | 1,957 | 0.21 | 0.15 | 20.9 | 33.9% |

Excluded: De Baca County, NM (income not published by ACS) and Solano County, CA (ports incomplete). The plot displays "2 counties excluded (missing data)".

**Sketch: views and encodings**

**Design update:** We kept the two scatterplots and added a smaller linked county map and a selection summary. The scatterplots show the relationship between income and charging supply, while the map shows where the selected counties are located.

| Element | Specification |
|---|---|
| Title | "Charging in context." |
| Main views | Two scatterplots show all charging ports per 100,000 residents and DC fast ports per 100,000 residents. Each point represents one county. |
| Horizontal axis | Median household income in 2024 USD, using a linear scale shared by both plots. |
| Vertical axis | Ports per 100,000 residents, using the same square-root scale from 0 to 1,700 in both plots. Counties with zero recorded ports remain visible on the baseline. |
| Marks | Metro counties use green circles. Nonmetro counties use gold filled triangles. Color and shape both identify county type. |
| County-type filter | A dropdown lets readers view all counties, metro counties, or nonmetro counties. |
| Brushing | Readers can drag a rectangle in either scatterplot to select counties. The same counties are highlighted in both plots and on the map; counties outside the selection are faded. |
| Linked map | A smaller county map below the scatterplots locates the selected counties. Green and gold match the metro and nonmetro categories above. Excluded counties use a separate gray style. |
| Selection summary | Shows the number of selected counties, the metro/nonmetro split, the selected ranges, and the median total and DC fast rates across the selected counties. |
| Reset | "Clear selection / Reset" clears the brush and returns the county-type filter to All. |
| Hover | Shows county and state, population, port counts, charging rates, metro/nonmetro status, and income with its ACS margin of error. |
| Exclusions | The analysis includes 3,142 counties. De Baca County, NM is excluded because income is unavailable, and Solano County, CA is excluded because port counts are incomplete. |

![Q6 sketch: linked income and charging-supply scatterplots, county map, and selection summary](../sketches/07_q6.png)

The example selection covers household incomes of $60,000–$100,000 and total charging rates of 100–400 ports per 100,000 residents. It contains 273 counties: 104 metro and 169 nonmetro. The map locates this same selection.

**Interpretation:** Ports per 100,000 residents measures recorded public charging supply relative to the resident population. It does not account for EV ownership, traffic, visitors, or charger availability. The plots show association, not causation. Small differences in income may fall within the ACS margin of error.

Source: AFDC snapshot 2026-10-30; ACS 2020–2024 five-year estimates; USDA RUCC 2023. The image is a static sketch of the planned linked interactions.

### 3.7 Q7. Counties for closer review ★ (**cutoffs revised, see C2/C3**)

*Section owner: Zhangzhuoyue Shi*

**Question:** Which counties combine low total charging supply per resident, low DC fast supply per resident, and lower household income, and how does the selected set change with the cutoffs?

**Processed data:** `county_summary.csv` (unit: county) + `q7_sensitivity.csv` (unit: cutoff setting).
**Transformation:** eligible set = 3,142 counties with complete ports, population > 0, and income. Percentiles are computed once on this fixed national set (equal county weight). Ties at a cutoff are included.

`selected = total_rate ≤ total_cutoff AND dcfc_rate ≤ dcfc_cutoff AND income ≤ income_cutoff`

| Condition | M1 default | **M2 default** | Actual value | **M2 slider range** |
|---|---|---|---|---|
| Total ports per 100k | ≤ 25th pct | **≤ 30th pct** | ≤ 9.4 | 25th–60th |
| DC fast ports per 100k | ≤ 25th pct | **≤ 40th pct** | ≤ 2.4 | 25th–60th |
| Median household income | ≤ 50th pct | ≤ 50th pct | ≤ $65,671 | 25th–75th |

Why the change: with 25.3% of counties at 0 total ports and 39.0% at 0 DC fast ports, both the 10th and the 25th percentile equal **0**. The old default therefore selected only counties with no stations at all (526/526), and the bottom half of each slider changed nothing. Each new default is **the first multiple of 5 above that measure's zero share** (25.3% → 30th; 39.0% → 40th). Both cutoffs are then above zero, so the screen also catches counties with *some* but very little supply. The slider ranges start at the 25th percentile so that readers can still see the "zero only" case.

Sample, `county_summary.csv` (Q7 columns): the 4 largest selected counties with stations, the 3 largest selected with none, and examples of "not selected" and "not evaluated":

| county_fips | county_name | state | stations | total_ports | dcfc_ports | population | ports_per_100k | dcfc_per_100k | income | metro | q7 status |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| 18095 | Madison County | IN | 3 | 7 | 1 | 131,900 | 5.31 | 0.76 | 63,037 | Metro | selected |
| 22057 | Lafourche Parish | LA | 1 | 2 | 2 | 96,252 | 2.08 | 2.08 | 63,135 | Metro | selected |
| 05145 | White County | AR | 4 | 7 | 0 | 77,838 | 8.99 | 0.00 | 55,249 | Nonmetro | selected |
| 28067 | Jones County | MS | 1 | 4 | 0 | 66,472 | 6.02 | 0.00 | 52,216 | Nonmetro | selected |
| 22045 | Iberia Parish | LA | 0 | 0 | 0 | 68,599 | 0.00 | 0.00 | 56,961 | Nonmetro | selected |
| 51143 | Pittsylvania County | VA | 0 | 0 | 0 | 59,856 | 0.00 | 0.00 | 54,085 | Nonmetro | selected |
| 01009 | Blount County | AL | 0 | 0 | 0 | 59,518 | 0.00 | 0.00 | 64,190 | Metro | selected |
| 01001 | Autauga County | AL | 3 | 13 | 10 | 59,947 | 21.69 | 16.68 | 72,481 | Metro | not selected |
| 01003 | Baldwin County | AL | 43 | 119 | 46 | 246,989 | 48.18 | 18.62 | 78,775 | Metro | not selected |
| 06095 | Solano County | CA | 161 | — | — | 451,918 | — | — | 100,401 | Metro | **not evaluated** |
| 35011 | De Baca County | NM | 1 | 4 | 4 | 1,576 | 253.81 | 253.81 | — | Nonmetro | **not evaluated** |

Sensitivity sample, `q7_sensitivity.csv` (one cutoff varied, the others held at the default):

| varied | total pct | DC pct | income pct | total cutoff | DC cutoff | income cutoff | selected | of which 0 stations | nonmetro | added vs default | removed vs default |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| total | 25th | 40th | 50th | 0.0 | 2.4 | $65,671 | 526 | 526 | 462 | 0 | 49 |
| **default** | **30th** | **40th** | **50th** | **9.4** | **2.4** | **$65,671** | **575** | **526** | **501** | **0** | **0** |
| total | 35th | 40th | 50th | 13.8 | 2.4 | $65,671 | 617 | 526 | 534 | 42 | 0 |
| total | 40th | 40th | 50th | 18.8 | 2.4 | $65,671 | 662 | 526 | 570 | 87 | 0 |
| total | 50th | 40th | 50th | 28.7 | 2.4 | $65,671 | 707 | 526 | 607 | 132 | 0 |
| total | 60th | 40th | 50th | 40.5 | 2.4 | $65,671 | 735 | 526 | 631 | 160 | 0 |
| DC fast | 30th | 25th | 50th | 9.4 | 0.0 | $65,671 | 569 | 526 | 500 | 0 | 6 |
| DC fast | 30th | 50th | 50th | 9.4 | 9.6 | $65,671 | 614 | 526 | 530 | 39 | 0 |
| DC fast | 30th | 60th | 50th | 9.4 | 15.9 | $65,671 | 614 | 526 | 530 | 39 | 0 |
| income | 30th | 40th | 25th | 9.4 | 2.4 | $56,725 | 336 | 305 | 301 | 0 | 239 |
| income | 30th | 40th | 75th | 9.4 | 2.4 | $75,811 | 775 | 704 | 654 | 200 | 0 |

Observations:
- The selected set is most sensitive to the **income** cutoff (336 → 775 counties across its range).
- The DC fast cutoff matters little once the total-rate cutoff is low: with total ≤ 9.4 per 100k, few counties can have much DC fast supply.
- **91% of the default selection (526 of 575) are counties with no recorded station.** The table therefore separates "no stations recorded" from "some stations", so the zero group does not hide the low-but-nonzero counties.

**Sketch: views and encodings**

| Element | Specification |
|---|---|
| Layout | Header with the title and a **"Changed since M1"** note (C2, C3). Below it: **01 Screening criteria** (left column), **02 Review the selected counties** (top right), **County map** (right), **03 Inspect county records** (full-width table), then the caption and source line. |
| Title | "Counties that may merit a closer look" · subtitle "Screening view (not a verdict) · red = interaction" |
| Changed since M1 | Framed as "closer look", not "supply gaps"; default cutoffs 25th → 30th (total) and 40th (DC fast) percentile; rate sliders 10th–50th → 25th–60th, because 25% / 39% of counties have zero supply. |
| 01 Screening criteria | Three sliders, each labeled with **percentile and actual value**: total ports/100k ≤ 30th pct = 9.4; DC fast ports/100k ≤ 40th pct = 2.4; median household income ≤ 50th pct = $65,671. Rate sliders run 25th–60th, income 25th–75th. The **rule in plain text** (`total_rate ≤ cutoff AND dc_fast_rate ≤ cutoff AND income ≤ cutoff`), a note that percentiles use the fixed set of 3,142 eligible counties (equal weight) and that ties at a cutoff are included, and a **Reset** button. |
| 02 Review the selected counties | Large count "575 counties selected", "526 with no stations · +0 / −0 vs. default", a stacked bar splitting the selection into 526 with no stations and 49 with some stations, and "501 nonmetro / 74 metro". |
| County map | Albers USA. Fill = Q7 status: selected + no stations = dark fill; selected + some stations = dark fill with a dot; not selected = light; **not evaluated = white with a dashed outline**. Legend lists all four with counts (526, 49, 2,567, 2). Call-outs for the two not-evaluated counties: Solano, CA (port counts incomplete) and De Baca, NM (no income estimate). The sketch uses schematic marks concentrated in the South and Central U.S.; the D3 version draws all 3,144 county polygons. Hover: county, rates, income, status. |
| 03 Inspect county records | Sortable table with columns county, state, stations, ports, DC fast, population, ports/100k, DC fast/100k, income, metro/nonmetro, status. Default sort: ports/100k ascending, missing values last. A filter chip toggles "show not evaluated"; "selected (0)" marks counties with no stations recorded. |
| Linking (red) | Dragging a slider updates the summary panel, the map, and the table. Clicking a county on the map highlights its table row and scrolls it into view (and the reverse). Example of sensitivity shown on the sketch: income → 75th pct gives 775 counties, +200 / −0 vs. default. |
| Caption (always visible) | "These counties meet the selected screening criteria and may merit closer review. This does not prove a charging shortage. Travel demand, EV ownership, neighboring chargers, operating conditions, and uncertainty in the estimates are not fully represented." |
| Source | "AFDC station snapshot 2026-10-30 · ACS 2020–2024 5-yr · USDA RUCC 2023" |

![Q7 sketch: threshold sliders, screening map and table](../sketches/08_q7.png)

*Prepared by Zhangzhuoyue Shi from written specifications and a data sheet drafted with Claude (Anthropic); see [§8](#8-ai-use-statement) for AI use.*

---

## 4. Interactions (feedback point 3)

*Section owner: Yaxi Wang*

**Core coordinated interactions** (built first in M3):

| # | Interaction | Views linked | Why it is essential |
|---|---|---|---|
| 1 | Count/rate toggle + county selection | Q2 map ↔ Q2 dot plot ↔ detail box | The core comparison of the project (count vs. per capita) |
| 2 | State dropdown | Q5 network bars ↔ connector heatmap | 52 areas × ~32 networks cannot be shown at once |
| 3 | Threshold sliders + county selection | Q7 sliders → summary panel + map + table; map ↔ table | Shows that the shortlist depends on the cutoffs |

**Secondary interactions** (added in the final Q4 and Q6 sketches; built after the core views):

| # | Interaction | Views linked | Fallback if time runs short |
|---|---|---|---|
| 4 | Metric switch (DC fast ports/100k ↔ Level 2 share) + click a state | Q4 state map → selected-state detail panel | Map colored by DC fast ports/100k with hover only |
| 5 | Brush a scatterplot + county-type filter (All / Metro / Nonmetro) | Q6 both scatterplots ↔ linked county map ↔ selection summary | Two static scatterplots with hover only |

Q1 and Q3 use hover tooltips only.

**Scope note.** The final sketches have five interactive views instead of the three in our earlier plan. This goes beyond the "two or three coordinated interactions" suggested in the feedback, so we order the work by priority: the three core interactions first, then the two secondary ones. The fallback column keeps every question answerable even if Q4 or Q6 ships without its interaction.

## 5. Design checks applied to every sketch

*Section owner: Zihang Yu*

| Check | How we meet it |
|---|---|
| Readable labels | Q2 dot plot and Q7 table scroll with sticky axes/headers; Q5 shows the top 10 networks + "All other networks" with values printed in each cell; Q4 detail panel prints counts and shares as numbers |
| Consistent scales | Q2 scale fixed per measure; Q4 map legend uses fixed bins for each metric (DC fast/100k: 0–10, >10–20, …, >50), so states stay comparable when the selection changes; Q5 heatmap fixed 0–100% across states; Q6 two panels share identical income and square-root rate axes, unchanged by brushing or filtering |
| Missing data explicit | Separate styles for "no stations recorded" (0), "port counts incomplete" (Q1 hollow dashed circle, Q4 gray "Incomplete counts"), "not evaluated" (Q7), "missing/invalid date" (Q3), "n/a" vs. 0% (Q5), and "Excluded (2)" counties (Q6 map); excluded counts printed |
| Not color-only | Q6 shape + color (circle = metro, triangle = nonmetro), repeated in the linked map legend; Q7 fill + dot marker; Q4 selected state outlined and named in the detail panel; zero hatch on maps; values printed in Q5 cells |
| Units and sources | Every axis and legend has units; every view shows "AFDC snapshot 2026-10-30; ACS 2020–2024" |

## 6. Plan for Milestone 3 (Nov 16)

*Section owner: Zihang Yu*

- **Data for D3:** export `county_summary` joined with simplified 1:20m county geometry as TopoJSON (Q1, Q2, Q6 map, Q7), and `state_summary` with 1:20m state geometry (Q4).
- **Build order:**
  1. Core interactions: Q2 (toggle + linked map and dot plot), Q5 (dropdown + bars + heatmap), Q7 (sliders + summary + map + table).
  2. Secondary interactions: Q4 (metric switch + state selection + detail panel) and Q6 (brushing + county-type filter + linked map + selection summary). Q6 needs one shared selection state for the two plots, the map and the summary.
  3. Static views with hover: Q1 and Q3.
- **Fallback:** if Q4 or Q6 is not stable by Nov 16, submit the hover-only version listed in §4 and finish the interaction for Milestone 4.
- Write the intro section and the transitions from the storyboard.
- **Task split:** each member implements the D3 views for the three sketches they drew: Zhangzhuoyue Shi — intro, storyboard transitions and Q7; Zihang Yu — Q1, Q2 and Q3; Yaxi Wang — Q4, Q5 and Q6. Report sections stay with the owners named under each heading. Because Yaxi's three views are all interactive, the team will review progress after the core views are done and rebalance Q4 or Q6 if needed.

## 7. Repository contents

*Section owner: Zhangzhuoyue Shi*

```
scripts/00_download.sh       download all raw data (URLs inside)
scripts/01_build_tables.py   cleaning, spatial join, all processed tables, QA report
scripts/02_make_samples.py   sample tables and numbers used in this report
scripts/03_make_sketch_layouts.py  AI-generated Excalidraw reference layouts (storyboard, intro, Q7; see §8)
scripts/04_make_sketch_pptx.js     AI-generated reference slides for the same sketches (see §8)
data/processed/              processed CSVs + qa_report.json + snapshot_metadata.json
docs/M2_report.md            this report
sketches/                    sketches for the storyboard, intro, and Q1–Q7 (PNG)
```

## 8. AI-use statement

*Each member writes their own entry.*

Each team member reports their own AI use below: the tool, what it was used for, and how the output was checked. A member who used no AI writes "No AI used."

- **Zhangzhuoyue Shi** (data pipeline; storyboard, intro and Q7 sketches; report §1.1–§1.2, §2, §3.7, §7; compiled the report): Claude (Anthropic), used through Claude Code, wrote and debugged the data-processing scripts in `scripts/` and drafted the structure and wording of the README and of report §0–§2 and §3.7–§7. I reviewed and re-ran the code, checked the numbers against the raw AFDC/ACS files, and revised the text. For the Q7, storyboard and intro sketches, Claude gave design suggestions, wrote the sketch specifications and a data sheet, and helped verify the values; I made the final sketches in Excalidraw.
- **Zihang Yu** (Q1–Q3 sketches; report §1.3–§1.5, §3.1–§3.3, §5, §6): `<to be completed by Zihang>`
- **Yaxi Wang** (Q4–Q6 sketches; report §3.4–§3.6, §4): Based on the previous discussion, I made a new improvement. AI helped me to optimize the general layout of the whole sketch, which was a little sketching before, helped me to add the elements of cars and charging piles, and adjusted the color of my sketch to simplify the color and make it look less complex.
