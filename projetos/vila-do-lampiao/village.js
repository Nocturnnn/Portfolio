export const tile = 32;
export const columns = 32;
export const rows = 18;
export const width = columns * tile;
export const height = rows * tile;
export const spawn = { x: 481, y: 464 };

export const residents = [
  {
    id: 'barista', name: 'Lia · Café', x: 521, y: 241, width: 22,
    lines: [
      'Boa noite! Chegou bem na hora. Acabei de passar o último café do dia.',
      'O Nilo está tocando na praça. Se você ouvir a mesma música duas vezes, é porque ele ainda está escolhendo o final.',
      'A varanda fica aberta enquanto houver luz no lampião. Pode voltar quando quiser.',
    ],
  },
  {
    id: 'jardineiro', name: 'Bento · Horta', x: 182, y: 358, width: 28,
    lines: [
      'Cuidado com as mudas! Estas aqui abrem à noite, quando a vila fica mais quieta.',
      'A água da estufa vem do riacho. Depois da ponte, o caminho sobe até o mirante.',
    ],
  },
  {
    id: 'feirante', name: 'Rosa · Feira', x: 641, y: 490, width: 23,
    lines: [
      'Quer levar uma laranja? As menores são as mais doces. Aprendi isso vendendo as grandes primeiro.',
      'Deixei um recado no mural para quem chega tarde. Aqui, sempre tem alguém acordado.',
    ],
  },
  {
    id: 'viajante', name: 'Tomás · Ponte', x: 805, y: 335, width: 23,
    lines: [
      'Parei para ouvir o riacho. O som muda bem no meio da ponte.',
      'Eu ia seguir viagem hoje, mas a Lia disse que o café ainda estava quente. Acho que vou ficar mais um pouco.',
    ],
  },
  {
    id: 'musico', name: 'Nilo · Praça', x: 566, y: 396, width: 29,
    lines: [
      'Esta se chama Valsa do Lampião. Faço um verso novo quando alguém chega à vila.',
      'O seu começa na ponte ou junto da horta? Cada caminho rende uma melodia diferente.',
      'Fique à vontade para ouvir. Eu ainda tenho um acorde para encontrar.',
    ],
  },
];

export const bridge = { id: 'ponte', x: 797, y: 355, width: 180 };
export const crossing = { top: 306, bottom: 342 };

export const scenery = [
  { id: 'cafe', x: 469, y: 224, width: 246, solid: [367, 164, 572, 220] },
  { id: 'casa', x: 128, y: 162, width: 145, solid: [72, 119, 185, 159] },
  { id: 'estufa', x: 176, y: 304, width: 186, solid: [99, 240, 250, 301] },
  { id: 'mirante', x: 936, y: 238, width: 109, solid: [898, 196, 971, 232] },
  { id: 'casa', x: 925, y: 500, width: 143, solid: [872, 459, 977, 498] },
  { id: 'arvore', x: 477, y: 376, width: 113, solid: [461, 352, 493, 375] },
  { id: 'mesa', x: 349, y: 244, width: 65, solid: [328, 226, 369, 244] },
  { id: 'mesa', x: 577, y: 230, width: 69, solid: [555, 211, 599, 230] },
  { id: 'banco', x: 417, y: 380, width: 62, solid: [394, 368, 440, 380] },
  { id: 'banco', x: 520, y: 381, width: 55, solid: [500, 369, 538, 381] },
  { id: 'mural', x: 614, y: 478, width: 65, solid: [590, 463, 635, 480] },
  { id: 'portao', x: 479, y: 548, width: 130, solid: [420, 524, 442, 548] },
  { id: 'floreira', x: 152, y: 381, width: 50, solid: [132, 367, 171, 379] },
  { id: 'floreira', x: 216, y: 372, width: 44, solid: [198, 358, 234, 371] },
  { id: 'floreira', x: 144, y: 418, width: 51, solid: [123, 405, 165, 418] },
  { id: 'floreira', x: 206, y: 420, width: 53, solid: [186, 406, 227, 420] },
  { id: 'floreira', x: 324, y: 221, width: 52 },
  { id: 'floreira', x: 603, y: 226, width: 52 },
  { id: 'arbusto', x: 467, y: 379, width: 48 },
  { id: 'arbusto', x: 502, y: 380, width: 35 },
  { id: 'arbusto', x: 261, y: 451, width: 80 },
  { id: 'arbusto', x: 309, y: 450, width: 56 },
  { id: 'arbusto', x: 353, y: 518, width: 61 },
  { id: 'arbusto', x: 557, y: 531, width: 74 },
  { id: 'arbusto', x: 680, y: 467, width: 72 },
  { id: 'arbusto', x: 690, y: 255, width: 60 },
  { id: 'arbusto', x: 258, y: 300, width: 68 },
  { id: 'arbusto', x: 271, y: 193, width: 83 },
  { id: 'arbusto', x: 879, y: 274, width: 53 },
  { id: 'arbusto', x: 910, y: 397, width: 65 },
];

const lanternLocations = [
  [298, 234], [608, 252], [264, 372], [365, 439], [599, 424],
  [695, 301], [872, 300], [885, 219], [560, 484], [677, 509], [242, 174],
];

export const lighting = [[475, 163, 107], [180, 260, 68], [936, 202, 62], [481, 490, 75]];
for (const [x, y] of lanternLocations) {
  scenery.push({ id: 'lampiao', x, y, width: 28, solid: [x - 4, y - 9, x + 4, y + 3] });
  lighting.push([x + 5, y - 20, 53]);
}

function addTree(x, y, index) {
  scenery.push({
    id: 'arvore', x, y, width: 64 + (index * 23 % 36),
    solid: [x - 16, y - 23, x + 16, y + 2],
  });
}

for (let index = 0; index < 19; index++) {
  const x = 20 + index * 55;
  if (x > 335 && x < 595 || x > 710 && x < 855) continue;
  addTree(x, 54 + index * 19 % 37, index);
}
for (let index = 0; index < 8; index++) {
  const y = 114 + index * 61;
  addTree(21 + index * 17 % 27, y, index);
  addTree(1006 - index * 17 % 25, y + 8, index + 4);
}
for (const [index, [x, y]] of [
  [71, 490], [157, 519], [233, 549], [306, 573], [365, 594],
  [588, 593], [691, 568], [943, 586], [878, 560],
  [660, 185], [674, 421], [683, 369], [284, 535], [292, 124], [861, 134], [88, 235],
].entries()) addTree(x, y, index);

export const riverColumn = row => 23 - Number(row < 4 || row > 12);

const paths = [
  [10, 6, 19, 13], [11, 4, 18, 7], [3, 5, 10, 6], [7, 6, 10, 11],
  [3, 10, 11, 12], [6, 12, 10, 14], [19, 8, 22, 11], [19, 5, 21, 8],
  [13, 13, 16, 17], [16, 14, 21, 16], [27, 9, 31, 10], [27, 6, 29, 14],
  [27, 13, 30, 15],
];

export function groundAt(column, row) {
  const river = riverColumn(row);
  if (column >= river && column < river + 3) return 'agua-animada';
  if (column === river - 1) return 'margem-oeste';
  if (column === river + 3) return 'margem-leste';
  const variant = 1 + Number((column * 31 + row * 13) % 7 < 3);
  const paved = paths.some(([left, top, right, bottom]) =>
    column >= left && column <= right && row >= top && row <= bottom);
  return (paved ? 'lajota-' : 'grama-') + variant;
}

const solidRects = [
  [516, 523, 538, 550],
  ...scenery.flatMap(item => item.solid ? [item.solid] : []),
  ...residents.map(({ x, y }) => [x - 7, y - 9, x + 7, y + 2]),
];

export function canStand(x, y) {
  const radius = 5;
  if (x < 45 || x > width - 32 || y < 105 || y > height - 25) return false;
  const river = riverColumn(Math.floor(y / tile)) * tile;
  const onBridge = y >= crossing.top && y <= crossing.bottom;
  if (!onBridge && x + radius > river - 8 && x - radius < river + 3 * tile + 8) return false;
  return !solidRects.some(([left, top, right, bottom]) =>
    x + radius > left && x - radius < right && y + radius > top && y - radius < bottom);
}
