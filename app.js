const get = id => document.getElementById(id);
const canvas = get('canvas');
const workspace = get('workspace');
const main = document.querySelector('main');
const modal = document.querySelector('dialog');
const storage = 'unifilar-bts-v1';
const escapeText = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const rfColor = '#2773ed';
const foColor = '#079e88';
const past = [], future = [];
const view = {left:0, top:0, scale:1};
let project, selection, origin, gesture, timer, lastCheck, spacePressed = false;
let tool = 'pointer';
let cableChoice = 'auto';
const opened = new Set(['radio']);
const compact = () => window.innerWidth <= 850;
const deviceById = id => project.nodes.find(node => node.id === id);
const wireById = id => project.wires.find(wire => wire.id === id);
const matchingWire = ([id, index]) => project.wires.find(wire => [wire.start,wire.end].some(pair => pair[0] === id && pair[1] === index));
const socketAt = ([id, index]) => catalog[deviceById(id).key].ports[index];
const colorOf = type => type === 'rf' ? rfColor : foColor;
const cableName = key => (key === 'fiber' ? '' : 'Coaxial ') + cables[key].name;
const cableOptions = Object.keys(cables).map(key => `<option value="${key}">${cableName(key)}</option>`).join('');
const meter = length => `${length.toLocaleString('ca-ES')} m`;
const trimLabel = (label, max = 24) => label.length > max ? label.slice(0,max-1) + '…' : label;

function notify(message) {
  clearTimeout(timer);
  get('toast').textContent = message;
  get('toast').hidden = false;
  timer = setTimeout(() => get('toast').hidden = true, 3100);
}

function persist(refreshPanel = true) {
  try {
    localStorage.setItem(storage, JSON.stringify(project));
    get('saved').innerHTML = icon('cloud') + 'Desat';
  } catch {
    get('saved').textContent = 'Sense desar';
    notify('No s’ha pogut desar localment. Exporta el projecte en format JSON.');
  }
  lastCheck = null;
  render();
  if (refreshPanel) properties();
}

function change(edit, before = structuredClone(project), refreshPanel = true) {
  edit();
  past.push(before);
  if (past.length > 80) past.shift();
  future.length = 0;
  persist(refreshPanel);
}

function restore(from, to) {
  if (!from.length) return;
  to.push(project);
  project = from.pop();
  setTool('pointer');
  persist();
  if (!project.nodes.some(node => {
    const left = node.left*view.scale+view.left, top = node.top*view.scale+view.top;
    return left > 0 && top > 0 && left < canvas.clientWidth && top < canvas.clientHeight;
  })) fit();
}

function library() {
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('"','″');
  const query = normalize(get('search').value.trim());
  get('list').innerHTML = categories.map(([category, title, symbol]) => {
    const items = category === 'cable' ? Object.keys(cables).map(key => [key, {model:cableName(key), brand:key === 'fiber' ? 'Enllaç òptic' : '50 Ω'}]) : Object.entries(catalog).filter(([,item]) => item.category === category);
    const shown = items.filter(([,item]) => normalize(`${title} ${item.brand} ${item.model} ${item.detail || ''} ${item.prefix || ''}`).includes(query));
    if (!shown.length) return '';
    const expanded = !!query || opened.has(category);
    const rows = shown.map(([key,item]) => {
      const art = category === 'cable' ? `<path d="M5 31h9V11h22" stroke="${colorOf(cables[key].type)}" stroke-width="3" fill="none"/>` : `<use href="#art-${key}" width="40" height="40"/>`;
      return `<button class="part" data-part="${key}" title="${category === 'cable' ? 'Selecciona el cable' : item.detail + ' · Arrossega o prem per afegir'}"><svg class="thumb" viewBox="0 0 40 40">${art}</svg><span>${item.model}<small>${item.brand}</small></span>${icon(category === 'cable' ? 'link' : 'grip',17)}</button>`;
    }).join('');
    return `<section class="category"><button data-category="${category}" aria-expanded="${expanded}">${icon(symbol,19)}${title}<span class="grow"></span><span class="count">${shown.length}</span>${icon(expanded ? 'down' : 'right',15)}</button><div class="parts" ${expanded ? '' : 'hidden'}>${rows}</div></section>`;
  }).join('') || '<p>No s’ha trobat cap component.</p>';
}

function dimensions(node) {
  if (node.key === 'text') return {width:Math.max(60,node.label.length*9),height:30,right:Math.max(30,node.label.length*4.5)};
  const item = catalog[node.key];
  const model = item.brand === 'Genèric' ? item.model : `${item.brand} ${item.model}`;
  const detail = item.band ? item.detail.replace(item.band, node.band) : item.detail;
  const offset = item.width/2 + 17;
  const right = offset + Math.max(130, Math.max(model.length, detail.length)*6.8, Math.min(24,node.label.length)*9);
  return {...item, model, detail, offset, right};
}

function bounds() {
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (const node of project.nodes) {
    const size = dimensions(node);
    left = Math.min(left, node.left - (node.sector ? 69 : size.width/2) - 6);
    right = Math.max(right, node.left + size.right + 4);
    top = Math.min(top, node.top - (node.sector ? 48 : 8));
    bottom = Math.max(bottom, node.top + size.height + 8);
  }
  return project.nodes.length ? {left, top, width:right-left, height:bottom-top} : {left:-200, top:-150, width:400, height:300};
}

function fit() {
  const size = bounds();
  const margin = compact() ? 24 : 76;
  const height = canvas.clientHeight - (canvas.clientHeight > 740 ? 180 : 144);
  view.scale = Math.min(1.25, Math.max(.08, Math.min((canvas.clientWidth-margin)/size.width, height/size.height)));
  if (view.scale >= 1 && view.scale < 1.09) view.scale = 1;
  view.left = canvas.clientWidth/2 - (size.left + size.width/2) * view.scale;
  view.top = canvas.clientHeight/2 + 8 - (size.top + size.height/2) * view.scale;
  applyView();
}

function applyView() {
  get('scene').setAttribute('transform', `translate(${view.left} ${view.top}) scale(${view.scale})`);
  const spacing = 20 * (view.scale < .45 ? 3 : 1) * view.scale;
  canvas.style.backgroundSize = `${spacing}px ${spacing}px`;
  canvas.style.backgroundPosition = `${view.left-spacing/2}px ${view.top-spacing/2}px`;
  get('percent').textContent = `${Math.round(view.scale * 100)} %`;
}

function zoom(scale, left = canvas.clientWidth/2, top = canvas.clientHeight/2) {
  const next = Math.max(.08, Math.min(3,scale));
  view.left = left - (left-view.left)*next/view.scale;
  view.top = top - (top-view.top)*next/view.scale;
  view.scale = next;
  applyView();
}

function scenePoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return [(clientX - rect.left - view.left)/view.scale, (clientY - rect.top - view.top)/view.scale];
}

function coordinates([id,index]) {
  const node = deviceById(id), item = catalog[node.key];
  return [node.left + portOffset(item,index), node.top + (item.ports[index].side === 'in' ? item.height : 0)];
}

function nodeMarkup(node, exporting) {
  const size = dimensions(node);
  const {width,height,offset,ports} = size;
  const start = `<g class="node ${selection === node.id && !exporting ? 'chosen' : ''}" data-id="${node.id}" transform="translate(${node.left} ${node.top})">`;
  const surface = exporting ? '' : `<rect class="surface" x="${-width/2-9}" y="-9" width="${width/2+size.right+16}" height="${height+18}" rx="9"/>`;
  if (node.key === 'text') return `${start}${surface}<text x="0" y="21" text-anchor="middle" font-size="16" font-weight="600" fill="#233653">${escapeText(node.label)}</text></g>`;
  const sector = node.sector ? `<g transform="translate(0 -32)">
    <rect x="-69" y="-14" width="138" height="28" rx="14" fill="#e9f0ff" stroke="#d5e4ff"/>
    <g transform="translate(-50 0) rotate(${node.azimuth})"><path d="M0-7 5.5 6 0 3-5.5 6Z" fill="#3165d9"/></g>
    <text x="10" y="4.5" font-size="12.5" font-weight="600" text-anchor="middle" fill="#2859bd">${escapeText(trimLabel(node.sector,9))} · ${node.azimuth}°</text></g>` : '';
  const connectors = ports.map((socket,index) => {
    const linked = matchingWire([node.id,index]);
    const active = !exporting && origin?.[0] === node.id && origin[1] === index;
    const color = colorOf(socket.type);
    const hint = `${socket.name} · ${socket.side === 'out' ? 'Sortida' : 'Entrada'} ${socket.type.toUpperCase()}${socket.range ? ' · '+socket.range.join('–')+' MHz' : ''}`;
    return `<g class="port ${active ? 'origin' : ''}" data-slot="${index}" transform="translate(${portOffset(size,index)} ${socket.side === 'in' ? height : 0})"><title>${hint}</title>
      <circle r="${ports.length > 3 ? 9 : 11}" fill="transparent"/>
      <circle class="socket" r="${linked ? 4.7 : 4}" stroke-width="${linked ? 2.2 : 1.6}" stroke="${color}" fill="white"/>${linked ? `<circle r="2" fill="${color}"/>` : ''}</g>`;
  }).join('');
  return `${start}${surface}${sector}<use class="device" href="#art-${node.key}" x="${-width/2}" y="0" width="${width}" height="${height}"/>
    <g transform="translate(${offset} ${height/2})"><text y="-15" fill="#17263b" font-size="15" font-weight="700">${escapeText(trimLabel(node.label))}</text>
    <text y="5" fill="#354760" font-size="13.5" font-weight="500">${size.model}</text><text y="24" fill="#64748a" font-size="12.5">${size.detail}</text></g>${connectors}</g>`;
}

function route([startX,startY], [endX,endY]) {
  const middle = Math.round((startY+endY)/2);
  const delta = endX-startX;
  const radius = Math.min(10, Math.abs(delta)/2, Math.abs(startY-endY)/4);
  const turn = Math.sign(delta)*radius;
  if (startY - endY < 34) {
    const via = Math.min(startX,endX) - 86;
    return `M${startX} ${startY}v-18H${via}V${endY+18}H${endX}V${endY}`;
  }
  if (!delta) return `M${startX} ${startY}V${endY}`;
  return `M${startX} ${startY}V${middle+radius}q0 ${-radius} ${turn} ${-radius}H${endX-turn}q${turn} 0 ${turn} ${-radius}V${endY}`;
}

function wireMarkup(wire, exporting) {
  const start = coordinates(wire.start), end = coordinates(wire.end);
  const path = route(start,end);
  const optical = wire.cable === 'fiber';
  const color = optical ? foColor : rfColor;
  const parallel = project.wires.filter(other => other.start[0] === wire.start[0] && other.end[0] === wire.end[0]);
  const bundle = parallel.filter(other => other.length === wire.length && other.cable === wire.cable);
  const groups = [...new Set(parallel.map(other => `${other.cable}:${other.length}`))];
  const shift = groups.indexOf(`${wire.cable}:${wire.length}`) - (groups.length-1)/2;
  const text = `${bundle.length > 1 ? bundle.length + ' × ' : ''}${optical ? 'FO' : cables[wire.cable].name} · ${meter(wire.length)}`;
  const tagWidth = Math.round(text.length * 6.25 + 18);
  const labelX = Math.max(...parallel.map(other => coordinates(other.end)[0])) + 14;
  const labelY = Math.round(end[1] + (start[1]-end[1]) * (parallel.length === 1 && (start[0] !== end[0] || optical) ? .27 : .5) + shift*28);
  const tag = bundle[0] !== wire || start[1]-end[1] < 47 ? '' : `<g transform="translate(${labelX} ${labelY})"><rect class="tag" y="-12" width="${tagWidth}" height="24" rx="6" fill="${optical ? '#e6f8f4' : '#eef5ff'}" stroke="${optical ? '#c1ebe2' : '#d3e6ff'}"/><text x="${tagWidth/2}" y="4.2" text-anchor="middle" fill="${optical ? '#087e70' : '#225fbf'}" font-weight="500" font-size="12.5">${text}</text></g>`;
  return `<g class="wire ${selection === wire.id && !exporting ? 'chosen' : ''}" data-id="${wire.id}"><title>${cableName(wire.cable)} · ${meter(wire.length)}</title><path d="${path}" fill="none" stroke="transparent" stroke-width="15"/><path class="route" d="${path}" fill="none" stroke="${color}" stroke-linejoin="round" stroke-width="2.6"/>${tag}</g>`;
}

function diagram(exporting = false) {
  return project.wires.map(wire => wireMarkup(wire,exporting)).join('') + project.nodes.map(node => nodeMarkup(node,exporting)).join('');
}

function render() {
  get('scene').innerHTML = diagram() + (origin ? `<path id="draft" pointer-events="none" fill="none" stroke="${colorOf(socketAt(origin).type)}" stroke-width="2.5" stroke-dasharray="6 4"/>` : '');
  get('title').textContent = project.name;
  document.title = `${project.name} · Unifilar BTS`;
  get('undo').disabled = !past.length;
  get('redo').disabled = !future.length;
  const count = project.nodes.filter(node => node.key !== 'text').length;
  get('counts').innerHTML = `${icon('box',15)} ${count} equip${count === 1 ? '' : 's'} <i class="divider"></i>${icon('link',15)} ${project.wires.length} ${project.wires.length === 1 ? 'connexió' : 'connexions'}`;
  get('status').innerHTML = lastCheck == null ? 'Arrossega els components o prem els ports per connectar-los' : lastCheck ? `<span class="error">${lastCheck} ${lastCheck === 1 ? 'incidència' : 'incidències'}</span>` : `<span class="ok">${icon('check',15)} Cap incidència a l’esquema</span>`;
  get('connect-hint').textContent = origin ? 'Tria el segon port' : 'Tria un port';
}

function setTool(next, choice = 'auto') {
  tool = next;
  origin = null;
  cableChoice = choice;
  canvas.dataset.tool = tool;
  document.querySelectorAll('[data-tool]').forEach(button => {
    button.classList.toggle('active', button.dataset.tool === tool);
    button.setAttribute('aria-pressed', button.dataset.tool === tool);
  });
  get('cable-tool').hidden = tool !== 'link';
  get('cable-select').value = choice;
  select(null);
}

function select(id) {
  selection = id;
  render();
  properties();
}

function removeSelected() {
  if (!selection) return;
  change(() => {
    project.nodes = project.nodes.filter(node => node.id !== selection);
    project.wires = project.wires.filter(wire => ![wire.id,wire.start[0],wire.end[0]].includes(selection));
    selection = null;
  });
}

function properties() {
  const panel = get('inspector');
  panel.hidden = !selection;
  if (!selection) return;
  const node = deviceById(selection), wire = wireById(selection);
  const item = node && catalog[node.key];
  let title = 'Connexió', fields = '';
  if (node) {
    title = item ? 'Equip' : 'Anotació';
    if (item) fields += `<strong>${dimensions(node).model}</strong><p>${dimensions(node).detail}</p>`;
    fields += `<label>${item ? 'Identificador' : 'Text'}<input name="label" value="${escapeText(node.label)}" maxlength="80" required></label>`;
    if (item?.band) fields += `<label>Banda de treball<select name="band">${Object.keys(bands).map(value => `<option value="${value}" ${node.band === Number(value) ? 'selected' : ''}>${value} MHz</option>`).join('')}</select></label>`;
    if (item?.category === 'antenna') fields += `<div class="row"><label>Sector<input name="sector" value="${escapeText(node.sector)}" maxlength="30" placeholder="Sense sector"></label><label>Azimut (°)<input name="azimuth" type="number" min="0" max="359" value="${node.azimuth}" required></label></div>`;
    if (item) fields += `<div class="ports">${item.ports.map((socket,index) => {
      const link = matchingWire([node.id,index]);
      const other = link && deviceById((socket.side === 'in' ? link.start : link.end)[0]);
      return `<button data-port="${index}" title="${socket.range ? socket.range.join('–')+' MHz · ' : ''}${link ? 'Edita la connexió' : 'Connecta'}"><b style="color:${colorOf(socket.type)}">${socket.name} ${socket.side === 'in' ? '↓' : '↑'}</b><span>${other ? escapeText(other.label) : socket.optional ? 'Lliure' : 'Connecta +'}</span></button>`;
    }).join('')}</div><p>Perfil didàctic. Confirma la variant i els ports físics a la fitxa tècnica.</p>`;
  } else if (wire) {
    const describe = endpoint => `${escapeText(deviceById(endpoint[0]).label)} · ${socketAt(endpoint).name}`;
    fields = `<p>${describe(wire.start)}<br>→ ${describe(wire.end)}</p><label>Cable<select name="cable">${Object.keys(cables).filter(key => cables[key].type === cables[wire.cable].type).map(key => `<option value="${key}" ${key === wire.cable ? 'selected' : ''}>${cableName(key)}</option>`).join('')}</select></label><label>Longitud (m)<input name="length" type="number" min="0.01" max="10000" step="0.01" value="${wire.length}" required></label>`;
  }
  panel.innerHTML = `<div class="aside-head"><h2>${title}</h2><button title="Tanca" id="deselect">${icon('close')}</button></div>${fields}<div class="row">${node ? `<button id="duplicate">${icon('copy',16)}Duplica</button>` : ''}<button id="remove" class="danger">${icon('trash',16)}Elimina</button></div>`;
  get('deselect').onclick = () => select(null);
  get('remove').onclick = removeSelected;
  if (node) get('duplicate').onclick = () => addPart(node.key, null, node);
  panel.querySelectorAll('[data-port]').forEach(button => button.onclick = () => connect([node.id, Number(button.dataset.port)]));
  panel.querySelectorAll('input,select').forEach(input => {
    input.onkeydown = event => { if (event.key === 'Enter') input.blur(); };
    input.onchange = () => {
      if (!input.checkValidity() || (input.name === 'label' && !input.value.trim())) {
        notify('El valor no és vàlid. S’ha conservat l’anterior.');
        properties();
        return;
      }
      const value = input.type === 'number' || input.name === 'band' ? Number(input.value) : input.value.trim();
      input.value = value;
      change(() => (node || wire)[input.name] = value, undefined, input.name === 'band');
    };
  });
}

function connect(endpoint) {
  const socket = socketAt(endpoint);
  const existing = matchingWire(endpoint);
  if (existing) {
    if (origin) return notify('Aquest port ja està ocupat. Tria’n un de lliure.');
    setTool('pointer');
    return select(existing.id);
  }
  if (cableChoice !== 'auto' && socket.type !== cables[cableChoice].type) return notify('El cable no correspon al tipus de port.');
  if (!origin) {
    if (tool !== 'link') setTool('link');
    origin = endpoint;
    render();
    return;
  }
  if (origin.join(':') === endpoint.join(':')) { origin = null; render(); return; }
  if (origin[0] === endpoint[0]) return notify('Tria un altre equip.');
  if (socketAt(origin).type !== socket.type) return notify('No pots unir fibra òptica i coaxial de RF.');
  if (socketAt(origin).side === socket.side) return notify('Uneix una sortida amb una entrada.');
  const [start,end] = socket.side === 'in' ? [origin,endpoint] : [endpoint,origin];
  const key = cableChoice === 'auto' ? (socket.type === 'rf' ? 'flex' : 'fiber') : cableChoice;
  change(() => {
    project.wires.push(newWire(start,end,key));
    origin = null;
  });
  notify(`${cableName(key)} · ${meter(cables[key].length)}. Prem la línia per editar-la.`);
}

function nextLabel(prefix) {
  let index = 1, label;
  do { label = `${prefix}-${String(index++).padStart(2,'0')}`; }
  while (project.nodes.some(node => node.label === label));
  return label;
}

function addPart(key, point, original) {
  if (compact()) main.classList.add('collapsed');
  if (Object.hasOwn(cables,key)) { setTool('link',key); return; }
  const item = catalog[key];
  setTool('pointer');
  const label = item ? nextLabel(item.prefix) : original?.label || 'Anotació';
  const node = newNode(key,label,0,0);
  if (original) Object.assign(node,{band:original.band, azimuth:original.azimuth, sector:original.sector});
  const size = dimensions(node);
  if (point) {
    node.left = Math.round(point[0]);
    node.top = Math.round(point[1] - size.height/2);
  } else {
    const center = [(canvas.clientWidth/2-view.left)/view.scale, (canvas.clientHeight/2-view.top)/view.scale];
    const occupied = project.nodes.map(other => ({...other, ...dimensions(other)}));
    const overlaps = (left,top) => occupied.some(other => left+size.right+16 > other.left-other.width/2 && left-size.width/2-16 < other.left+other.right && top+size.height+22 > other.top && top-25 < other.top+other.height);
    let best = Infinity;
    for (let row = -5; row <= 5; row++) for (let col = -5; col <= 5; col++) {
      const left = Math.round(center[0]-60+col*140), top = Math.round(center[1]-size.height/2+row*90);
      const distance = Math.hypot(row,col);
      if (distance < best && !overlaps(left,top)) { node.left = left; node.top = top; best = distance; }
    }
    if (!Number.isFinite(best)) { node.left = Math.round(bounds().left-280); node.top = 0; }
  }
  change(() => { project.nodes.push(node); selection = node.id; });
  if (!point) { fit(); reveal(node); }
  if (key === 'text') get('inspector').querySelector('input').select();
}

function reveal(node) {
  const size = dimensions(node);
  const available = compact() ? canvas.clientWidth : canvas.clientWidth - 307;
  const left = node.left*view.scale+view.left;
  if (left-size.width/2*view.scale < 5 || left + size.right*view.scale > available) view.left = available/2 - (node.left + (size.right-size.width/2)/2)*view.scale;
  const top = node.top*view.scale+view.top;
  if (top < 70 || top + size.height*view.scale > canvas.clientHeight*(compact() ? .5 : .9)) view.top = canvas.clientHeight*(compact() ? .32 : .5)-(node.top+size.height/2)*view.scale;
  applyView();
}

function dialog(title, content, action = 'Entesos', confirm) {
  modal.querySelector('h2').textContent = title;
  get('content').innerHTML = content;
  get('actions').innerHTML = (confirm ? '<button value="cancel" formnovalidate>Cancel·la</button>' : '') + `<button class="primary" value="ok">${action}</button>`;
  modal.querySelector('form').onsubmit = event => {
    event.preventDefault();
    if (event.submitter?.value !== 'cancel') confirm?.();
    modal.close();
  };
  modal.showModal();
}

function replaceProject(data) {
  setTool('pointer');
  change(() => project = data);
  fit();
}

function confirmReplace(data) {
  dialog('Canvia d’esquema', '<p>Se substituiran l’esquema actual i la còpia local. Si el vols conservar per separat, exporta’l abans en format JSON.</p>', 'Continua', () => replaceProject(data));
}

function validate() {
  const issues = checkProject(project);
  lastCheck = issues.length;
  render();
  const summary = issues.length ? `<p>${issues.length} ${issues.length === 1 ? 'incidència' : 'incidències'}. Prem una incidència per localitzar l’equip.</p>` + issues.map((issue,index) => `<button type="button" class="issue" data-index="${index}">${icon('warning',16)}${escapeText(issue.message)}</button>`).join('') : `<div class="success">${icon('check',22)}Cap incidència a l’esquema</div>`;
  dialog('Comprova la instal·lació', summary + '<p>Es comproven la continuïtat de RF, la fibra, els ports necessaris i les bandes dels perfils. Les entrades d’antena i les sortides òptiques sobrants són opcionals.</p><p>Aquesta comprovació no certifica la instal·lació. Consulta les fitxes tècniques per verificar les variants, els connectors, les potències, les pèrdues, l’aïllament, la sintonia i la compatibilitat òptica.</p>');
  modal.querySelectorAll('.issue').forEach(button => button.onclick = () => {
    modal.close();
    const node = deviceById(issues[Number(button.dataset.index)].id);
    if (!node) return;
    setTool('pointer');
    select(node.id);
    reveal(node);
  });
}

function download(blob, extension) {
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(blob);
  anchor.download = `${project.name}.${extension}`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href),30000);
}

function exportImage(format) {
  if (!project.nodes.length) return notify('L’esquema és buit.');
  const box = get('scene').getBBox();
  const width = Math.ceil(box.width)+80, height = Math.ceil(box.height)+80;
  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${box.x-40} ${box.y-40} ${width} ${height}" font-family="Arial,sans-serif">${definitions()}<rect x="${box.x-40}" y="${box.y-40}" width="${width}" height="${height}" fill="white"/>${diagram(true)}</svg>`;
  const blob = new Blob([source], {type:'image/svg+xml;charset=utf-8'});
  if (format === 'svg') return download(blob,'svg');
  const image = new Image();
  image.onload = () => {
    const output = document.createElement('canvas');
    const scale = Math.min(3,6000/Math.max(width,height));
    output.width = Math.ceil(width*scale);
    output.height = Math.ceil(height*scale);
    output.getContext('2d').drawImage(image,0,0,output.width,output.height);
    URL.revokeObjectURL(image.src);
    output.toBlob(result => result ? download(result,'png') : notify('No s’ha pogut exportar la imatge.'));
  };
  image.onerror = () => { URL.revokeObjectURL(image.src); notify('No s’ha pogut generar la imatge.'); };
  image.src = URL.createObjectURL(blob);
}

get('list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const {category,part} = button.dataset;
  if (category) {
    if (get('search').value.trim()) {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded',!expanded);
      button.nextElementSibling.hidden = expanded;
      button.lastElementChild.outerHTML = icon(expanded ? 'right' : 'down',15);
    } else {
      if (opened.has(category)) opened.delete(category); else opened.add(category);
      library();
      get('list').querySelector(`[data-category="${category}"]`).parentElement.scrollIntoView({block:'nearest'});
    }
  } else if (part && (event.detail === 0 || !button.dataset.dragged)) addPart(part);
});

get('list').addEventListener('pointerdown', event => {
  const button = event.target.closest('[data-part]');
  if (!button || event.button !== 0) return;
  delete button.dataset.dragged;
  const key = button.dataset.part;
  if (Object.hasOwn(cables,key)) return;
  gesture = {kind:'add', button, key, left:event.clientX, top:event.clientY};
  button.setPointerCapture(event.pointerId);
});

canvas.onpointerdown = event => {
  if (gesture || event.button > 1) return;
  const element = event.target.closest('[data-id]');
  const portGroup = event.target.closest('[data-slot]');
  const id = element?.dataset.id;
  const node = deviceById(id);
  const point = scenePoint(event.clientX,event.clientY);
  const pan = tool === 'hand' || spacePressed || event.button === 1;
  if (!pan && portGroup) {
    const first = !origin;
    connect([id,Number(portGroup.dataset.slot)]);
    if (first && origin) {
      gesture = {kind:'connect',left:event.clientX,top:event.clientY};
      canvas.setPointerCapture(event.pointerId);
    }
    return;
  }
  if (!pan && tool === 'text') { addPart('text',point); return; }
  if (!pan && tool === 'link' && id) {
    if (wireById(id) && !origin) { setTool('pointer'); select(id); }
    else notify('Prem el cercle d’un port lliure.');
    return;
  }
  const start = {left:event.clientX,top:event.clientY};
  if (pan || !id) {
    if (!pan) { if (origin) origin = null; select(null); }
    gesture = {...start,kind:'pan',view:{...view}};
  } else if (node) {
    gesture = {...start,kind:'move',node,original:{...node},before:structuredClone(project)};
  } else select(id);
  canvas.setPointerCapture(event.pointerId);
};

window.addEventListener('pointermove', event => {
  if (!gesture || gesture.kind === 'connect') {
    if (origin) {
      const start = coordinates(origin), end = scenePoint(event.clientX,event.clientY);
      get('draft').setAttribute('d', `M${start.join(' ')}L${end.join(' ')}`);
    }
    return;
  }
  const deltaX = event.clientX-gesture.left, deltaY = event.clientY-gesture.top;
  if (!gesture.dragging && Math.hypot(deltaX,deltaY) < 4) return;
  gesture.dragging = true;
  if (gesture.kind === 'add') {
    if (!gesture.ghost) {
      gesture.button.dataset.dragged = 'true';
      gesture.ghost = gesture.button.querySelector('.thumb').cloneNode(true);
      gesture.ghost.setAttribute('class','ghost');
      document.body.append(gesture.ghost);
    }
    gesture.ghost.style.left = `${event.clientX}px`;
    gesture.ghost.style.top = `${event.clientY}px`;
  } else if (gesture.kind === 'pan') {
    view.left = gesture.view.left + deltaX;
    view.top = gesture.view.top + deltaY;
    applyView();
  } else {
    gesture.node.left = Math.round(gesture.original.left+deltaX/view.scale);
    gesture.node.top = Math.round(gesture.original.top+deltaY/view.scale);
    render();
  }
});

function finishGesture(event) {
  if (!gesture) return;
  const current = gesture;
  gesture = null;
  current.ghost?.remove();
  if (event.type === 'pointercancel') {
    if (current.before) { project = current.before; render(); properties(); }
    return;
  }
  if (current.kind === 'connect' && origin) {
    const target = document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-slot]');
    if (target && Math.hypot(event.clientX-current.left,event.clientY-current.top) > 5) {
      connect([target.closest('[data-id]').dataset.id,Number(target.dataset.slot)]);
    }
  } else if (current.kind === 'add' && current.dragging) {
    if (document.elementFromPoint(event.clientX,event.clientY)?.closest('#canvas')) addPart(current.key,scenePoint(event.clientX,event.clientY));
  } else if (current.kind === 'move') {
    if (current.dragging) change(() => {}, current.before);
    else { select(current.node.id); reveal(current.node); }
  }
}
window.addEventListener('pointerup',finishGesture);
window.addEventListener('pointercancel',finishGesture);
canvas.addEventListener('wheel', event => {
  event.preventDefault();
  const rect = canvas.getBoundingClientRect();
  zoom(view.scale*Math.exp(-event.deltaY*.002),event.clientX-rect.left,event.clientY-rect.top);
}, {passive:false});

document.querySelectorAll('[data-icon]').forEach(element => {
  element.insertAdjacentHTML('afterbegin',icon(element.dataset.icon));
  if (element.title) element.setAttribute('aria-label', element.title);
});
document.querySelectorAll('[data-tool]').forEach(button => button.onclick = () => setTool(button.dataset.tool));
document.addEventListener('click',event => {
  const menu = event.target.closest('[data-menu]')?.dataset.menu;
  document.querySelectorAll('.menu').forEach(element => element.hidden = element.id !== menu || !element.hidden);
});
get('search').oninput = library;
get('cable-select').innerHTML = '<option value="auto">Automàtic</option>' + cableOptions;
get('cable-select').onchange = event => setTool('link',event.target.value);
get('collapse').onclick = get('expand').onclick = () => { main.classList.toggle('collapsed'); if (!compact()) fit(); };
get('in').onclick = () => zoom(view.scale*1.2);
get('out').onclick = () => zoom(view.scale/1.2);
get('fit').onclick = fit;
get('percent').onclick = () => zoom(1);
get('grid').onclick = () => get('grid').setAttribute('aria-pressed',!canvas.classList.toggle('plain'));
get('undo').onclick = () => restore(past,future);
get('redo').onclick = () => restore(future,past);
get('check').onclick = validate;
get('rename').onclick = () => {
  dialog('Canvia el nom',`<label>Projecte<input id="name" maxlength="80" value="${escapeText(project.name)}" required></label>`, 'Desa', () => {
    const name = get('name').value.trim();
    if (name) change(() => project.name = name);
  });
  get('name').select();
  get('name').onkeydown = event => { if (event.key === 'Enter') { event.preventDefault(); get('actions').lastElementChild.click(); } };
};
get('new').onclick = () => confirmReplace({name:'Esquema nou', nodes:[], wires:[]});
get('example').onclick = () => confirmReplace(exampleProject());
get('open').onclick = () => get('upload').click();
get('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!validProject(data)) throw Error();
    confirmReplace(data);
  } catch { notify('El fitxer no és un projecte vàlid d’Unifilar BTS.'); }
  event.target.value = '';
};
get('json').onclick = () => download(new Blob([JSON.stringify(project,null,2)], {type:'application/json'}),'json');
get('svg').onclick = () => exportImage('svg');
get('png').onclick = () => exportImage('png');
get('help').onclick = () => dialog('Guia ràpida', `
  <b>1. Col·loca els equips</b><p>Arrossega una fitxa del panell Components o prem-la per afegir l’equip. Per començar de zero, prem el nom del projecte i tria «Esquema nou».</p>
  <b>2. Uneix els ports</b><p>Prem dos cercles lliures o arrossega el cursor de l’un a l’altre. Les sortides són a dalt i les entrades, a baix. El blau indica RF i el verd, fibra òptica. El mode automàtic fa servir 1/2″ Flex o fibra. Per triar un altre cable, prem «Connecta» (C).</p>
  <b>3. Ajusta i comprova</b><p>Selecciona un equip per editar-lo o una línia per canviar el tipus de cable i la longitud. Els cables idèntics comparteixen etiqueta. Prem «Comprova» per localitzar incidències.</p>
  <b>Com pots compartir un coaxial?</b><p>Connecta les bandes baixa i alta al diplexor combinador. Uneix els ports COM dels dos diplexors amb un coaxial i connecta les sortides del separador als ports d’antena de la banda corresponent.</p>
  <b>Dreceres de teclat</b><p>V: selecciona · H o espai: desplaça · T: text · F: ajusta a la pantalla · Supr: elimina · Esc: surt de l’eina. Fes servir la roda del ratolí per ampliar la vista.</p>
  <p>Aquest navegador conserva un projecte. Exporta’l en format JSON per desar-ne una còpia. Els equips són representacions simplificades, no fitxes de fabricant.</p>`);

document.addEventListener('keydown', event => {
  if (modal.open || gesture || event.target.matches('input,select,textarea')) return;
  const key = event.key.toLowerCase();
  if (event.ctrlKey || event.metaKey) {
    if (key === 'z' || key === 'y') { event.preventDefault(); get(event.shiftKey || key === 'y' ? 'redo' : 'undo').click(); }
    return;
  }
  if (key === 'escape') {
    document.querySelectorAll('.menu').forEach(element => element.hidden = true);
    setTool('pointer');
    if (compact()) main.classList.add('collapsed');
  }
  if (key === ' ' && !event.target.matches('button')) { event.preventDefault(); spacePressed = true; }
  if (key === 'backspace' || key === 'delete') { event.preventDefault(); removeSelected(); }
  const tools = {v:'pointer', h:'hand', c:'link', t:'text'};
  if (tools[key]) setTool(tools[key]);
  if (key === 'f') fit();
  if (key === 'g') get('grid').click();
  if (key === '?') get('help').click();
});
window.addEventListener('keyup',event => { if (event.key === ' ') spacePressed = false; });
window.addEventListener('blur',() => spacePressed = false);
window.addEventListener('resize',() => { if (compact()) main.classList.add('collapsed'); fit(); });

try {
  const local = JSON.parse(localStorage.getItem(storage));
  if (validProject(local)) project = local;
} catch { notify('No s’ha pogut recuperar el projecte local.'); }
project ||= exampleProject();
canvas.innerHTML = definitions() + '<g id="scene"></g>';
main.classList.toggle('collapsed',compact());
library();
setTool('pointer');
fit();
