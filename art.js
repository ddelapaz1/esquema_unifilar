const paths = {
  down: 'm6 9 6 6 6-6', right: 'm9 6 6 6-6 6', close: 'M6 6l12 12M6 18 18 6',
  cloud: 'M7 18H6a5 5 0 0 1-.7-9.95A7 7 0 0 1 18.6 9a4.5 4.5 0 0 1 .4 9H17m-8-3 2 2 4-5',
  undo: 'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v2', redo: 'm15 5 5 5-5 5m5-5H10a6 6 0 0 0-6 6v2',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  check: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM7.5 12l3 3 6-6',
  search: 'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5',
  panel: 'M5 3.5h14A2.5 2.5 0 0 1 21.5 6v12a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 18V6A2.5 2.5 0 0 1 5 3.5ZM9 4v16',
  pointer: 'M4 3l16.5 8-7 2.5-2.5 7Z', hand: 'M7.5 12V5a1.6 1.6 0 0 1 3.2 0v5-7a1.6 1.6 0 0 1 3.2 0v7-5.5a1.6 1.6 0 0 1 3.2 0V11 7a1.6 1.6 0 0 1 3.2 0v7c0 5-3 8-7 8-3 0-5-1-7-4l-3.5-5a1.8 1.8 0 0 1 2.7-2.4l2 2.1',
  link: 'M7 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM22 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM7 5h3a2 2 0 0 1 2 2v10a2 2 0 0 0 2 2h3',
  text: 'M4 8V4h16v4m-8-4v16m-4 0h8', trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2', plus: 'M5 12h14M12 5v14', minus: 'M5 12h14',
  fit: 'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5',
  antenna: 'M6 21 12 9l6 12M8 17h8m-4-9v1M8 5a5 5 0 0 0 0 7m8-7a5 5 0 0 1 0 7M5 2a9 9 0 0 0 0 13M19 2a9 9 0 0 1 0 13',
  radio: 'M5 4h14v16H5zM9 8v7m3-7v7m3-7v7M8 2v2m8-2v2M8 20v2m8-2v2',
  server: 'M3 4h18v6H3zM3 14h18v6H3zM6 7h.5M6 17h.5',
  cabinet: 'M5 2h14v19H5zM8 6h8m-8 3h8m-1 6v2M9 21v1m6-1v1',
  split: 'M9 3h6v5H9zM2 16h6v5H2zm14 0h6v5h-6zM12 8v4m-7 4v-4h14v4',
  bolt: 'M13 2 4 14h7l-1 8 10-13h-8Z', plug: 'M5 12l7 7 5-5a4 4 0 0 0 0-6l-1-1a4 4 0 0 0-6 0ZM4 20l5-5m6-9 4-4m-1 7 4-4',
  cable: 'M2 3h6v5H2zM5 8v8a4 4 0 0 0 8 0V8a3.5 3.5 0 0 1 7 0v8m-3 0h6v5h-6z',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4.2 2.7c-1 .4-1.2 1-1.2 2M12 17v.2',
  grid: 'M4 4h.3M12 4h.3M20 4h.3M4 12h.3m7.7 0h.3m7.7 0h.3M4 20h.3m7.7 0h.3m7.7 0h.3',
  grip: 'M9 5h.2M15 5h.2M9 12h.2m5.8 0h.2M9 19h.2m5.8 0h.2',
  edit: 'M15 5l4 4M4 16 17 3a1.5 1.5 0 0 1 2 0l2 2a1.5 1.5 0 0 1 0 2L8 20l-5 1Z',
  open: 'M3 18V5h6l3 3h8v3M3 20l3-9h16l-3 9Z', warning: 'M12 3 1 21h22ZM12 10v4m0 3v.2',
  box: 'm12 2 9 5v10l-9 5-9-5V7Zm0 10 9-5m-9 5L3 7m9 5v10',
  image: 'M3 3h18v18H3zM3 18l6-6 4 4 3-3 5 5M16 8h.1',
  file: 'M5 2h9l5 5v15H5zM14 2v6h5M9 13h6m-6 4h6'
};

function icon(name, size = 18) {
  return `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${['grip','grid'].includes(name) ? 3 : 1.8}" fill="${name === 'pointer' ? 'currentColor' : 'none'}"><path d="${paths[name]}"/></svg>`;
}

const repeat = (count, draw) => Array.from({length: count}, (_, index) => draw(index)).join('');
function gradient(name, colors, vertical = false) {
  return `<linearGradient id="${name}" ${vertical ? 'x2="0" y2="1"' : ''}>${colors.map((color, index) => `<stop offset="${index / (colors.length - 1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`;
}

function hardware(item) {
  const {width, height, shape, variant} = item;
  const metal = 'fill="url(#metal)" stroke="#788695" stroke-width=".8"';
  const casing = 'fill="url(#case)" stroke="#8995a2" stroke-width="1"';
  const bolt = (left, top) => `<circle cx="${left}" cy="${top}" r="1.6" fill="#7c8792"/><path d="M${left-1} ${top+.5}l2-1" stroke="#fff" stroke-width=".7"/>`;
  const mark = item.brand === 'Ericsson' ? `<g fill="#173d78" transform="skewY(-18)">${repeat(3, index => `<rect y="${index*3}" width="9" height="2.2" rx="1"/>`)}</g>` : '<path fill="#d93640" d="M0 1 4 4 2-1 5 3 5-2 6 3 9-1 7 4 11 1 8 6H2Z"/>';
  if (shape === 'panel') return `
    <path d="M5 9h10v113H5z" ${metal}/>
    ${[16,101].map(top => `<g transform="translate(0 ${top})"><rect x=".5" width="20" height="15" rx="2" ${metal}/><path d="M1 4h17M1 11h17" stroke="#657487"/>${bolt(4,7)}</g>`).join('')}
    <rect x="10" y="2" width="${width-16}" height="129" rx="5" ${metal}/>
    <rect x="14" y="1" width="${width-15}" height="130" rx="6" fill="url(#radome)" stroke="#95a2b1"/>
    <path d="M16 7H${width-3}M16 125H${width-3}" stroke="#b4bfca" stroke-width=".8"/>
    <path d="M19 9v114" stroke="white" stroke-width="2"/><path d="M${width-5} 8v115" stroke="#acb6c1" stroke-width=".8"/>
    <rect x="${width/2-3}" y="111" width="14" height="6" rx="1" fill="#eef1f4" stroke="#c6cfd6" stroke-width=".5"/>
    <path d="M${width/2-1} 114h10" stroke="${['#22518c','#22518c','#cb3039','#16489d','#25334c','#4395b8'][variant]}" stroke-width="2"/>
    ${repeat(item.ports.length, index => `<rect x="${width/2 + portOffset(item, index)-4}" y="131" width="8" height="8" ${metal}/>`)} `;
  if (shape === 'radio') {
    const horizontal = variant === 2;
    const fins = variant === 1 ? 19 : 15;
    return `
    <rect x="7" y="10" width="85" height="83" rx="6" ${metal}/>
    ${repeat(item.ports.length-1, index => `<rect x="${44+portOffset(item, index)}" y="1" width="8" height="10" rx="1" ${metal}/>`)}
    ${[18,74].map(top => `<rect x="2" y="${top}" width="92" height="13" rx="2" ${metal}/>`).join('')}
    <rect x="6" y="7" width="83" height="88" rx="5" ${casing}/>
    <rect x="10" y="11" width="75" height="79" rx="3" fill="#b7c1ca" stroke="#84909c"/>
    <g transform="${horizontal ? 'translate(97 3) rotate(90)' : ''}">
    ${repeat(fins, index => `<rect x="${11+index*74/fins}" y="12" width="${74/fins-.6}" height="77" rx="1" fill="url(#fin)"/>`)} </g>
    <rect x="${variant === 3 ? 9 : 6}" y="${variant === 1 ? 58 : 66}" width="83" height="22" rx="2" ${casing}/>
    <g transform="translate(13 ${variant === 1 ? 66 : 74})">${mark}<rect x="38" y="-3" width="31" height="11" fill="#f9fcff" stroke="#bbc4cd"/>
    ${repeat(10, index => `<path d="M${41+index*2.5} -1v5" stroke="#59697c" stroke-width="${index%3 ? .7 : 1.5}"/>`)}</g>
    ${bolt(10,11)}${bolt(85,11)}${bolt(10,91)}${bolt(85,91)}
    ${repeat(5,index => `<rect x="${15+index*14}" y="95" width="10" height="6" rx="1" ${metal}/>`)}
    <rect x="41" y="96" width="14" height="7" rx="1" fill="#556478"/>`;
  }
  if (shape === 'rack' || shape === 'unit') return `<g transform="scale(${width/192} ${height/54})">
    <path d="M7 12 16 3h161l8 9Z" fill="#dae0e6" stroke="#96a2ad"/>
    <rect x="1" y="15" width="190" height="34" rx="2" ${metal}/>
    <rect x="8" y="12" width="176" height="40" rx="2" ${casing}/>
    <rect x="12" y="16" width="168" height="32" fill="${variant%2 ? '#a4b2be' : '#cdd5dc'}" stroke="#8896a3"/>
    ${[5,187].map(left => bolt(left,21)+bolt(left,43)).join('')}
    <g transform="translate(17 21)">${mark}</g>
    ${repeat(5, line => repeat(9, index => `<circle r=".82" cx="${17+index*3}" cy="${32+line*3}" fill="#47596c"/>`))}
    ${repeat(2, line => `<g transform="translate(46 ${18+line*15})"><rect width="112" height="13" rx="1" fill="#eef2f5" stroke="#8c98a4"/>
    ${repeat(8, index => `<rect x="${4+index*11}" y="3" width="9" height="7" rx="1" fill="#344250"/><path d="M${6+index*11} 8h5" stroke="${index%3 ? '#80a6ae' : '#59d3a9'}" stroke-width="2"/>`)}
    <path d="M95 4h11m-11 3h11m-11 3h11" stroke="#838f9d"/></g>`)}
    ${repeat(8, index => `<path d="M163 ${21+index*3.2}h13" stroke="#4b5b69" stroke-width="1.6"/>`)}</g>`;
  if (shape === 'cabinet') return `<rect x="7" y="5" width="90" height="136" rx="2" ${metal}/><rect x="3" y="2" width="89" height="134" rx="2" ${casing}/><rect x="9" y="10" width="77" height="120" ${casing}/>${repeat(12, index => `<path d="M18 ${30+index*3}h58" stroke="#7f8c99"/>`)}<g transform="translate(17 17)">${mark}</g><rect x="74" y="82" width="5" height="15" fill="#42546a"/>`;
  if (shape === 'filter') return `<rect x="5" width="${width-10}" height="${height}" rx="12" ${metal}/><rect x="1" y="8" width="${width-2}" height="${height-16}" rx="5" ${casing}/>${bolt(7,14)}${bolt(width-7,14)}${bolt(7,height-14)}${bolt(width-7,height-14)}${variant === 1 ? repeat(4,index => `<circle cx="${24+index%2*60}" cy="${27+Math.floor(index/2)*26}" r="9" ${metal}/>`):''}<text x="50%" y="54%" text-anchor="middle" font-size="13" font-weight="700" fill="#344968">${['DIP','CAV','3 dB'][variant || 0]}</text>`;
  return `<rect x="${width/2-10}" y="1" width="20" height="${height-2}" rx="3" ${metal}/>${repeat(8, index => `<rect x="${width/2-18}" y="${6+index*6}" width="36" height="5" rx="1.5" ${shape==='load' ? 'fill="#394454"' : metal}/>`)}${variant===2 ? '<path d="M48 30h14v9H48z" fill="#d3a165"/>' : ''}`;
}

function portOffset(item, index) {
  const side = item.ports[index].side;
  const group = item.ports.filter(entry => entry.side === side);
  const spacing = item.shape === 'rack' ? 26 : group.length === 2 ? 26 : 18;
  return (group.indexOf(item.ports[index]) - (group.length-1)/2) * spacing;
}

function definitions() {
  return `<defs>${gradient('metal',['7e8f9e','e4e9ef','9ba6b3','667789'])}${gradient('case',['f7f9fa','e8ecf1','bec9d3'],true)}${gradient('radome',['c1cad4','f3f6f9','fff','f1f3f6','e4e8ec','c2cbd4'])}${gradient('fin',['eef2f5','dae1e6','98a5b1','647382'])}
    ${Object.entries(catalog).map(([key,item]) => `<symbol id="art-${key}" viewBox="0 0 ${item.width} ${item.height}">${hardware(item)}</symbol>`).join('')}</defs>`;
}
