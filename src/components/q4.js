import * as d3 from "d3";

const greens = ["#e8f2d8", "#c8dfae", "#9fc68e", "#6ba67b", "#3c805f", "#185641"];
const missing = "#d8ded8";
const levels = [
  {key: "l1_ports", label: "Level 1", color: "#ced3c2"},
  {key: "l2_ports", label: "Level 2", color: "#7ead85"},
  {key: "dcfc_ports", label: "DC fast", color: "#d9a446"}
];
const metrics = {
  dc: {title: "DC fast ports per 100,000 residents", limits: [10, 20, 30, 40, 50], labels: ["0–10", ">10–20", ">20–30", ">30–40", ">40–50", ">50"]},
  l2: {title: "Level 2 share of recorded ports", limits: [0.5, 0.6, 0.7, 0.8, 0.9], labels: ["0–50%", ">50–60%", ">60–70%", ">70–80%", ">80–90%", ">90–100%"]}
};
const number = d3.format(",");
const decimal = d3.format(".1f");
export function percent(value) {
  return value > 0 && value < 0.001 ? "<0.1%" : d3.format(".1%")(value);
}
export function parseState(row) {
  const result = {...row, complete: String(row.ports_complete).toLowerCase() === "true"};
  for (const key of ["stations", "stations_ports_incomplete", "l1_ports", "l2_ports", "dcfc_ports", "total_ports", "population"]) {
    result[key] = row[key] === "" || row[key] == null ? null : Number(row[key]);
  }
  return result;
}
// Compute from counts instead of rounding the CSV's already rounded shares.
export function metricValue(row, metric) {
  if (!row?.complete) return null;
  const count = metric === "dc" ? row.dcfc_ports : row.l2_ports;
  const denominator = metric === "dc" ? row.population : row.total_ports;
  if (!Number.isFinite(count) || !(denominator > 0)) return null;
  return count / denominator * (metric === "dc" ? 100000 : 1);
}
export function colorFor(row, metric) {
  const value = metricValue(row, metric);
  return value == null ? missing : greens[d3.bisectLeft(metrics[metric].limits, value)];
}
function valueText(row, metric) {
  const value = metricValue(row, metric);
  return value == null ? (row && !row.complete ? "Incomplete counts" : "No valid data") : metric === "dc" ? `${decimal(value)} ports / 100k` : `${percent(value)} Level 2`;
}

export function createQ4(rawRows, geography) {
  const rows = rawRows.map(parseState);
  const byState = new Map(rows.map(row => [row.state, row]));
  let selected = "NY";
  let metric = "dc";
  const root = d3.create("div").attr("class", "q4-dashboard");
  root.html(`<div class="q4-grid">
    <section class="map-panel panel" aria-label="State charging map">
      <div class="map-heading"><div><h2>The charging landscape</h2><p>Select a state to view its charging profile.</p></div>
      <div class="metric-controls" role="group" aria-label="Map metric">
        <button type="button" data-metric="dc">DC fast ports / 100k</button><button type="button" data-metric="l2">Level 2 share</button>
      </div></div>
      <div class="map-tools"><label>Selected state <select aria-label="Selected state"></select></label><button type="button" class="dc-button"></button></div>
      <div class="map-wrap"><svg class="state-map" viewBox="0 0 960 600" role="group" aria-label="Interactive United States map"></svg><div class="map-tooltip" role="tooltip" hidden></div></div>
      <div class="map-legend"></div><p class="map-footnote">AK / HI shown as insets · Click a state, or use the state selector.</p>
    </section>
    <section class="profile panel" aria-live="polite" aria-label="Selected state charging profile"></section>
  </div>`);
  const select = root.select("select");
  select.selectAll("option").data([...rows].sort((a,b) => d3.ascending(a.state_name,b.state_name))).join("option").attr("value",d=>d.state).text(d=>d.state_name);
  select.on("change", event => {selected=event.target.value;update();});
  root.selectAll("[data-metric]").on("click", event => {metric=event.currentTarget.dataset.metric;update();});
  root.select(".dc-button").on("click", () => {selected="DC";update();});

  // AlbersUsa puts AK and HI as insets
  const projection=d3.geoAlbersUsa().fitExtent([[12,20],[948,580]],geography);
  const path=d3.geoPath(projection);
  const map=root.select(".state-map");
  const tooltip=root.select(".map-tooltip");
  // Position relative to the map wrapper; flip at edges to keep the tooltip visible.
  function showTooltip(event, feature) {
    const row=byState.get(String(feature.id));
    tooltip.property("hidden",false).text(`${row.state_name} · ${valueText(row,metric)}`);
    const bounds=root.select(".map-wrap").node().getBoundingClientRect();
    const target=event.currentTarget.getBoundingClientRect();
    const x=(event.type==="focus" ? target.left+target.width/2 : event.clientX)-bounds.left;
    const y=(event.type==="focus" ? target.top+target.height/2 : event.clientY)-bounds.top;
    const tip=tooltip.node().getBoundingClientRect();
    const gap=14, padding=8;
    let left=x+gap, top=y+gap;
    if(left+tip.width>bounds.width-padding) left=x-tip.width-gap;
    if(top+tip.height>bounds.height-padding) top=y-tip.height-gap;
    left=Math.max(padding,Math.min(left,bounds.width-tip.width-padding));
    top=Math.max(padding,Math.min(top,bounds.height-tip.height-padding));
    tooltip.style("left",`${left}px`).style("top",`${top}px`);
  }
  const features=geography.features;
  const idFor=f=>String(f.id);
  if (features.some(f=>!byState.has(idFor(f)))) throw new Error("State geometry does not match the data table.");
  const states=map.selectAll("path").data(features).join("path")
    .attr("class","state").attr("d",path).attr("data-state",idFor)
    .attr("role","button").attr("tabindex",0)
    .on("click",(_,f)=>{selected=idFor(f);update();})
    .on("keydown",(event,f)=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();selected=idFor(f);update();}})
    .on("pointerenter pointermove focus",showTooltip)
    .on("pointerleave blur",()=>tooltip.property("hidden",true));
  map.append("g").attr("class","state-labels").attr("aria-hidden","true").selectAll("text")
    .data(features.filter(f=>["CA","TX","FL","LA","AK","HI","NV","WA","CO","IL","NY"].includes(idFor(f))))
    .join("text").attr("transform",f=>`translate(${path.centroid(f)})`).text(idFor);

  // recolor the map and rebuild the state card
  function update() {
    const row=byState.get(selected);
    select.property("value",selected);
    root.selectAll("[data-metric]").attr("aria-pressed",function(){return String(this.dataset.metric===metric);});
    states.attr("fill",f=>colorFor(byState.get(idFor(f)),metric)).classed("selected",f=>idFor(f)===selected)
      .attr("aria-pressed",f=>String(idFor(f)===selected))
      .attr("aria-label",f=>`${byState.get(idFor(f)).state_name}: ${valueText(byState.get(idFor(f)),metric)}`);
    states.filter(f=>idFor(f)===selected).raise();
    root.select(".state-labels").raise();
    tooltip.property("hidden",true);
    root.select(".dc-button").text(`DC · ${valueText(byState.get("DC"),metric)}`).attr("aria-pressed",String(selected==="DC"));
    const legend=root.select(".map-legend");
    legend.html("").append("p").attr("class","legend-title").text(metrics[metric].title);
    const swatches=legend.append("div").attr("class","legend-swatches");
    const bins=swatches.selectAll("div").data(metrics[metric].labels).join("div");
    bins.append("span").attr("class","swatch").style("background",(_,i)=>greens[i]);
    bins.append("small").text(d=>d);
    const na=swatches.append("div");na.append("span").attr("class","swatch").style("background",missing);na.append("small").text("Incomplete / unavailable");

    const profile=root.select(".profile");
    // The headline follows the map metric so the panel and the legend name the same measure.
    const rate=metricValue(row,metric);
    const rateLabel=metric==="dc"?"DC fast ports<br><small>per 100k residents</small>":"Level 2 share<br><small>of recorded ports</small>";
    profile.html(`<div class="state-card"><div class="eyebrow">SELECTED STATE <span class="state-code"></span></div><h2 class="state-name"></h2><div class="rate-line"><strong class="rate"></strong><span class="rate-label">${rateLabel}</span></div></div>
      <div class="stat-pair"><div><strong class="stations"></strong><span>public stations</span></div><div><strong class="ports"></strong><span>${row.complete?"recorded ports":"recorded port subtotal"}</span></div></div>
      <div class="mix"><h3>Charging-level mix</h3><p class="mix-caption"></p><div class="battery"><svg viewBox="0 0 400 32" role="img" aria-label="Charging-level shares"></svg></div><div class="level-list"></div></div><p class="population"></p><p class="quality-note"></p>`);
    profile.select(".state-code").text(row.state);
    profile.select(".state-name").text(row.state_name);
    profile.select(".rate").text(rate==null?"n/a":metric==="dc"?decimal(rate):percent(rate));
    profile.select(".stations").text(row.stations==null?"n/a":number(row.stations));
    profile.select(".ports").text(row.total_ports==null?"n/a":number(row.total_ports));
    const validMix=row.complete&&row.total_ports>0&&levels.every(l=>Number.isFinite(row[l.key]));
    profile.select(".mix-caption").text(validMix?"Share of recorded ports":"Shares unavailable; recorded counts shown below.");
    let start=0;
    const mix=levels.map(l=>{const count=row[l.key];const share=validMix?count/row.total_ports:null;const item={...l,count,share,start};start+=share??0;return item;});
    profile.select(".battery").property("hidden",!validMix);
    profile.select(".battery svg").selectAll("rect").data(validMix?mix:[]).join("rect")
      .attr("x",d=>400*d.start).attr("width",d=>400*d.share).attr("height",32).attr("fill",d=>d.color)
      .append("title").text(d=>`${d.label}: ${percent(d.share)}`);
    const levelRows=profile.select(".level-list").selectAll("div").data(mix).join("div").attr("class","level-row");
    levelRows.append("span").attr("class","level-name").each(function(d){d3.select(this).append("i").style("background",d.color);d3.select(this).append("span").text(d.label);});
    levelRows.append("span").text(d=>d.count==null?"n/a":number(d.count));
    levelRows.append("span").text(d=>d.share==null?"n/a":percent(d.share));
    profile.select(".population").text(`Population · ${row.population==null?"n/a":number(row.population)}`);
    profile.select(".quality-note").text(row.complete?"":`Incomplete counts: ${number(row.stations_ports_incomplete)} station(s) have missing port counts. Subtotals are shown; rates and shares are withheld.`);
  }
  update();
  return root.node();
}
