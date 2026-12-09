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
    id: 'jardineiro', name: 'Bento · Horta', x: 158, y: 325, reach: 25, approach: { x: 289, y: 289 },
    lines: [
      'Cuidado com as mudas! Estas aqui abrem à noite, quando a vila fica mais quieta.',
      'A água da estufa vem do riacho. Depois da ponte, o caminho sobe até o mirante.',
    ],
  },
  {
    id: 'feirante', name: 'Rosa · Feira', x: 645, y: 430, reach: 24, approach: { x: 554, y: 321 },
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

// Walkable areas are traced against the painted streets and bridge deck.
const streets = [
  // Main square, including the paved approach to the café counter.
  [[282, 181], [315, 185], [342, 177], [442, 177], [446, 155], [499, 155],
    [500, 179], [606, 179], [633, 189], [629, 207], [619, 216], [619, 246],
    [606, 254], [597, 262], [594, 307], [579, 318], [547, 329], [511, 338],
    [484, 343], [393, 345], [345, 338], [322, 337], [308, 329], [279, 321],
    [282, 284], [278, 250], [275, 231], [265, 223], [265, 204]],
  // Stone lane along the east side of the café.
  [[605, 192], [610, 174], [610, 145], [613, 129], [614, 111], [624, 106], [651, 107],
    [653, 119], [642, 130], [639, 156], [637, 183], [630, 203], [615, 210]],
  // Narrow street toward the house on the northwest corner.
  [[264, 211], [263, 187], [241, 170], [226, 138], [201, 133], [180, 132],
    [154, 126], [142, 119], [148, 110], [175, 111], [201, 110], [218, 103],
    [219, 85], [239, 80], [245, 109], [251, 136], [265, 163], [285, 177],
    [301, 197], [300, 215]],
  // Side street west of the entrance gate. The fenced garden stays closed.
  [[316, 306], [343, 326], [337, 352], [328, 369], [302, 388], [298, 405],
    [280, 430], [263, 432], [250, 421], [254, 402], [264, 383], [286, 366],
    [297, 355], [299, 333]],
  // South entrance and the street through the two gate posts.
  [[409, 324], [493, 327], [490, 353], [483, 367], [481, 390], [483, 424],
    [488, 454], [489, 488], [436, 492], [410, 479], [411, 447], [408, 426],
    [408, 389], [403, 366]],
  // Bridge deck and the paved landing beyond the river.
  [[602, 219], [642, 221], [656, 219], [677, 216], [707, 214], [737, 214],
    [768, 219], [792, 222], [821, 218], [838, 219], [837, 235], [820, 247],
    [794, 247], [776, 239], [750, 239], [710, 239], [684, 240], [656, 242],
    [631, 251], [601, 250]],
];

const obstacles = [
  [413, 230, 477, 269], // Planter and trunk
  [390, 249, 407, 275], [474, 247, 492, 275], [424, 265, 465, 282],
  [511, 272, 529, 285], // Musician's case
  [374, 421, 404, 457], [486, 421, 516, 457], // Gate posts
  ...residents.filter(resident => !resident.approach).map(({ x, y }) => [x - 6, y - 6, x + 6, y + 3]),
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

// Check the footprint around the player's feet, including across joined streets.
const radius = 4;
const footOffsets = [[0, 0], [-radius, 0], [radius, 0], [0, -radius], [0, radius]];

export function canStand(x, y) {
  return footOffsets.every(([dx, dy]) => streets.some(street => contains(street, x + dx, y + dy))) &&
    !obstacles.some(([left, top, right, bottom]) =>
      x + radius > left && x - radius < right && y + radius > top && y - radius < bottom);
}

// Only the painted object is redrawn in front; its footprint controls depth.
export const foreground = [
  {
    depth: 270,
    outline: [[377, 210], [376, 203], [384, 201], [386, 187], [397, 181], [410, 180],
      [413, 169], [426, 166], [435, 158], [447, 160], [456, 166], [469, 165],
      [475, 176], [485, 176], [491, 187], [496, 195], [503, 201], [498, 210],
      [490, 218], [481, 217], [479, 227], [472, 231], [463, 229], [463, 218],
      [455, 218], [448, 230], [450, 246], [457, 256], [444, 258], [433, 254],
      [431, 240], [427, 230], [416, 220], [410, 230], [401, 229], [398, 222],
      [388, 224], [385, 219], [378, 218]],
  },
  {
    depth: 446,
    outline: [[373, 364], [392, 364], [393, 376], [410, 376], [410, 372], [415, 372],
      [416, 376], [469, 376], [470, 372], [475, 372], [476, 376], [493, 376],
      [493, 364], [511, 364], [511, 377], [509, 377], [509, 445], [494, 445],
      [494, 404], [480, 392], [480, 408], [469, 402], [460, 411], [460, 391],
      [457, 391], [457, 419], [452, 416], [443, 423], [434, 416], [430, 420],
      [430, 391], [424, 391], [424, 411], [415, 404], [406, 410], [406, 397],
      [392, 406], [392, 445], [376, 445], [376, 377], [373, 377]],
  },
  {
    depth: 248,
    outline: [[650, 236], [667, 236], [681, 234], [701, 233], [702, 231], [707, 231],
      [708, 233], [730, 233], [740, 233], [740, 231], [745, 231], [746, 234],
      [760, 236], [773, 237], [786, 237], [786, 249], [774, 249], [750, 245],
      [727, 244], [702, 244], [680, 247], [663, 251], [650, 251]],
  },
];
