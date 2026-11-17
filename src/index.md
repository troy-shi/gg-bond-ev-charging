---
title: Q4 · State Explorer
toc: false
---

<div class="brand"><span class="brand-name">ϟ &nbsp; GG BOND</span><span class="brand-subtitle">EV INFRASTRUCTURE ATLAS</span><span class="page-name">Q4 / STATE EXPLORER</span><span class="snapshot">Snapshot · 30 Oct 2026</span></div>
<div class="hero"><div><h1>A clearer view of charging.</h1><p>Explore public charging across the U.S., one state at a time.</p><p class="hero-small">DC fast supply / Charging-level mix / State profiles</p></div><svg class="ev-art" viewBox="0 0 350 140" role="img" aria-label="Electric car and charging station"><path d="M10 72 30 61 49 28H124L150 60 177 70 182 105H10Z" fill="#cce4cf" stroke="#25745c" stroke-width="2"/><path d="M43 58 57 36H88V58ZM98 36H119L138 58H98Z" fill="#fafcf6"/><circle cx="47" cy="105" r="15" fill="#193c34"/><circle cx="143" cy="105" r="15" fill="#193c34"/><circle cx="47" cy="105" r="7" fill="#e5eedc"/><circle cx="143" cy="105" r="7" fill="#e5eedc"/><path d="m94 72-10 15h8l-4 14 15-19h-9z" fill="#25745c"/><rect x="240" y="12" width="44" height="96" rx="12" fill="#25745c"/><rect x="248" y="23" width="28" height="30" rx="6" fill="#d8efbd"/><path d="m264 27-10 14h7l-3 10 13-16h-8z" fill="#25745c"/><path d="m284 36 17 15v42l-12 10M248 80h27M234 112h57" fill="none" stroke="#25745c" stroke-width="3"/><path d="M0 126H335" stroke="#d7e1d2" stroke-width="2"/></svg></div>

```js
import {createQ4} from "./components/q4.js";
const states = await FileAttachment("./data/state_summary.csv").csv();
const geography = await FileAttachment("./data/states.geojson").json();
display(createQ4(states, geography));
```

<div class="provenance">AFDC · 2026-10-30 / ACS · 2020–2024 / State geometry reused from the M2 sketch.<br>Per-capita supply reflects residents, not travel demand. California has incomplete counts.</div>

<details class="method"><summary>About this question and data</summary>

**Question:** Which states have a higher share of Level 2 ports, and which have relatively little DC fast supply per resident?

The map compares 50 states and DC. Darker green means a higher value for the selected measure. Click a state to inspect absolute counts and its charging-level mix. Hover or focus a state to read its value. A state dropdown also provides access to small states; DC has a separate button.

DC fast supply = DC fast ports / state population × 100,000. Level 2 share = Level 2 ports / total ports. Both are calculated from the processed counts before display rounding. Missing counts are not replaced with zero. California's recorded subtotal is retained, but its rates and shares are withheld. Level 2 uses fixed 10-percentage-point bins above 50%; DC fast uses the bins in the M2 sketch.

New York has 83.7% Level 2 ports and 16.8 DC fast ports per 100,000 residents. Louisiana illustrates why mix and supply must be read separately: its DC fast share is 49.6%, but its rate is 9.1 per 100,000 residents. These are descriptive comparisons, not measures of utilization or vehicle compatibility.

</details>
