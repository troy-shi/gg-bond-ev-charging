// Build editable sketch slides (Q7, storyboard, intro) for the M2 report.
const pptxgen = require("pptxgenjs");
const out = process.argv[2] || "GG_BOND_sketches.pptx";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
pres.title = "GG BOND M2 sketches";
pres.theme = { headFontFace: "Calibri", bodyFontFace: "Calibri" };

const INK = "1F2933", GRAY = "6B7280", LIGHT = "E5E7EB", RED = "E03131";
const BLUE = "3B5BDB", BLUE_M = "91A7FF", BLUE_L = "DBE4FF", BLUE_D = "2B3A8F";
const SOURCE = "Source: AFDC station snapshot 2026-10-30 · ACS 2020–2024 5-yr · USDA RUCC 2023";

// ---------- helpers ----------
function text(s, str, x, y, w, h, o = {}) {
  s.addText(str, Object.assign({ x, y, w, h, isTextBox: true, margin: 0, fontSize: 12, color: INK, valign: "top" }, o));
}
function box(s, x, y, w, h, o = {}) {
  s.addShape(o.round ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.RECTANGLE, Object.assign({
    x, y, w, h,
    fill: o.fill ? { color: o.fill } : { type: "none" },
    line: { color: o.color || INK, width: o.width || 1.25, dashType: o.dash || "solid" },
  }, o.round ? { rectRadius: 0.08 } : {}));
}
function line(s, x1, y1, x2, y2, o = {}) {
  s.addShape(pres.shapes.LINE, {
    x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001,
    flipH: x2 < x1, flipV: y2 < y1,
    line: {
      color: o.color || INK, width: o.width || 1.25, dashType: o.dash || "solid",
      endArrowType: o.arrow ? "triangle" : undefined, beginArrowType: o.both ? "triangle" : undefined,
    },
  });
}
function dot(s, cx, cy, r, fill, o = {}) {
  s.addShape(pres.shapes.OVAL, {
    x: cx - r, y: cy - r, w: 2 * r, h: 2 * r,
    fill: fill ? { color: fill } : { type: "none" }, line: { color: o.color || INK, width: o.width || 1 },
  });
}
function rect(s, x, y, w, h, fill, o = {}) {
  s.addShape(pres.shapes.RECTANGLE, {
    x, y, w, h, fill: fill ? { color: fill } : { type: "none" },
    line: { color: o.color || INK, width: o.width || 0.75, dashType: o.dash || "solid" },
  });
}

// Rough contiguous-US outline in unit coordinates (x right, y down).
const US = [[0.02, 0.18], [0.10, 0.08], [0.35, 0.10], [0.55, 0.12], [0.70, 0.14], [0.78, 0.10], [0.86, 0.02],
  [0.95, 0.0], [0.97, 0.08], [0.90, 0.20], [0.88, 0.32], [0.92, 0.40], [0.86, 0.52], [0.82, 0.66], [0.86, 0.86],
  [0.83, 0.98], [0.77, 0.80], [0.66, 0.74], [0.55, 0.78], [0.48, 0.95], [0.40, 0.86], [0.33, 0.76], [0.22, 0.72],
  [0.12, 0.62], [0.04, 0.48], [0.0, 0.32]];
function usMap(s, x, y, w, h, o = {}) {
  const points = US.map(([u, v]) => ({ x: u * w, y: v * h }));
  points.push({ close: true });
  s.addShape(pres.shapes.CUSTOM_GEOMETRY, {
    x, y, w, h, points,
    fill: { type: "none" }, line: { color: o.color || "9CA3AF", width: o.width || 1.25 },
  });
}
function insideUS(u, v) {
  let inside = false;
  for (let i = 0, j = US.length - 1; i < US.length; j = i++) {
    const [xi, yi] = US[i], [xj, yj] = US[j];
    if ((yi > v) !== (yj > v) && u < ((xj - xi) * (v - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
// Deterministic pseudo-random generator so the layout is stable across rebuilds.
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

// ================= Slide 1: Q7 =================
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  text(s, "Counties that may merit a closer look", 0.4, 0.25, 9, 0.5, { fontSize: 28, bold: true });
  text(s, "Q7 · screening view (not a verdict) · red = interaction", 0.4, 0.75, 8, 0.3, { fontSize: 12, color: GRAY });
  s.addText([
    { text: "Changed since M1 (report C2, C3): ", options: { bold: true } },
    { text: "framed as \"closer look\", not \"supply gaps\"; default cutoffs 25th → 30th (total) and 40th (DC fast) pct; rate sliders 10th–50th → 25th–60th, because 25% / 39% of counties have zero supply." },
  ], {
    x: 8.55, y: 0.2, w: 4.35, h: 0.8, isTextBox: true, margin: 5, fontSize: 9.5, color: INK,
    fill: { color: "FFF4E5" }, line: { color: "D9822B", width: 1.25 }, valign: "middle",
  });

  // Control panel
  box(s, 0.4, 1.1, 12.5, 1.7);
  const sliders = [
    ["Total ports per 100k residents", "25th", "60th", (30 - 25) / 35, "≤ 30th pct = 9.4"],
    ["DC fast ports per 100k residents", "25th", "60th", (40 - 25) / 35, "≤ 40th pct = 2.4"],
    ["Median household income", "25th", "75th", (50 - 25) / 50, "≤ 50th pct = $65,671"],
  ];
  const tx0 = 3.5, tx1 = 6.6;
  sliders.forEach(([label, lo, hi, f, val], i) => {
    const y = 1.3 + i * 0.5;
    text(s, label, 0.6, y, 2.8, 0.3, { fontSize: 12 });
    line(s, tx0, y + 0.15, tx1, y + 0.15, { width: 2 });
    dot(s, tx0 + f * (tx1 - tx0), y + 0.15, 0.09, RED, { color: RED });
    text(s, lo, tx0 - 0.1, y + 0.24, 0.5, 0.2, { fontSize: 9, color: GRAY });
    text(s, hi, tx1 - 0.3, y + 0.24, 0.5, 0.2, { fontSize: 9, color: GRAY, align: "right" });
    text(s, val, 6.8, y, 2.2, 0.3, { fontSize: 12, color: RED, bold: true });
  });
  text(s, [
    { text: "Rule (always shown):", options: { bold: true, breakLine: true } },
    { text: "selected = total_rate ≤ cutoff", options: { breakLine: true } },
    { text: "   AND dc_fast_rate ≤ cutoff", options: { breakLine: true } },
    { text: "   AND income ≤ cutoff" },
  ], 9.15, 1.2, 3.6, 0.72, { fontSize: 10, fontFace: "Courier New" });
  text(s, "Percentiles over the fixed set of 3,142 eligible counties (equal weight); ties at a cutoff are included.", 9.15, 1.9, 3.65, 0.3, { fontSize: 8.5, color: GRAY });
  s.addText("575 counties selected (526 with no stations) · +0 / −0 vs. default", {
    x: 9.15, y: 2.24, w: 2.45, h: 0.5, isTextBox: true, margin: 5, fontSize: 10, color: BLUE,
    line: { color: BLUE, width: 1.25 }, valign: "middle",
  });
  s.addText("Reset", {
    shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, x: 11.75, y: 2.24, w: 1.0, h: 0.5,
    fontSize: 14, bold: true, color: RED, align: "center", valign: "middle", line: { color: RED, width: 1.5 },
  });

  // Interaction note under the panel, with arrows to map and table
  text(s, "drag a slider → map, table and counter update", 4.3, 2.85, 4.6, 0.25, { fontSize: 11, color: RED, align: "center" });
  line(s, 4.3, 2.98, 3.3, 3.3, { color: RED, arrow: true });
  line(s, 8.9, 2.98, 9.9, 3.3, { color: RED, arrow: true });

  // Map panel
  const mx = 0.4, my = 3.35, mw = 5.4, mh = 3.2;
  box(s, mx, my, mw, mh);
  text(s, [
    { text: "County map (Albers USA). ", options: { bold: true, color: INK } },
    { text: "Encoding: fill = Q7 status (selected / not); black dot = 1+ stations recorded; dashed outline = not evaluated. Hover: county, rates, income, status." },
  ], mx + 0.12, my + 0.08, mw - 0.24, 0.42, { fontSize: 9.5, color: GRAY });
  const ux = mx + 0.3, uy = my + 0.58, uw = 4.75, uh = 1.8;
  usMap(s, ux, uy, uw, uh);
  const r = rng(7);
  let placed = 0;
  while (placed < 46) {
    // Bias toward the Southeast and Plains, where most selected counties sit.
    const u = 0.36 + r() * 0.5, v = 0.25 + r() * 0.6;
    if (!insideUS(u, v)) continue;
    const kind = placed % 5 === 0 ? "some" : placed % 3 === 0 ? "not" : "zero";
    const cx = ux + u * uw, cy = uy + v * uh, sz = 0.11;
    if (kind === "zero") rect(s, cx, cy, sz, sz, BLUE_D, { color: BLUE_D });
    else if (kind === "some") { rect(s, cx, cy, sz, sz, BLUE_M, { color: BLUE_D }); dot(s, cx + sz / 2, cy + sz / 2, 0.02, INK); }
    else rect(s, cx, cy, sz, sz, LIGHT, { color: "9CA3AF" });
    placed++;
  }
  // Solano County, CA: not evaluated
  rect(s, ux + 0.04 * uw, uy + 0.40 * uh, 0.13, 0.13, "FFFFFF", { dash: "dash", width: 1.25 });
  text(s, "Solano, CA (not eval.)", ux + 0.04 * uw + 0.18, uy + 0.40 * uh - 0.01, 1.3, 0.2, { fontSize: 9, color: GRAY });
  // Legend
  const ly = my + 2.5;
  const legend = [
    ["zero", "selected · no stations recorded"], ["some", "selected · some stations"],
    ["not", "not selected"], ["na", "not evaluated (missing data)"],
  ];
  legend.forEach(([k, label], i) => {
    const lx = mx + 0.25 + (i % 2) * 2.6, yy = ly + Math.floor(i / 2) * 0.3;
    if (k === "zero") rect(s, lx, yy, 0.16, 0.16, BLUE_D, { color: BLUE_D });
    if (k === "some") { rect(s, lx, yy, 0.16, 0.16, BLUE_M, { color: BLUE_D }); dot(s, lx + 0.08, yy + 0.08, 0.025, INK); }
    if (k === "not") rect(s, lx, yy, 0.16, 0.16, LIGHT, { color: "9CA3AF" });
    if (k === "na") rect(s, lx, yy, 0.16, 0.16, "FFFFFF", { dash: "dash", width: 1.25 });
    text(s, label, lx + 0.25, yy - 0.01, 2.3, 0.2, { fontSize: 10 });
  });

  // Table panel
  const tx = 6.25, ty = 3.35, tw = 6.65, th = 3.2;
  box(s, tx, ty, tw, th);
  text(s, [
    { text: "Sortable table. ", options: { bold: true, color: INK } },
    { text: "One row per county; default sort: ports/100k ascending." },
  ], tx + 0.12, ty + 0.08, 4.4, 0.22, { fontSize: 9.5, color: GRAY });
  s.addText("[x] show \"not evaluated\"", {
    x: tx + 4.6, y: ty + 0.05, w: 1.95, h: 0.26, isTextBox: true, margin: 2, fontSize: 9.5, color: RED,
    align: "center", valign: "middle", line: { color: RED, width: 1 },
  });
  const hdr = ["County", "St", "Stns", "Ports", "DC fast", "Pop.", "Ports /100k", "DC fast /100k", "Income", "Metro", "Status"];
  const rows = [
    ["Madison Co.", "IN", "3", "7", "1", "131,900", "5.3", "0.8", "$63,037", "Metro", "selected"],
    ["Lafourche Par.", "LA", "1", "2", "2", "96,252", "2.1", "2.1", "$63,135", "Metro", "selected"],
    ["White Co.", "AR", "4", "7", "0", "77,838", "9.0", "0.0", "$55,249", "Nonm.", "selected"],
    ["Iberia Par.", "LA", "0", "0", "0", "68,599", "0.0", "0.0", "$56,961", "Nonm.", "selected (0)"],
    ["Autauga Co.", "AL", "3", "13", "10", "59,947", "21.7", "16.7", "$72,481", "Metro", "not sel."],
    ["Solano Co.", "CA", "161", "–", "–", "451,918", "–", "–", "$100,401", "Metro", "not eval."],
  ];
  const cell = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 9, color: INK, margin: 0.03, valign: "middle" }, o) });
  const tableRows = [hdr.map(h => cell(h, { bold: true, fill: { color: "F3F4F6" } }))]
    .concat(rows.map(rw => rw.map((t, j) => cell(t, { align: j >= 2 && j <= 8 ? "right" : "left" }))));
  s.addTable(tableRows, {
    x: tx + 0.1, y: ty + 0.42, w: tw - 0.2,
    colW: [0.95, 0.28, 0.4, 0.42, 0.42, 0.62, 0.55, 0.58, 0.7, 0.5, 1.03],
    rowH: [0.4, 0.27, 0.27, 0.27, 0.27, 0.27, 0.27], border: { type: "solid", pt: 0.5, color: "D1D5DB" },
  });
  // Highlighted row (linked to the clicked county)
  box(s, tx + 0.06, ty + 0.42 + 0.4 + 0.27 - 0.02, tw - 0.12, 0.31, { color: RED, dash: "dash", width: 1.5 });
  text(s, "… scrolls; header stays fixed", tx + 0.15, ty + 2.4, 3, 0.2, { fontSize: 9.5, color: GRAY });
  text(s, "click a county on the map ↔ its row highlights and scrolls into view", tx + 0.15, ty + 2.75, tw - 0.3, 0.3, { fontSize: 10.5, color: RED });
  // Linking arrow between map and table
  line(s, mx + mw + 0.05, my + 1.4, tx - 0.05, my + 1.4, { color: RED, arrow: true, both: true, width: 1.75 });

  // Caption + source
  s.addText("These counties meet the selected screening criteria and may merit closer review. This does not prove a charging shortage. Travel demand, EV ownership, neighboring chargers, operating conditions, and uncertainty in the estimates are not fully represented.", {
    x: 0.4, y: 6.65, w: 12.5, h: 0.5, isTextBox: true, margin: 5, fontSize: 10.5, color: INK,
    line: { color: INK, width: 1 }, valign: "middle",
  });
  text(s, SOURCE, 0.4, 7.2, 9, 0.2, { fontSize: 9, color: GRAY });
}

// ================= Slide 2: Storyboard =================
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  text(s, "Storyboard: one scroll, one question per step", 0.4, 0.25, 10, 0.5, { fontSize: 28, bold: true });
  text(s, "★ = one of the three coordinated interactions (red frame) · gray text under the arrows = transition sentence", 0.4, 0.75, 11, 0.3, { fontSize: 12, color: GRAY });

  const PW = 2.95, PH = 2.4, XS = [0.4, 3.58, 6.76, 9.94], YS = [1.15, 4.1];
  const panels = [
    ["Intro", "4 cards: station, port, level, connector", "→ the vocabulary", false, "intro"],
    ["1. Q1 Where", "county port circles + state bars", "→ coasts and metros lead", false, "q1"],
    ["2. Q2 Per resident ★", "choropleth ↔ dot plot, count / rate toggle", "→ rankings reshuffle", true, "q2"],
    ["3. Q3 When", "opening-year bars + bulk-date note", "→ mostly recent (with caveats)", false, "q3"],
    ["4. Q4 How fast", "L1/L2/DC share bars + DC fast rate dots", "→ fast supply varies > 5×", false, "q4"],
    ["5. Q5 Who & which plug ★", "state dropdown → network bars + heatmap", "→ a few networks dominate", true, "q5"],
    ["6. Q6 Context", "2 scatterplots: income vs. rate, metro shape", "→ weak positive association", false, "q6"],
    ["7. Q7 Closer look ★", "sliders → map + table", "→ an adjustable shortlist", true, "q7"],
  ];
  const mini = (k, x, y, w, h) => {
    if (k === "intro") [0, 1, 2, 3].forEach(i => dot(s, x + 0.3 + i * 0.62, y + h / 2, 0.24, null));
    if (k === "q1" || k === "q2" || k === "q7") {
      usMap(s, x + 0.25, y + 0.05, w - 0.5, h - 0.1);
      const pts = [[0.25, 0.35], [0.45, 0.5], [0.62, 0.42], [0.78, 0.3], [0.7, 0.65], [0.15, 0.55]];
      pts.forEach(([u, v], i) => {
        const cx = x + 0.25 + u * (w - 0.5), cy = y + 0.05 + v * (h - 0.1);
        if (k === "q1") dot(s, cx, cy, 0.04 + (i % 3) * 0.03, BLUE_M);
        else rect(s, cx - 0.06, cy - 0.06, 0.12, 0.12, i % 2 ? BLUE_D : BLUE_M, { color: BLUE_D });
      });
    }
    if (k === "q3") {
      const hs = [0.1, 0.12, 0.14, 0.17, 0.22, 0.45, 0.95, 0.68, 0.85, 0.87, 0.94, 0.75];
      hs.forEach((v, i) => rect(s, x + 0.25 + i * 0.2, y + h - v * h, 0.15, v * h, i === 11 ? BLUE_L : BLUE_M, { dash: i === 11 ? "dash" : "solid" }));
    }
    if (k === "q4") {
      [0.72, 0.6, 0.66, 0.8].forEach((f, i) => {
        const yy = y + 0.05 + i * 0.24;
        rect(s, x + 0.2, yy, 1.6 * f, 0.17, BLUE_M);
        rect(s, x + 0.2 + 1.6 * f, yy, 1.6 * (1 - f), 0.17, BLUE_D);
        dot(s, x + 2.05 + ((i * 37) % 5) * 0.12, yy + 0.085, 0.05, INK);
      });
    }
    if (k === "q5") {
      [1.1, 0.8, 0.6, 0.4].forEach((l, i) => rect(s, x + 0.2, y + 0.05 + i * 0.24, l, 0.17, BLUE_M));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const c = [BLUE_L, BLUE_M, BLUE_D, "FFFFFF"][(i * 3 + j * 2) % 4];
        rect(s, x + 1.5 + j * 0.28, y + 0.05 + i * 0.24, 0.25, 0.2, c);
      }
    }
    if (k === "q6") {
      [0, 1].forEach(p => {
        const bx = x + 0.15 + p * 1.3;
        rect(s, bx, y + 0.02, 1.2, h - 0.04, null, { color: GRAY });
        for (let i = 0; i < 7; i++) {
          const u = ((i * 41 + p * 17) % 100) / 100, v = ((i * 67 + p * 29) % 100) / 100;
          if (i % 2) dot(s, bx + 0.1 + u * 1.0, y + 0.12 + v * (h - 0.25), 0.04, BLUE_M);
          else s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: bx + 0.06 + u * 1.0, y: y + 0.08 + v * (h - 0.25), w: 0.09, h: 0.08, fill: { type: "none" }, line: { color: "C2410C", width: 1 } });
        }
      });
    }
  };
  panels.forEach(([title, view, take, star, k], i) => {
    const x = XS[i % 4], y = YS[Math.floor(i / 4)];
    box(s, x, y, PW, PH, star ? { color: RED, width: 2.25 } : {});
    text(s, title, x + 0.12, y + 0.1, PW - 0.24, 0.3, { fontSize: 14, bold: true });
    mini(k, x, y + 0.5, PW, 0.95);
    text(s, view, x + 0.12, y + 1.55, PW - 0.24, 0.42, { fontSize: 11 });
    text(s, take, x + 0.12, y + 2.0, PW - 0.24, 0.25, { fontSize: 11, color: BLUE, bold: true });
  });
  const trans = [
    "Let's start with where chargers are.", "Big places have more people: divide by residents.",
    "When did these stations appear?", "Not all chargers are equal: how fast, which plug?",
    "Who runs them, and which cars can plug in?", "Does supply follow income or rurality?",
    "Which counties combine all three conditions?",
  ];
  // Row arrows + transition sentences under each gap
  [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]].forEach(([c, rIdx], n) => {
    const y = YS[rIdx] + PH / 2, x1 = XS[c] + PW + 0.02, x2 = XS[c + 1] - 0.02;
    line(s, x1, y, x2, y, { arrow: true, width: 1.5 });
    const t = trans[n < 3 ? n : n + 1];
    text(s, t, (x1 + x2) / 2 - 1.45, YS[rIdx] + PH + 0.05, 2.9, 0.2, { fontSize: 9.5, color: GRAY, align: "center", italic: true });
  });
  // Wrap arrow from Q3 to Q4
  const wy = 3.97, wx1 = XS[3] + PW / 2, wx0 = XS[0] + PW / 2;
  line(s, wx1, YS[0] + PH + 0.02, wx1, wy, { width: 1.5 });
  line(s, wx1, wy, wx0, wy, { width: 1.5 });
  line(s, wx0, wy, wx0, YS[1] - 0.02, { arrow: true, width: 1.5 });
  text(s, trans[3], 4.9, 3.78, 3.4, 0.18, { fontSize: 9.5, color: GRAY, align: "center", italic: true });

  text(s, "Each step: short heading + 2–3 sentences of text, then the view. Shared colors, units, and legends throughout.", 0.4, 6.95, 12, 0.25, { fontSize: 11 });
  text(s, SOURCE, 0.4, 7.2, 9, 0.2, { fontSize: 9, color: GRAY });
}

// ================= Slide 3: Intro explainer =================
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  text(s, "Before we start: four words you'll see in every chart", 0.4, 0.25, 11, 0.5, { fontSize: 28, bold: true });
  text(s, "Intro explainer (top of the article, before Q1)", 0.4, 0.75, 9, 0.3, { fontSize: 12, color: GRAY });

  const CW = 2.95, CH = 4.7, XS = [0.4, 3.58, 6.76, 9.94], Y = 1.2;
  const cards = [
    ["STATION", "a location (one pin on the map)", "83,666 public stations"],
    ["PORT", "one vehicle can charge at a time", "263,062 ports (~3.1 per station)"],
    ["CHARGING LEVEL", "how fast", "L1 0.3% · L2 69.5% · DC fast 30.2% of ports"],
    ["CONNECTOR", "the plug shape", "J1772 · CCS1 · CHAdeMO · NACS"],
  ];
  cards.forEach(([t, sub, stat], i) => {
    const x = XS[i];
    box(s, x, Y, CW, CH);
    text(s, t, x + 0.1, Y + 0.15, CW - 0.2, 0.4, { fontSize: 18, bold: true, align: "center" });
    text(s, sub, x + 0.1, Y + 0.6, CW - 0.2, 0.3, { fontSize: 11, color: GRAY, align: "center" });
    text(s, stat, x + 0.15, Y + CH - 0.75, CW - 0.3, 0.55, { fontSize: 12, color: BLUE, bold: true, align: "center" });
  });
  // Station: pin
  {
    const cx = XS[0] + CW / 2, cy = Y + 1.75;
    s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: cx - 0.28, y: cy + 0.1, w: 0.56, h: 0.75, flipV: true, fill: { color: BLUE_M }, line: { color: INK, width: 1.25 } });
    dot(s, cx, cy, 0.38, BLUE_M, { width: 1.25 });
    dot(s, cx, cy, 0.13, "FFFFFF");
    line(s, cx - 0.9, Y + 2.95, cx + 0.9, Y + 2.95, { width: 1.5 });
    text(s, "1 station = 1 dot on the map", XS[0] + 0.1, Y + 3.1, CW - 0.2, 0.3, { fontSize: 11, align: "center" });
  }
  // Port: one station, three ports, three cars
  {
    const x = XS[1];
    s.addText("1 station", { x: x + 0.35, y: Y + 1.1, w: CW - 0.7, h: 0.4, isTextBox: true, fontSize: 11, align: "center", valign: "middle", fill: { color: BLUE_L }, line: { color: INK, width: 1 } });
    [0, 1, 2].forEach(i => {
      const px = x + 0.55 + i * 0.75;
      rect(s, px + 0.12, Y + 1.7, 0.22, 0.55, BLUE_M, { width: 1 });
      rect(s, px, Y + 2.45, 0.46, 0.25, "FFFFFF", { width: 1 });
      dot(s, px + 0.1, Y + 2.72, 0.06, INK); dot(s, px + 0.36, Y + 2.72, 0.06, INK);
    });
    text(s, "3 ports = 3 cars at once", x + 0.1, Y + 3.1, CW - 0.2, 0.3, { fontSize: 11, align: "center" });
  }
  // Charging level: bars by speed
  {
    const x = XS[2];
    [["Level 1", 0.25, BLUE_L, "~40+ hours"], ["Level 2", 0.8, BLUE_M, "4–10 hours"], ["DC fast", 1.75, BLUE_D, "20–60 min"]].forEach(([l, w, c, t], i) => {
      const y = Y + 1.15 + i * 0.6;
      text(s, l, x + 0.15, y, 0.75, 0.25, { fontSize: 11 });
      rect(s, x + 0.95, y, w, 0.22, c, { width: 1 });
      text(s, t, x + 0.95, y + 0.27, 1.8, 0.2, { fontSize: 9.5, color: GRAY });
    });
    text(s, "bar length = charging speed; label = time to add ~200 miles", x + 0.1, Y + 3.0, CW - 0.2, 0.45, { fontSize: 10, color: GRAY, align: "center" });
  }
  // Connector: four plug faces
  {
    const x = XS[3];
    const plugs = [["J1772", 5], ["CCS1", 4], ["CHAdeMO", 2], ["NACS", 3]];
    plugs.forEach(([name, pins], i) => {
      const cx = x + 0.85 + (i % 2) * 1.25, cy = Y + 1.45 + Math.floor(i / 2) * 1.05;
      dot(s, cx, cy, 0.32, "FFFFFF", { width: 1.25 });
      for (let p = 0; p < pins; p++) {
        const a = (2 * Math.PI * p) / pins;
        dot(s, cx + 0.15 * Math.cos(a), cy + 0.15 * Math.sin(a), 0.045, INK);
      }
      text(s, name, cx - 0.5, cy + 0.36, 1.0, 0.2, { fontSize: 9.5, align: "center" });
    });
  }
  text(s, "Note: ports describe physical supply only, not use, reliability, or waiting time.", 0.4, 6.1, 12, 0.25, { fontSize: 12 });
  text(s, "Hover a card: one-sentence definition + national total from the snapshot.", 0.4, 6.4, 12, 0.25, { fontSize: 12, color: RED });
  text(s, SOURCE, 0.4, 7.2, 9, 0.2, { fontSize: 9, color: GRAY });
}

pres.writeFile({ fileName: out }).then(f => console.log("wrote " + f));
