# Public EV Charging Infrastructure in the United States

CS-GY 6313 Information Visualization, Fall 2026 — **Team 9: GG BOND**

**Live dashboard:** https://troy-shi.github.io/gg-bond-ev-charging/ (rebuilt from `main` by GitHub Actions on every push; see [`deploy.yml`](.github/workflows/deploy.yml))

## Team

| Name | NetID | GitHub | Milestone 2 work |
|---|---|---|---|
| Zihang Yu | zy3493 | [Zihangyu600](https://github.com/Zihangyu600) | Q1–Q3 sketches; report §1.3–§1.5, §3.1–§3.3, §5, §6; change-log rows C1, C5, C12 |
| Zhangzhuoyue Shi | zs3699 | [troy-shi](https://github.com/troy-shi) | Data pipeline and processed tables; storyboard, intro and Q7 sketches; report §1.1–§1.2, §2, §3.7, §7; change-log rows C2, C3, C9–C11; repository setup and final edit |
| Yaxi Wang | yw10340 | [Wyxx0305](https://github.com/Wyxx0305) | Q4–Q6 sketches; report §3.4–§3.6, §4; change-log rows C4, C6–C8 |

The team planned and reviewed the milestone together. Some files were committed by one member on behalf of the team, so the commit history does not show every member's full contribution.

A D3 visual narrative on how public EV charging supply is distributed across the 50 states and DC: where it is, how it compares with population, when today's stations were recorded as opening, which charging levels, networks and connectors exist, how supply relates to income and rurality, and which counties may merit a closer look.

- **Live dashboard:** https://troy-shi.github.io/gg-bond-ev-charging/ — Intro and Q1–Q7.
- **Poster:** [`docs/final/poster.pdf`](docs/final/poster.pdf) (36 × 24 in; updated here as the team finishes it)
- **Q1 poster wording update:** `python scripts/refine_poster_q1.py` (requires `pymupdf` and `reportlab`) reproduces the precision edit from the original poster at commit `66f71b5`: the public-port heading, recorded-subtotal caption and incomplete-count note. If re-exporting the poster from an external design file, mirror these Q1 text changes there.
- **Q7 poster text size update (Dec 9):** the Q7 panel's small text was enlarged for print with the same wording. `python scripts/make_q7_poster_svg.py docs/final/figures/q7_screening_map.svg docs/final/figures/q7_screening_map_poster.svg` (requires `reportlab`) writes the poster-only figure; the poster layout was rebuilt with it and the Q1 edit above reapplied with `refine_poster_q1.py --input`. All text outside the Q7 panel is unchanged.
- **Poster and report figures:** [`docs/final/figures/`](docs/final/figures/)
- **Milestone 4 report:** [`docs/M4_report.md`](docs/M4_report.md) — Q1–Q7 answers and member contributions/disclosures.
- **Milestone 3 report (D3 first draft):** [`docs/M3_report.md`](docs/M3_report.md) — Intro and Q1–Q7 implemented.
- **Milestone 2 report:** [`docs/M2_report.md`](docs/M2_report.md)
- **Milestone 1 proposal:** [`docs/M1_proposal.docx`](docs/M1_proposal.docx) (Word file, as submitted)
- **Sketches:** [`sketches/`](sketches/)
- **Archived Q1–Q3 handoff files:** [`docs/archive/q1-q3-handoff/`](docs/archive/q1-q3-handoff/) — how Q1–Q3 were passed to the teammate assembling the group deliverables.
- **Observable notebooks:** none; the dashboard is an Observable Framework site whose source is in `src/`.

## Repository layout

```
src/                          dashboard source: pages (src/questions/), D3 components, browser data
tests/                        node --test regression tests for every page
.github/workflows/deploy.yml  builds the site and publishes it to GitHub Pages
scripts/00_download.sh        downloads every raw dataset into data/raw/
scripts/01_build_tables.py    cleaning, county spatial join, all processed tables, QA report
scripts/02_make_samples.py    sample tables + headline numbers used in the report (docs/samples/)
scripts/03_make_sketch_layouts.py  AI-generated Excalidraw reference layouts for storyboard, intro, Q7 (see AI-use statement)
scripts/04_make_sketch_pptx.js     AI-generated reference slides for the same sketches (pptxgenjs)
scripts/sketch_render/       local renderer that exports those layouts to PNG
data/raw/                     raw downloads (git-ignored; recreate with 00_download.sh)
data/processed/               processed CSVs, qa_report.json, snapshot_metadata.json
docs/                         milestone reports and generated sample tables
docs/final/                   exported poster/report figures and Q1–Q3 metrics
docs/archive/                 archived team handoff files
sketches/                     sketches for the storyboard, intro, and Q1–Q7 (PNG)
```

## How to run the dashboard

The final pages are online at https://troy-shi.github.io/gg-bond-ev-charging/, with no installation needed. To run them locally instead, with Node.js 18+ and npm, from the repository root:

```bash
npm ci
npm run dev
```

Open the Local URL printed in the terminal (normally `http://127.0.0.1:3000`). The home page links to each implemented question:

| Page | Question | D3 code |
|---|---|---|
| `/questions/intro` | Station, port, level and connector counts; storyline Q1–Q7 | [`intro.js`](src/components/intro.js) |
| `/questions/q1` | County port map and state station/port bars | [`q1.js`](src/components/q1.js) |
| `/questions/q2` | Count/per-capita county rankings; linked map, dots and profile | [`q2.js`](src/components/q2.js) |
| `/questions/q3` | Recorded opening years, date-quality flags and partial year | [`q3.js`](src/components/q3.js) |
| `/questions/q4` | Charging-level mix and DC fast supply | [`q4.js`](src/components/q4.js) |
| `/questions/q5` | Networks and connectors | [`q5.js`](src/components/q5.js) |
| `/questions/q6` | Income and rural–urban context | [`q6.js`](src/components/q6.js) |
| `/questions/q7` | Adjustable county screening with income margin of error | [`q7.js`](src/components/q7.js) |

Frozen browser data is in `src/data/`; **no AFDC/ACS download or API key is needed**. Initial npm install/build may need internet access. Q1–Q3 retain the M2 snapshot and definitions. On Windows, these commands work in PowerShell.

```bash
npm test            # regression tests, including Q2 linked interactions
npm run build       # production site in dist/
npm run data:q123   # optional: recopy frozen tables and validate joins/totals
```

The [M3 report](docs/M3_report.md) includes screenshots, findings, limitations and the detailed [Milestone 3 AI-use statement](docs/M3_report.md#ai-use-statement). The archived Milestone 3 review/submission instructions for Q1–Q3 are in [`docs/archive/q1-q3-handoff/`](docs/archive/q1-q3-handoff/Q1_Q3_HANDOFF_M3.md).

## Final Q1–Q3 contribution and exports

Zihang Yu's final contribution is on branch [`q1-q3-final`](https://github.com/troy-shi/gg-bond-ev-charging/tree/q1-q3-final). Its M4 sections state each question, visualization, answer and limitations. Q2 additionally exposes population-MOE rate sensitivity while retaining the original point-estimate ranks.

- [`Q1_Q3_final_contribution.pdf`](docs/archive/q1-q3-handoff/Q1_Q3_final_contribution.pdf) (archived): six-page English contribution, not the complete team submission.
- [`docs/final/figures/`](docs/final/figures/): five D3 SVG figures and 2400-pixel PNG copies, used in the poster and report.
- [`Q1_Q3_poster_text.md`](docs/archive/q1-q3-handoff/Q1_Q3_poster_text.md) and [`Q1_Q3_HANDOFF_final.md`](docs/archive/q1-q3-handoff/Q1_Q3_HANDOFF_final.md) (archived): poster captions and source/AI notices; integration instructions and a short presentation script.
- [`docs/final/q123_metrics.json`](docs/final/q123_metrics.json): values recalculated from the frozen tables, not manually retyped headline data.

Regenerate metrics and vector figures with `npm run export:q123`. The committed PNGs suffice to rebuild the contribution PDF: `python -m pip install reportlab pillow`, then `python scripts/build_q123_pdf.py`. Optional PNG regeneration is documented with the poster assets; it uses Playwright and a fresh browser context. PDF generation does not need Playwright. Viewing the dashboard needs neither Python nor the optional export dependencies.

### Intro and Q7 poster figures

`npm run export:intro-q7` renders the Intro and Q7 components with the frozen tables and writes three files to [`docs/final/figures/`](docs/final/figures/): `intro_vocabulary.png` (the station → port → charging level → connector diagram and its note), and `q7_screening_map.svg` with a `q7_screening_map.png` copy (the county map at the default cutoffs, with its legend, counts, borderline note and caveat). The labels and counts are read from the rendered page, not retyped. The PNGs are 2400 pixels wide and are taken with headless Google Chrome; set `CHROME_PATH` if Chrome is not in the default macOS location.

## Milestone versions and retained records

| Milestone | Exact code version | Report / artifact |
|---|---|---|
| M1 | No code; the proposal was a document only. | [`docs/M1_proposal.docx`](docs/M1_proposal.docx), the proposal as submitted on Oct 19, 2026 (Brightspace file `GG_BOND_Proposal_final.docx`, byte-identical) |
| M2 | tag [`m2`](https://github.com/troy-shi/gg-bond-ev-charging/tree/m2) (commit `4c02c50`) | [`docs/M2_report.md`](docs/M2_report.md), original sketches and pipeline |
| M3 retained record, including Nov 18 corrections | tag [`m3`](https://github.com/troy-shi/gg-bond-ev-charging/tree/m3) (commit `a94db6e`) | [`docs/M3_report.md`](docs/M3_report.md), Intro and Q1–Q7 first-draft code |
| M4 / final Q1–Q3 contribution | tag [`m4`](https://github.com/troy-shi/gg-bond-ev-charging/tree/m4) (commit `49d102c`, the tip of branch `q1-q3-final`, based on teammate integration commit `17480ea`) | [`docs/M4_report.md`](docs/M4_report.md), Q1–Q3 PDF and poster components |
| M5 / final | `main`, deployed as the [live dashboard](https://troy-shi.github.io/gg-bond-ev-charging/) | Final summary report and poster |

M2 and M3 reports are retained unchanged.

## Rebuild the original data pipeline (optional)

Requires Python 3.9+ and `curl`. This is **not needed** to view the committed visualizations.

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
bash scripts/00_download.sh                 # ~45 MB; optional: export AFDC_API_KEY=<your key>
.venv/bin/python scripts/01_build_tables.py # writes data/processed/
.venv/bin/python scripts/02_make_samples.py # writes docs/samples/
```

Re-downloading AFDC creates a **new** snapshot, so the numbers will differ from the report. The report uses the snapshot dated **2026-10-30**, and the processed tables from that snapshot are committed in `data/processed/`.

## Data access

| Dataset | Used for | Access |
|---|---|---|
| AFDC Alternative Fueling Station Locator (U.S. DOE) | Station locations, port counts by level, network, connectors, open date | API (CSV): `https://developer.nlr.gov/api/alt-fuel-stations/v1.csv?api_key=DEMO_KEY&fuel_type=ELEC&status=E&access=public&country=US&limit=all` · [Docs](https://developer.nlr.gov/docs/transportation/alt-fuel-stations-v1/all/) · [Field definitions](https://afdc.energy.gov/data_download/alt_fuel_stations_format) · [Web download](https://afdc.energy.gov/data_download) |
| ACS 2020–2024 5-year, table B01003 (total population) | County/state population + MOE | [Summary file](https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b01003.dat) · [Table info](https://api.census.gov/data/2024/acs/acs5/groups/B01003.html) |
| ACS 2020–2024 5-year, table B19013 (median household income) | County income + MOE | [Summary file](https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b19013.dat) · [Table info](https://api.census.gov/data/2024/acs/acs5/groups/B19013.html) |
| Census 2024 cartographic boundary files | County polygons (1:500k join, 1:20m maps), state polygons | [County 500k](https://www2.census.gov/geo/tiger/GENZ2024/shp/cb_2024_us_county_500k.zip) · [County 20m](https://www2.census.gov/geo/tiger/GENZ2024/shp/cb_2024_us_county_20m.zip) · [State 20m](https://www2.census.gov/geo/tiger/GENZ2024/shp/cb_2024_us_state_20m.zip) · [Overview](https://www.census.gov/geographies/mapping-files/2024/geo/carto-boundary-file.html) |
| USDA ERS Rural-Urban Continuum Codes 2023 | Metro (1–3) / nonmetro (4–9) | [CSV](https://ers.usda.gov/sites/default/files/_laserfiche/DataFiles/53251/Ruralurbancontinuumcodes2023.csv) · [Documentation](https://www.ers.usda.gov/data-products/rural-urban-continuum-codes) |

Filters: `fuel_type_code = ELEC`, `access_code = public`, `status_code = E` (available), 50 states + DC. The Census Data API now requires a key, so we read the identical estimates from the keyless ACS summary files.

## Processed tables

| File | One row per | Used by |
|---|---|---|
| `stations_clean.csv` | AFDC station | all |
| `county_summary.csv` | county (3,144) | Q1, Q2, Q6, Q7 |
| `state_summary.csv` | state + DC (51) | Q1, Q4 |
| `opening_year_summary.csv` | opening-year group | Q3 |
| `network_connector_summary.csv` | state × network × connector (+ `US`) | Q5 |
| `q7_sensitivity.csv` | Q7 cutoff setting | Q7 |

Column definitions and data-handling decisions are in §1 of the [M2 report](docs/M2_report.md).

### Blank port counts (assumption and uncertainty flag)

AFDC's [field definitions](https://afdc.energy.gov/data_download/alt_fuel_stations_format) describe `ev_level1_evse_num`, `ev_level2_evse_num` and `ev_dc_fast_num` as integer port counts ("for electric stations, the number of … EVSE ports"). The documentation does not say what a blank means, so treating a blank as 0 is our assumption, not a documented convention. The evidence for it, from `scripts/01_build_tables.py` and recorded in `data/processed/qa_report.json`:

- The snapshot contains no explicit zeros in the three fields; the smallest recorded value is 1.
- 83,664 of 83,666 stations have a blank level next to a reported one, and those blanks are recoded to 0. The one station with all three levels blank stays "port counts incomplete" (Solano County, CA).
- As a consistency check, the blank levels were compared with each station's listed connectors. Only 3 stations conflict: their DC fast count is blank although they list CCS1, a DC-only plug (`stations_dcfc_blank_with_dc_connector`: Circle K in Wake County NC, McLean County IL and Pima County AZ). Their DC fast counts may be missing rather than zero, so DC fast totals in those 3 counties may be slightly low. None of the three counties is selected in the default Q7 screen.

### Map geometry

All maps use real Census boundaries, not the schematic shapes in some M2 sketches.

| File | Contents | Source and processing | Used by |
|---|---|---|---|
| `src/data/states.geojson` | 50 states + DC, longitude/latitude | Census 2024 cartographic boundary file `cb_2024_us_state_20m`, converted to GeoJSON with the two-letter state code as `id`. Projected in the browser with `d3.geoAlbersUsa()` (Alaska and Hawaii as insets). | Q4 |
| `src/data/q6_map_paths.json` | 3,144 county outlines + the same 51 state outlines, as SVG coordinates | Counties from `cb_2024_us_county_20m` (5-digit FIPS as `id`), states from `states.geojson`. Both were projected once with `d3.geoAlbersUsa()`, fitted to the state outlines, while preparing the Q6 sketch; the browser draws the stored rings without re-projecting. That one-off projection script ran outside this repository and is not included. | Q1, Q2, Q6, Q7 |

Join coverage is checked by the tests: `tests/q4.test.js` requires the 51 state features to match the 51 rows of `state_summary.csv` one to one, and `tests/q6.test.js` requires the county IDs in `q6_map_paths.json` to equal the 3,144 FIPS codes in `q6_counties.csv` (no county unmapped, no extra shape). The Q1–Q3 and Q7 tests also draw all 3,144 counties.

## AI-use statement

**Final Q1–Q3:** Zihang Yu used OpenAI Codex (a GPT-6-based coding agent) for component code, final prose, Q2 population sensitivity, tests and the PDF/figure/export scripts. The new implementation and first prose draft were substantially AI-generated; the team's questions, frozen data, specifications and established design were project inputs. Details and the human/project contribution are disclosed under [AI-use statement (Zihang Yu, Q1–Q3)](docs/M4_report.md#ai-use-statement-zihang-yu-q1q3). Figures/captions supplied for the poster are included in that disclosure; the teammate's final poster composition is separate.

**Final report, poster and website (Milestone 5):** each member's AI use continues their Milestone 4 statement in the [M4 report](docs/M4_report.md): Zihang Yu used OpenAI Codex; Yaxi Wang used Codex in Milestone 3 and Claude Opus 5.5 through Claude Code in Milestone 4; Zhangzhuoyue Shi used Claude through Claude Code, and Codex for review. Each member wrote their own sections of the summary report and their own part of the poster, and the team reviewed both together. Claude and Codex helped organize, edit, format and export the summary report PDF. The team selected the poster's questions and figures and wrote the accompanying descriptions; Claude helped arrange these materials and adjust fonts, font sizes and spacing to improve readability. Claude also wrote the GitHub Actions workflow that publishes the dashboard, fixed the site's menu links and drafted updates to this README; Zhangzhuoyue, Zihang and Yaxi reviewed each change together before it was pushed. Codex also refined the poster's Q1 heading, caption and incomplete-count note, recalculated the stated percentages/count from the frozen tables and checked the revised PDF. At Zhangzhuoyue's request, Claude enlarged the small text in the poster's Q7 panel for print without changing its wording, and checked that all text outside that panel stayed the same.

**Milestone 3:** Q1–Q3 implementation, documentation, tests and screenshots used substantial assistance from OpenAI Codex. See the detailed, member-specific disclosure in [M3 report AI-use statement](docs/M3_report.md#ai-use-statement). The entries below are retained as the Milestone 2 record.

Each team member reports their own AI use below: the tool, what it was used for, and how the output was checked. A member who used no AI writes "No AI used."

- **Zhangzhuoyue Shi** (data pipeline; storyboard, intro and Q7 sketches; report §1.1–§1.2, §2, §3.7, §7; compiled the report): Claude (Anthropic), used through Claude Code, wrote and debugged the data-processing scripts in `scripts/` and drafted the structure and wording of the README and of report §0–§2 and §3.7–§7. I reviewed and re-ran the code, checked the numbers against the raw AFDC/ACS files, and revised the text. For the Q7, storyboard and intro sketches, Claude gave design suggestions, wrote the sketch specifications and a data sheet, and helped verify the values; I made the final sketches in Excalidraw.
- **Zihang Yu** (Q1–Q3 sketches; report §1.3–§1.5, §3.1–§3.3, §5, §6): AI assistance (Codex, OpenAI) was used to draft and organize the English prose, format sample tables, and describe visualization designs in Sections 3.1–3.3. The accompanying sketches were also generated with AI assistance.
- **Yaxi Wang** (Q4–Q6 sketches; report §3.4–§3.6, §4): Based on the previous discussion, I made a new improvement. AI (Codex, OpenAI) helped me to optimize the general layout of the whole sketch, which was a little sketching before, helped me to add the elements of cars and charging piles, and adjusted the color of my sketch to simplify the color and make it look less complex.
