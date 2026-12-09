export const width = 900;
export const height = width * 941 / 1672;
export const spawn = { x: 444, y: 354 };

export const residents = [
  {
    id: 'barista', name: 'Lia · Café', x: 473, y: 128, reach: 40,
    lines: [
      'Boa noite! Chegou bem na hora. Acabei de passar o último café do dia.',
      'O Nilo está tocando na praça. Se você ouvir a mesma música duas vezes, é porque ele ainda está escolhendo o final.',
      'A varanda fica aberta enquanto houver luz no lampião. Pode voltar quando quiser.',
    ],
  },
  {
    id: 'jardineiro', name: 'Bento · Horta', x: 158, y: 325, reach: 35,
    lines: [
      'Cuidado com as mudas! Estas aqui abrem à noite, quando a vila fica mais quieta.',
      'A água da estufa vem do riacho. Depois da ponte, o caminho sobe até o mirante.',
    ],
  },
  {
    id: 'feirante', name: 'Rosa · Feira', x: 645, y: 430, reach: 36,
    lines: [
      'Quer levar uma laranja? As menores são as mais doces. Aprendi isso vendendo as grandes primeiro.',
      'Deixei um recado no mural para quem chega tarde. Aqui, sempre tem alguém acordado.',
    ],
  },
  {
    id: 'viajante', name: 'Tomás · Ponte', x: 714, y: 224, reach: 34,
    lines: [
      'Parei para ouvir o riacho. O som muda bem no meio da ponte.',
      'Eu ia seguir viagem hoje, mas a Lia disse que o café ainda estava quente. Acho que vou ficar mais um pouco.',
    ],
  },
  {
    id: 'musico', name: 'Nilo · Praça', x: 510, y: 277, reach: 33,
    lines: [
      'Esta se chama Valsa do Lampião. Faço um verso novo quando alguém chega à vila.',
      'O seu começa na ponte ou junto da horta? Cada caminho rende uma melodia diferente.',
      'Fique à vontade para ouvir. Eu ainda tenho um acorde para encontrar.',
    ],
  },
];

// Polygons follow the visible flagstones, deck, garden aisles and bridge.
const paths = [
  [[275, 173], [340, 175], [344, 151], [520, 147], [582, 176], [633, 180],
    [647, 218], [642, 253], [610, 258], [601, 306], [559, 328], [514, 342],
    [482, 358], [375, 355], [351, 342], [298, 336], [271, 325], [260, 275], [270, 230]],
  [[266, 221], [238, 210], [223, 165], [196, 149], [190, 121], [189, 93],
    [210, 79], [235, 84], [249, 121], [251, 158], [272, 186], [311, 196]],
  [[279, 308], [287, 347], [312, 370], [304, 394], [280, 430], [249, 440],
    [240, 419], [258, 381], [267, 351], [249, 325]],
  [[233, 319], [262, 311], [260, 354], [221, 352], [171, 355], [132, 346],
    [127, 319], [131, 302], [147, 294], [170, 296], [181, 318]],
  [[396, 337], [487, 341], [499, 373], [508, 391], [495, 414], [493, 475],
    [388, 475], [392, 452], [386, 405], [379, 378]],
  [[538, 319], [572, 316], [578, 346], [574, 390], [568, 416], [548, 413], [559, 380], [549, 345]],
  [[546, 341], [577, 343], [587, 364], [620, 376], [629, 404], [671, 407],
    [705, 436], [697, 452], [614, 460], [568, 448], [539, 453], [496, 448],
    [486, 423], [511, 398], [520, 364]],
  [[612, 215], [665, 216], [691, 218], [744, 219], [785, 217], [811, 215],
    [840, 220], [844, 243], [794, 244], [765, 245], [736, 246], [694, 246],
    [650, 246], [613, 254]],
  [[805, 235], [799, 215], [805, 186], [794, 168], [763, 158],
    [767, 141], [812, 148], [830, 184], [838, 236]],
];

const obstacles = [
  [421, 223, 470, 270], // Raised planter under the plaza tree
  [392, 248, 408, 280], [475, 248, 490, 281], [511, 269, 528, 284],
  [338, 132, 380, 162], [535, 137, 586, 161],
  [382, 398, 398, 445], [491, 399, 505, 449], // Gate pillars
  [573, 379, 618, 419], [621, 418, 689, 438], // Noticeboard and market counter
  ...residents.map(({ x, y }) => [x - 6, y - 7, x + 6, y + 3]),
];

function contains(polygon, x, y) {
  let inside = false;
  for (let i = 0, last = polygon.length - 1; i < polygon.length; last = i++) {
    const [ax, ay] = polygon[i];
    const [bx, by] = polygon[last];
    if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) inside = !inside;
  }
  return inside;
}

export function canStand(x, y) {
  const radius = 5;
  if (!paths.some(path => contains(path, x, y))) return false;
  return !obstacles.some(([left, top, right, bottom]) =>
    x + radius > left && x - radius < right && y + radius > top && y - radius < bottom);
}

export const foreground = [
  { depth: 262, bounds: [365, 156, 511, 281], outline: [[368, 220], [391, 184], [443, 159],
    [482, 183], [508, 219], [490, 233], [475, 233], [475, 254], [463, 272], [431, 273],
    [413, 257], [419, 231], [391, 230]] },
  { depth: 431, bounds: [367, 359, 531, 441], outline: [[369, 370], [380, 365], [380, 358],
    [514, 358], [518, 370], [530, 375], [530, 417], [518, 429], [497, 429], [497, 390],
    [478, 388], [474, 401], [440, 426], [421, 402], [414, 386], [399, 386], [399, 437],
    [380, 441], [369, 430]] },
];
