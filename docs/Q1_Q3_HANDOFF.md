# Q1–Q3: Milestone 3 review and submission instructions

Owner: Zihang Yu (zy3493). This handoff records the Milestone 3 first draft, based on the M2 questions and the frozen 2026-10-30 snapshot. For the final contribution, use the [final handoff](final/Q1_Q3_HANDOFF.md).

## Run the project

Requires Node.js 18 or newer. Open a terminal in the repository root:

```powershell
npm ci
npm run dev
```

Open the Local URL printed in the terminal. The M3 Q1–Q3 contribution added navigation to Q1–Q6; later team updates also added Intro and Q7. On Windows, `start-q1-q3.cmd` is an optional launcher. The charts run through the local server.

- Q1: `/questions/q1`, a county proportional-symbol port map and aligned station/port bars for all 51 states/DC.
- Q2: `/questions/q2`, a count/per-capita switch linked to the county map, county-ranking dot plot and selected-county profile.
- Q3: `/questions/q3`, recorded opening years of current stations, with shared-date flags and a partial-year marker.

Browser data is committed in `src/data/`. Viewing the charts requires no AFDC re-download or API key. Initial dependency installation/build may require internet access.

## Review the interpretations and interactions

1. Q1: California's 69,630 ports are an incomplete recorded subtotal; 795 counties have no stations recorded. Massachusetts has more locations than Texas but fewer ports. A station is a location, while a port can charge one vehicle at a time.
2. Q2: Gilpin County is selected by default. Switching to `Total ports` should preserve that county; its count rank is #408 and its per-capita rank is #1. Los Angeles County, CA should show #1 and #150. Thomas County, NE should show two ports, 564 residents, and ranks #2,059 and #49. The small-population warning explains the denominator.
3. Q2: Solano County, CA has incomplete ports and is not ranked. Blount County, AL has zero ports and remains eligible. Selecting a county on the map, dot plot or menu updates the same profile.
4. Q3: The 2021 total of 12,990 includes 6,694 shared-date records; the 2020 total of 5,281 includes 1,935. The hatched segments are part of those totals. The 2026 bar ends on October 30 and does not represent a complete calendar year. The chart does not reconstruct the full history of charging supply.
5. Read sections 3.1–3.3 and the AI-use statement in [`M3_report.md`](M3_report.md). The disclosure describes AI assistance with the code, prose, tests and screenshots. Update the personal contribution description to reflect any subsequent review or edits.

## Milestone 3 contribution files

- Report: [`M3_report.md`](M3_report.md), including Q1–Q3 questions, screenshots, code links, interpretations and limitations.
- Running-page screenshots: `docs/m3_images/q1.png`, `q2.png` and `q3.png`.
- D3 source: `src/components/q1.js`, `q2.js`, `q3.js`, `q123-data.js` and `q123-ui.js`.
- Pages: `src/questions/q1.md`, `q2.md` and `q3.md`.
- Data preparation: `scripts/build_q123_data.js`; `npm run data:q123` validates and recopies the frozen browser tables.
- Tests: `npm test`. Production build: `npm run build`.

The Q1–Q3 M3 contribution retained the M2 report and sketches. It added shared navigation to Q4–Q6 while retaining their chart implementations.

## Team integration and Milestone 3 submission

After merging, check that the GitHub M3 report displays all three screenshots and that the code links open. If sharing a ZIP, extract it into a separate directory to preserve teammates' uncommitted changes.

The following text was prepared for the Milestone 3 submission. Replace the bracketed field with the actual report link:

```text
Team 9: GG BOND — Final Project Milestone 3: First Draft
Repository: https://github.com/troy-shi/gg-bond-ev-charging
Report: [Link to docs/M3_report.md on the merged branch]
Run instructions: repository README, “How to run the D3 visualizations”
Q1–Q3 implementation and write-up: Zihang Yu (zy3493)
AI-use disclosure: report “AI-use statement” subsection
```

This archived handoff covers the Q1–Q3 M3 contribution. At that stage, Q7 and its owner's M3 AI disclosure were separate team tasks; later updates are recorded in the repository. The supplied M3 assignment screenshot listed a deadline of November 16, 2026 at 11:59 PM. Its December 11 access-end date was not an extension of that deadline. Refer to the relevant assignment's requirements for each submission, and confirm the Brightspace success receipt after clicking Submit.
