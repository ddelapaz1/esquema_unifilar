const categories = [
  ['antenna', 'Antenes', 'antenna'], ['radio', 'Unitats de ràdio', 'radio'],
  ['base', 'Banda base i interior', 'server'], ['station', 'Estacions base', 'cabinet'],
  ['passive', 'Passius RF', 'split'], ['protection', 'Protecció i càrregues', 'bolt'],
  ['connector', 'Connectors', 'plug'], ['cable', 'Cables i fibra', 'cable']
];

const cables = {
  flex: {name: '1/2″ Flex', type: 'rf', length: 3},
  half: {name: '1/2″', type: 'rf', length: 10},
  thick: {name: '7/8″', type: 'rf', length: 30},
  fiber: {name: 'Fibra òptica', type: 'fo', length: 30}
};

const bands = {
  700: [703, 788], 800: [791, 862], 900: [880, 960], 1800: [1710, 1880],
  2100: [1920, 2170], 2600: [2500, 2690], 3500: [3400, 3800]
};

const port = (name, side, type = 'rf', range = null, optional = false) => ({name, side, type, range, optional});
const rfPorts = (count, side, ranges = []) => Array.from({length: count}, (_, index) =>
  port(`RF ${index + 1}`, side, 'rf', ranges[Math.floor(index / 2)], side === 'in'));
const antenna = (brand, model, ranges, variant, width = 64) => ({
  category: 'antenna', brand, model, prefix: 'ANT', shape: 'panel', width, height: 140,
  variant, ports: rfPorts(ranges.length * 2, 'in', ranges), ranges,
  detail: ranges.map(range => range.join('–')).join(' / ') + ' MHz'
});
const radio = (brand, model, band, count, variant, indoor = false) => ({
  category: indoor ? 'base' : 'radio', brand, model, band, prefix: indoor ? 'RU' : 'RRU', variant,
  shape: indoor ? 'unit' : 'radio', width: indoor ? 118 : 96, height: indoor ? 68 : 104,
  ports: [...rfPorts(count, 'out'), port('FO', 'in', 'fo')],
  detail: `${band} MHz · ${count}T${count}R`
});
const base = (brand, model, prefix, count, variant) => ({
  category: 'base', brand, model, prefix, shape: 'rack', width: 192, height: 54, variant,
  detail: `${count} sortides de fibra`,
  ports: Array.from({length: count}, (_, index) => port(`FO ${index + 1}`, 'out', 'fo', null, true))
});
const station = (model, indoor, band) => ({
  category: 'station', brand: 'Ericsson', model, prefix: 'BTS', shape: 'cabinet',
  width: 100, height: 144, variant: indoor ? 1 : 0, band,
  detail: `${indoor ? 'Interior' : 'Exterior'} · ${band} MHz`, ports: rfPorts(2, 'out')
});
const inlineDevice = (category, model, shape, prefix, variant = 0) => ({
  category, brand: 'Genèric', model, shape, prefix, variant, width: 64, height: 72,
  detail: '50 Ω', ports: [port('Sortida', 'out'), port('Entrada', 'in')]
});
const diplexer = separating => {
  const branch = separating ? 'out' : 'in';
  return {
    category: 'passive', brand: 'Kathrein', model: separating ? 'Diplexor separador' : 'Diplexor combinador',
    prefix: 'DIP', shape: 'filter', width: 100, height: 76, detail: '698–960 / 1710–2690 MHz',
    ports: [port('COM', separating ? 'in' : 'out'), port('Baixa', branch, 'rf', [698,960]), port('Alta', branch, 'rf', [1710,2690])]
  };
};
const catalog = {
  k51: antenna('Kathrein', '80010651', [[1710, 2690]], 0),
  k65: antenna('Kathrein', '80010665V01', [[790, 960], [1710, 2690]], 1, 84),
  huawei: antenna('Huawei', 'Panell 4T4R', [[1710, 2690], [1710, 2690]], 2, 88),
  telnet: antenna('Telnet', 'Sectorial dual', [[790, 960], [1710, 2690]], 3, 82),
  amphenol: antenna('Amphenol', '6175100', [[1710, 2690], [1710, 2690]], 4, 88),
  commscope: antenna('CommScope', 'HBX-6517DS-VTM', [[1710, 2180]], 5),
  er2219: radio('Ericsson', 'Radio 2219', 1800, 2, 0),
  er4415: radio('Ericsson', 'Radio 4415', 2100, 4, 1),
  hw3936: radio('Huawei', 'RRU3936', 1800, 2, 2),
  hw5909: radio('Huawei', 'RRU5909', 2100, 4, 3),
  bb6630: base('Ericsson', 'Baseband 6630', 'BBU', 6, 0),
  bb5900: base('Huawei', 'BBU5900', 'BBU', 6, 1),
  rus: radio('Ericsson', 'RUS 01 · Interior', 900, 2, 4, true),
  rfu: radio('Huawei', 'RFU · Interior', 1800, 2, 5, true),
  dus: base('Ericsson', 'DUS 41 · Interior', 'DU', 4, 2),
  du: base('Huawei', 'DU · Interior', 'DU', 4, 3),
  rbs6101: station('RBS 6101', false, 900),
  rbs6102: station('RBS 6102', false, 1800),
  rbs6201: station('RBS 6201', true, 2100),
  diplexer: diplexer(false),
  separator: diplexer(true),
  cavity: {category: 'passive', brand: 'Kathrein', model: 'Combinador de cavitats', prefix: 'CAV', shape: 'filter', variant: 1, width: 108, height: 82,
    detail: '2:1 · 900 MHz', ports: [port('COM', 'out'), port('E1', 'in', 'rf', [880,960]), port('E2', 'in', 'rf', [880,960])]},
  hybrid: {category: 'passive', brand: 'Kathrein', model: 'Combinador híbrid de 3 dB', prefix: 'HYB', shape: 'filter', variant: 2, width: 96, height: 72,
    detail: '2:2 · 698–2700 MHz', ports: ['S1', 'S2', 'E1', 'E2'].map((name, index) => port(name, index < 2 ? 'out' : 'in', 'rf', [698,2700]))},
  surge: inlineDevice('protection', 'Descarregador coaxial', 'plug', 'DES', 2),
  load: {category: 'protection', model: 'Càrrega terminal', brand: 'Genèric', prefix: 'CT', shape: 'load', width: 58, height: 66, detail: '50 Ω', ports: [port('50 Ω', 'in')]},
  din: inlineDevice('connector', '7/16 DIN', 'plug', 'CON'),
  mini: inlineDevice('connector', '4.3-10', 'plug', 'CON', 1),
  ntype: inlineDevice('connector', 'Tipus N', 'plug', 'CON', 3)
};

function newNode(key, label, left, top) {
  const item = catalog[key];
  return {id: crypto.randomUUID(), key, label, left, top, band: item?.band,
    sector: '', azimuth: 0};
}

function newWire(start, end, cable) {
  return {id: crypto.randomUUID(), start, end, cable, length: cables[cable].length};
}

function exampleProject() {
  const baseband = newNode('bb6630', 'BBU-01', -13, 500);
  const project = {name: 'BTS Madrid Nord', nodes: [baseband], wires: []};
  [-330, 0, 330].forEach((left, index) => {
    const number = index + 1;
    const panel = newNode('k51', `ANT-0${number}`, left, 0);
    panel.sector = `Sector ${number}`;
    panel.azimuth = index * 120;
    const remote = newNode('er2219', `RRU-0${number}`, left, 256);
    project.nodes.push(panel, remote);
    for (const slot of [0, 1]) {
      project.wires.push(newWire([remote.id, slot], [panel.id, slot], 'flex'));
    }
    project.wires.push(newWire([baseband.id, 2 * index + 1], [remote.id, 2], 'fiber'));
  });
  return project;
}
