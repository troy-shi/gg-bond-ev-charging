---
title: Intro · How to read this project
toc: false
---

```js
import {navigation} from "../components/q123-data.js";
const nav = document.createElement("div");
nav.innerHTML = navigation("intro");
display(nav);
```

<div class="brand"><span class="brand-name">ϟ &nbsp; GG BOND</span><span class="brand-subtitle">EV INFRASTRUCTURE ATLAS</span><span class="page-name">INTRO / VOCABULARY</span><span class="snapshot">Snapshot · 30 Oct 2026</span></div>
<div class="hero"><div><h1>How to read this project</h1><p>Four terms used in every chart that follows</p></div></div>

```js
import {createIntro} from "../components/intro.js";
const states = await FileAttachment("../data/state_summary.csv").csv();
const networks = await FileAttachment("../data/q5_networks.json").json();
display(createIntro(states, networks));
```
