export const connectors=[
  {code:'J1772COMBO',label:'CCS1'}, {code:'CHADEMO',label:'CHAdeMO'},
  {code:'J1772',label:'J1772'}, {code:'TESLA',label:'NACS'}, {code:'OTHER',label:'Other*'}
];
export function aggregateStations(stations){
  const areas=new Map(),seen=new Set();
  for(const station of stations){
    if(seen.has(station.station_id)) throw Error(`Duplicate station ID: ${station.station_id}`);
    seen.add(station.station_id);
    const listed=new Set((station.connectors||'').trim().split(/\s+/).filter(Boolean));
    const flags=connectors.slice(0,4).map(c=>listed.has(c.code));
    flags.push([...listed].some(code=>!connectors.slice(0,4).some(c=>c.code===code)));
    for(const area of [station.state,'US']){
      if(!areas.has(area))areas.set(area,new Map());
      const networks=areas.get(area),name=station.network||'Unknown network';
      if(!networks.has(name))networks.set(name,{network:name,stations:0,known:0,counts:[0,0,0,0,0]});
      const row=networks.get(name);row.stations++;if(listed.size)row.known++;
      flags.forEach((present,i)=>{if(present)row.counts[i]++;});
    }
  }
  return Object.fromEntries([...areas].map(([area,rows])=>[area,[...rows.values()].sort((a,b)=>b.stations-a.stations || a.network.localeCompare(b.network))]));
}
export function displayNetworks(networks){
  const sorted=[...networks].sort((a,b)=>b.stations-a.stations || a.network.localeCompare(b.network));
  const shown=sorted.slice(0,10);
  // Keep Non-Networked identifiable even when it falls outside the top ten.
  const independent=sorted.find(d=>d.network==='Non-Networked');
  if(independent&&!shown.includes(independent))shown.push(independent);
  const remainder=sorted.filter(d=>!shown.includes(d));
  if(remainder.length)shown.push({network:'All other networks',stations:remainder.reduce((s,d)=>s+d.stations,0),known:remainder.reduce((s,d)=>s+d.known,0),counts:connectors.map((_,i)=>remainder.reduce((s,d)=>s+d.counts[i],0)),grouped:remainder.length});
  return shown;
}
export function share(count,known){return known>0?count/known:null;}
