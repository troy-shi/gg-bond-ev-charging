import * as d3 from 'd3';
import {connectors,displayNetworks,share} from './q5-data.js';
const number=d3.format(','),pct=d3.format('.1%');
const color=d3.scaleLinear().domain([0,1]).range(['#eef5e4','#25745c']).clamp(true);
export function createQ5(data,stateRows){
  const root=d3.create('div').attr('class','q5-dashboard');
  root.html(`<div class="q5-controls"><label><span class="sr-only">State or national view</span><select aria-label="State or national view"></select></label><span class="q5-summary" aria-live="polite"></span></div>
    <section class="panel q5-panel" aria-label="Network size and connector availability"><div class="q5-scroll"><svg class="network-chart" role="group" aria-label="Station counts and connector shares by network"></svg></div>
    <div class="q5-bottom"><span class="q5-row-note"></span><div class="q5-legend"><p>Share of stations with known connector information</p><div class="q5-swatches"></div></div></div>
    <p class="q5-help">Hover over a bar or connector cell to see its counts.</p><div class="q5-tooltip" role="tooltip" hidden></div></section>
    <div class="q5-reading"><p>A station can list several connectors, so rows can exceed 100%. Listed plugs do not guarantee vehicle access.</p><p>*Other counts stations listing at least one connector outside CCS1, CHAdeMO, J1772 and NACS. Each station is counted once.</p><p class="q5-missing"></p></div>`);
  // US first, then states A–Z
  const options=[{state:'US',state_name:'United States (all)'},...stateRows.map(d=>({state:d.state,state_name:`${d.state_name} (${d.state})`})).sort((a,b)=>d3.ascending(a.state_name,b.state_name))];
  const select=root.select('select');
  select.selectAll('option').data(options).join('option').attr('value',d=>d.state).text(d=>d.state_name);
  select.property('value','NY').on('change',event=>render(event.target.value));
  const svg=root.select('svg'),tip=root.select('.q5-tooltip');
  const legend=root.select('.q5-swatches').selectAll('div').data([0,.25,.5,.75,1,null]).join('div');
  legend.append('i').style('background',d=>d==null?'#d8ded8':color(d));
  legend.append('span').text(d=>d==null?'n/a':d3.format('.0%')(d));
  function hide(){tip.property('hidden',true);}
  function tooltip(event,text){
    tip.text(text).property('hidden',false);
    const bounds=root.select('.q5-panel').node().getBoundingClientRect();
    const target=event.currentTarget.getBoundingClientRect();
    const x=(event.type==='focus'?target.left+target.width/2:event.clientX)-bounds.left;
    const y=(event.type==='focus'?target.top+target.height/2:event.clientY)-bounds.top;
    const box=tip.node().getBoundingClientRect();
    let left=x+14,top=y+14;
    if(left+box.width>bounds.width-8)left=x-box.width-14;
    if(top+box.height>bounds.height-8)top=y-box.height-14;
    tip.style('left',`${Math.max(8,Math.min(left,bounds.width-box.width-8))}px`).style('top',`${Math.max(8,Math.min(top,bounds.height-box.height-8))}px`);
  }
  root.select('.q5-scroll').on('scroll',hide);
  // redraw the chart for one state (or US)
  function render(area){
    hide();svg.selectAll('*').remove();
    const all=data.areas[area]||[],rows=displayNetworks(all);
    const total=d3.sum(all,d=>d.stations),known=d3.sum(all,d=>d.known);
    const areaName=options.find(d=>d.state===area)?.state_name||area;
    root.select('.q5-summary').text(`${number(total)} stations · ${all.length} network categories`);
    root.select('.q5-missing').text(`${areaName}: ${number(total-known)} stations with missing connector information. Gray cells indicate no known connector information.`);
    const extra=all.findIndex(d=>d.network==='Non-Networked')>=10;
    root.select('.q5-row-note').text(all.length>10?`Top 10${extra?' + Non-Networked':''} + all other networks`:`All ${all.length} network categories`);
    // layout: network name | station bar | connector heatmap
    const width=1400,top=70,rowHeight=49,barX=280,barWidth=350,heatX=735,cellWidth=125;
    const bottom=top+rows.length*rowHeight;
    svg.attr('viewBox',`0 0 ${width} ${bottom+65}`);
    const scale=d3.scaleLinear().domain([0,d3.max(rows,d=>d.stations)||1]).nice(4).range([0,barWidth]);
    svg.append('text').attr('class','q5-column').attr('x',8).attr('y',32).text('NETWORK');
    svg.append('text').attr('class','q5-column').attr('x',barX).attr('y',32).text('STATIONS');
    svg.append('g').selectAll('text').data(connectors).join('text').attr('class','q5-connector-title')
      .attr('x',(_,i)=>heatX+i*cellWidth+(cellWidth-12)/2).attr('y',32).attr('text-anchor','middle').text(d=>d.label);
    const groups=svg.selectAll('.network-row').data(rows).join('g').attr('class','network-row').attr('data-network',d=>d.network).attr('transform',(_,i)=>`translate(0,${top+i*rowHeight})`);
    groups.append('rect').attr('class','q5-row-bg').attr('x',0).attr('y',-4).attr('width',width).attr('height',rowHeight-4).attr('rx',8).attr('fill',(_,i)=>i%2===0?'#f6f8f2':'white');
    groups.append('text').attr('class','network-name').attr('x',8).attr('y',24).text(d=>d.network);
    groups.append('rect').attr('class','station-bar').attr('x',barX).attr('y',5).attr('height',29).attr('rx',5)
      .attr('width',d=>scale(d.stations)).attr('fill',d=>d.network==='Non-Networked'?'#a8b1a6':'#7ead85');
    groups.append('text').attr('class','station-count').attr('x',d=>barX+scale(d.stations)+10).attr('y',25).text(d=>number(d.stations));
    // transparent rect so the whole bar area is hoverable
    groups.append('rect').attr('class','bar-target').attr('x',barX).attr('width',heatX-barX-25).attr('height',40).attr('fill','transparent').attr('tabindex',0)
      .attr('role','img').attr('aria-label',d=>`${d.network}: ${number(d.stations)} stations; ${number(d.known)} with known connector information.`)
      .on('pointerenter pointermove focus',(event,d)=>tooltip(event,`${d.network}: ${number(d.stations)} stations; ${number(d.known)} with known connector information.${d.grouped?` Combined across ${d.grouped} network categories.`:''}`))
      .on('pointerleave blur',hide);
    // one cell per connector, color = share of stations
    const cells=groups.selectAll('.connector-cell').data(row=>connectors.map((c,i)=>({row,connector:c,count:row.counts[i],value:share(row.counts[i],row.known),i})))
      .join('g').attr('class','connector-cell').attr('data-connector',d=>d.connector.code).attr('transform',d=>`translate(${heatX+d.i*cellWidth},0)`)
      .attr('tabindex',0).attr('role','img').attr('aria-label',cellText)
      .on('pointerenter pointermove focus',(event,d)=>tooltip(event,cellText(d))).on('pointerleave blur',hide);
    cells.append('rect').attr('width',cellWidth-12).attr('height',39).attr('rx',8).attr('fill',d=>d.value==null?'#d8ded8':color(d.value));
    cells.append('text').attr('x',(cellWidth-12)/2).attr('y',25).attr('text-anchor','middle').attr('fill',d=>d.value!=null&&d.value>.65?'white':'#193c34').text(d=>d.value==null?'n/a':pct(d.value));
    svg.append('g').attr('class','q5-axis').attr('transform',`translate(${barX},${bottom+16})`).call(d3.axisBottom(scale).ticks(4).tickFormat(d=>d>=1000?`${d/1000}k`:String(d)).tickSizeOuter(0));
  }
  function cellText(d){
    const label=d.connector.code==='OTHER'?'Other connectors':d.connector.label;
    return d.value==null?`${d.row.network} / ${label}: n/a — no stations with known connector information.`:`${d.row.network} / ${label}: ${number(d.count)} of ${number(d.row.known)} stations (${pct(d.value)}).`;
  }
  render('NY');
  return root.node();
}
