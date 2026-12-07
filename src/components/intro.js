import * as d3 from 'd3';

const integer = d3.format(',');
const CONNECTORS = ['CCS1', 'CHAdeMO', 'J1772', 'NACS', 'Other'];
const LEVELS = [
  {key: 'l1', label: 'L1', color: '#c9d7ca'},
  {key: 'l2', label: 'L2', color: '#7ead85'},
  {key: 'dcfc', label: 'DC fast', color: '#193c34'}
];

// Storyline: transitions are copied from the storyboard table in docs/M2_report.md §2.
const OPENING = "Let's start with where chargers are.";
const STORY = [
  {name: 'Geographic distribution', next: 'But big places have more people. What if we divide by residents?', href: './q1'},
  {name: 'Population-adjusted supply', next: 'When did these stations appear?', href: './q2'},
  {name: 'Opening dates', next: 'Not all chargers are equal. How fast, and which plug?', href: './q3'},
  {name: 'Charging-level mix', next: 'Who runs them, and which cars can plug in?', href: './q4'},
  {name: 'Networks and connectors', next: 'Does supply follow income or rurality?', href: './q5'},
  {name: 'Income and rural–urban context', next: 'Which counties combine all three conditions?', href: './q6'},
  {name: 'Counties for a closer look', next: 'Conclusion', href: './q7'}
];

export function vocabularyCounts(states, networks) {
  const us = networks.areas.US;
  return {
    stations: d3.sum(states, d => +d.stations),
    ports: d3.sum(states, d => +d.total_ports),
    levels: {
      l1: d3.sum(states, d => +d.l1_ports),
      l2: d3.sum(states, d => +d.l2_ports),
      dcfc: d3.sum(states, d => +d.dcfc_ports)
    },
    connectors: CONNECTORS.map((name, i) => ({name, stations: d3.sum(us, n => n.counts[i])}))
  };
}

const pct = d3.format('.1%');

function drawDiagram(host, v) {
  const share = d3.sum(Object.values(v.levels));
  const boxes = [
    {title: 'Station', def: 'A site with one or more chargers.', big: integer(v.stations), unit: 'stations'},
    {title: 'Port', def: 'One plug that charges one vehicle at a time.', big: integer(v.ports), unit: 'ports'},
    {title: 'Charging level', def: 'Speed class: L1, L2 or DC fast.', big: integer(v.levels.dcfc), unit: 'DC fast ports', levels: true},
    {title: 'Connector', def: 'The plug shape a vehicle needs.', unit: 'stations listing each plug', connectors: true}
  ];
  const card = d3.select(host).append('div').attr('class', 'intro-boxes').selectAll('div.intro-box').data(boxes).join('div')
    .attr('class', 'intro-box');
  card.append('h3').attr('class', 'intro-title').text(d => d.title);
  card.append('p').attr('class', 'intro-def').text(d => d.def);
  const counted = card.filter(d => !d.connectors);
  counted.append('p').attr('class', 'intro-number').text(d => d.big);
  counted.append('p').attr('class', 'intro-unit').text(d => d.unit);

  const levels = card.filter(d => d.levels);
  let acc = 0;
  const segments = LEVELS.map(d => {
    const width = v.levels[d.key] / share * 100;
    const segment = {...d, x: acc, width};
    acc += width;
    return segment;
  });
  levels.append('svg').attr('class', 'intro-bar').attr('viewBox', '0 0 100 12').attr('preserveAspectRatio', 'none')
    .attr('role', 'img').attr('aria-label', 'Share of ports by charging level')
    .selectAll('rect').data(segments).join('rect').attr('class', 'intro-seg')
    .attr('x', d => d.x).attr('width', d => d.width)
    .attr('height', 12).style('fill', d => d.color)
    .append('title').text(d => `${d.label}: ${integer(v.levels[d.key])} ports`);
  levels.append('p').attr('class', 'intro-unit intro-share')
    .text(LEVELS.map(d => `${d.label} ${pct(v.levels[d.key] / share)}`).join(' · '));

  card.filter(d => d.connectors).append('p').attr('class', 'intro-unit').text(d => d.unit);
  card.filter(d => d.connectors).append('ul').attr('class', 'intro-connectors').selectAll('li').data(v.connectors).join('li')
    .html(d => `<span>${d.name}</span><strong>${integer(d.stations)}</strong>`);

  // Arrows between consecutive boxes (hidden when the boxes stack).
  card.filter((d, i) => i < boxes.length - 1).append('svg').attr('class', 'intro-arrow').attr('viewBox', '0 0 24 12')
    .attr('aria-hidden', 'true').append('line').attr('class', 'intro-link')
    .attr('x1', 1).attr('x2', 21).attr('y1', 6).attr('y2', 6);
  card.selectAll('svg.intro-arrow').append('path').attr('class', 'intro-head').attr('d', 'M15 1 23 6 15 11');
}

export function createIntro(states, networks) {
  const v = vocabularyCounts(states, networks);
  const incomplete = d3.sum(states, d => +d.stations_ports_incomplete);
  const root = d3.create('div').attr('class', 'intro');
  const diagram = root.append('div').attr('class', 'panel intro-panel');
  drawDiagram(diagram.node(), v);
  diagram.append('p').attr('class', 'intro-note')
    .text(`California’s port counts are a subtotal: ${incomplete} station there has incomplete port data. Connector figures count stations that list each plug, so a station can appear under several.`);

  root.append('h2').attr('class', 'intro-heading').text('Storyline');
  root.append('p').attr('class', 'intro-lead').text(OPENING);
  const li = root.append('ol').attr('class', 'intro-story').selectAll('li').data(STORY).join('li');
  li.each(function (d, i) {
    const item = d3.select(this);
    item.append('span').attr('class', 'intro-q').text(`Q${i + 1}`);
    item.append(() => document.createTextNode(' '));
    const title = item.append('span').attr('class', 'intro-name');
    title.append('a').attr('href', d.href).text(d.name);
    item.append(() => document.createTextNode(' '));
    item.append('span').attr('class', 'intro-next').text(d.next);
  });
  return root.node();
}
