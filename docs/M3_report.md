# Public EV Charging Infrastructure in the United States
## Milestone 3: D3 Visualizations

CS-GY 6313 Information Visualization | Fall 2026 | **Team 9: GG BOND**

| Name | NetID | GitHub | Milestone 3 questions |
|---|---|---|---|
| Zihang Yu | zy3493 | [Zihangyu600](https://github.com/Zihangyu600) | Q1, Q2, Q3 |
| Zhangzhuoyue Shi | zs3699 | [troy-shi](https://github.com/troy-shi) | Q7 |
| Yaxi Wang | yw10340 | [Wyxx0305](https://github.com/Wyxx0305) | Q4, Q5, Q6 |

**GitHub repository:** https://github.com/troy-shi/gg-bond-ev-charging

**How to run:** see [§2](#2-how-to-access-and-run-the-visualizations).

**AI use:** each member's AI use is described in [§4](#4-ai-use-statement).

**Earlier milestones:** this file is the Milestone 3 record. The Milestone 2 report is unchanged in [`M2_report.md`](M2_report.md), and the M2 sketches remain in [`../sketches/`](../sketches/).

---

## 1. Project introduction

This project is a D3 visual narrative about public electric-vehicle (EV) charging supply in the 50 U.S. states and Washington, DC. It asks where public chargers are, how supply compares with the number of residents, when today's stations were recorded as opening, which charging levels, networks and connectors are available, how supply relates to county income and rurality, and which counties may merit a closer look.

All views use one frozen data snapshot: the U.S. Department of Energy AFDC station list retrieved on **2026-10-30** (public, available electric stations), ACS 2020–2024 five-year population and income estimates, Census 2024 boundary files and USDA Rural-Urban Continuum Codes 2023. Data access, cleaning steps and measure definitions are documented in the repository [README](../README.md) and in §1 of the [M2 report](M2_report.md).

Key terms: a **station** is a physical charging location; a **port** charges one vehicle at a time; **level** is Level 1, Level 2 or DC fast; a **connector** is the plug type (CCS1, CHAdeMO, J1772, NACS).

## 2. How to access and run the visualizations

The visualizations are built with D3 inside [Observable Framework](https://observablehq.com/framework/). Requires Node.js (verified with Node 24.21.0 and npm 11.19.0).

```bash
npm ci
npm run dev
```

Then open the page for each question at the local address printed in the terminal (normally `http://127.0.0.1:3000`):

| Question | Page | Owner |
|---|---|---|
| Q1–Q3 | _to be added_ | Zihang Yu |
| Q4 | `/questions/q4` | Yaxi Wang |
| Q5 | `/questions/q5` | Yaxi Wang |
| Q6 | `/questions/q6` | Yaxi Wang |
| Q7 | _to be added_ | Zhangzhuoyue Shi |

Each question is a separate page. All data the pages need is already in `src/data/`, so nothing has to be downloaded.

## 3. Questions and visualizations

### 3.1 Q1. Geographic distribution

*Section owner: Zihang Yu*

**Question.** Where are public charging stations and ports concentrated across states, and what local patterns appear within states?

_To be completed by the section owner: D3 visualization (screenshot), link to code, and description._

### 3.2 Q2. Population-adjusted supply

*Section owner: Zihang Yu*

**Question.** How do county rankings differ between total ports and ports per 100,000 residents?

_To be completed by the section owner: D3 visualization (screenshot), link to code, and description._

### 3.3 Q3. Recorded opening dates of current stations

*Section owner: Zihang Yu*

**Question.** Among stations present in our snapshot, how many have recorded opening dates in each year since 2015?

_To be completed by the section owner: D3 visualization (screenshot), link to code, and description._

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

_To be completed by the section owner: D3 visualization (screenshot), link to code, and description._

## 4. AI-use statement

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
- **Zihang Yu** (Q1–Q3): _to be completed._
- **Zhangzhuoyue Shi** (Q7): _to be completed._

The Milestone 2 AI-use statement is unchanged in §8 of the [M2 report](M2_report.md#8-ai-use-statement).
