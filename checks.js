function validProject(data) {
  const text = value => typeof value === 'string' && value.trim() && value.length <= 80;
  const position = value => Number.isFinite(value) && Math.abs(value) <= 100000;
  if (!data || !text(data.name) || !Array.isArray(data.nodes) || !Array.isArray(data.wires)) return false;
  const nodes = new Map();
  const ids = new Set();
  for (const entry of [...data.nodes, ...data.wires]) {
    if (!entry || typeof entry.id !== 'string' || !/^[\w-]{1,60}$/.test(entry.id) || ids.has(entry.id)) return false;
    ids.add(entry.id);
  }
  for (const node of data.nodes) {
    if (!text(node.label) || !position(node.left) || !position(node.top)) return false;
    if (node.key === 'text') continue;
    if (typeof node.key !== 'string' || !Object.hasOwn(catalog, node.key)) return false;
    const item = catalog[node.key];
    if (item.band && (!Number.isInteger(node.band) || !Object.hasOwn(bands, node.band))) return false;
    if (item.category === 'antenna' && (typeof node.sector !== 'string' || node.sector.length > 30 ||
      !Number.isInteger(node.azimuth) || node.azimuth < 0 || node.azimuth > 359)) return false;
    nodes.set(node.id, item);
  }
  const occupied = new Set();
  for (const wire of data.wires) {
    if (typeof wire.cable !== 'string' || !Object.hasOwn(cables, wire.cable) || !Number.isFinite(wire.length) || wire.length < 0 || wire.length > 10000) return false;
    for (const [side, endpoint] of [['out',wire.start], ['in',wire.end]]) {
      if (!Array.isArray(endpoint) || endpoint.length !== 2 || !Number.isInteger(endpoint[1]) || occupied.has(endpoint.join(':'))) return false;
      const socket = nodes.get(endpoint[0])?.ports[endpoint[1]];
      if (!socket || socket.side !== side || socket.type !== cables[wire.cable].type) return false;
      occupied.add(endpoint.join(':'));
    }
    if (wire.start[0] === wire.end[0]) return false;
  }
  return true;
}

function checkProject(data) {
  const issues = [];
  const devices = data.nodes.filter(node => node.key !== 'text');
  const nodes = new Map(devices.map(node => [node.id, node]));
  const links = new Map();
  const report = (node, message) => issues.push({id:node?.id, message:node ? `${node.label}: ${message}` : message});
  const paths = [];
  for (const wire of data.wires) {
    links.set(wire.start.join(':'), wire);
    links.set(wire.end.join(':'), wire);
    const source = nodes.get(wire.start[0]);
    const target = nodes.get(wire.end[0]);
    if (!wire.length) report(source, `indica la longitud del cable a ${target.label}.`);
    if (wire.cable === 'fiber' && catalog[source.key].brand !== catalog[target.key].brand) {
      report(target, `comprova la interoperabilitat de la fibra amb ${source.label} (fabricants diferents).`);
    }
  }
  if (!devices.length) return [{message:'Afegeix equips abans de comprovar l’esquema.'}];
  for (const node of devices) {
    const item = catalog[node.key];
    const free = [];
    let connected = 0;
    item.ports.forEach((socket, index) => {
      const wire = links.get(`${node.id}:${index}`);
      if (wire) connected++;
      else if (!socket.optional) free.push(socket.name);
    });
    if (!connected) report(node, 'equip sense connectar.');
    else if (free.length) report(node, `ports sense connectar: ${free.join(', ')}.`);
    if (item.band) paths.push(node);
    if (devices.some(other => other !== node && other.label === node.label)) report(node, 'identificador repetit.');
  }
  const reached = new Set();
  const activeInputs = new Set();
  for (const source of paths) {
    const [low, high] = bands[source.band];
    const acceptsBand = socket => !socket.range || (low >= socket.range[0] && high <= socket.range[1]);
    const queue = [source];
    const visited = new Set();
    let radiating = false;
    while (queue.length) {
      const node = queue.pop();
      if (visited.has(node.id)) continue;
      visited.add(node.id);
      reached.add(node.id);
      if (catalog[node.key].category === 'antenna') radiating = true;
      catalog[node.key].ports.forEach((socket, index) => {
        if (socket.side !== 'out' || socket.type !== 'rf' || !acceptsBand(socket)) return;
        const wire = links.get(`${node.id}:${index}`);
        if (!wire) return;
        const target = nodes.get(wire.end[0]);
        const input = catalog[target.key].ports[wire.end[1]];
        activeInputs.add(wire.id);
        if (!acceptsBand(input)) {
          report(target, `${input.name} admet ${input.range.join('–')} MHz, no pas tota la banda de ${source.band} MHz de ${source.label}.`);
          return;
        }
        queue.push(target);
      });
    }
    if (!radiating) report(source, 'no hi ha cap camí de RF fins a una antena.');
  }
  for (const node of devices) {
    if (catalog[node.key].category !== 'base' && !reached.has(node.id)) report(node, 'no hi arriba cap senyal de ràdio ni de BTS.');
  }
  const predecessors = new Map(devices.map(node => [node.id, 0]));
  for (const wire of data.wires) {
    predecessors.set(wire.end[0], predecessors.get(wire.end[0]) + 1);
    if (wire.cable !== 'fiber' && !activeInputs.has(wire.id) && (reached.has(wire.start[0]) || reached.has(wire.end[0]))) {
      const source = nodes.get(wire.start[0]);
      report(source, `${catalog[source.key].ports[wire.start[1]].name} no transmet cap banda de RF a ${nodes.get(wire.end[0]).label}.`);
    }
  }
  const pending = devices.filter(node => !predecessors.get(node.id));
  while (pending.length) {
    const node = pending.pop();
    predecessors.delete(node.id);
    catalog[node.key].ports.forEach((socket, index) => {
      if (socket.side !== 'out') return;
      const target = links.get(`${node.id}:${index}`)?.end[0];
      if (!target) return;
      predecessors.set(target, predecessors.get(target) - 1);
      if (!predecessors.get(target)) pending.push(nodes.get(target));
    });
  }
  if (predecessors.size) report(nodes.get(predecessors.keys().next().value), 'hi ha un bucle al recorregut.');
  return issues;
}
