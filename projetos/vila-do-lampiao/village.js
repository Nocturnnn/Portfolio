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
    id: 'feirante', name: 'Afonso · Feira', x: 645, y: 429, reach: 35,
    lines: [
      'Quer levar uma laranja? As menores são as mais doces. Aprendi isso vendendo as grandes primeiro.',
      'Deixei um recado no mural para quem chega tarde. Aqui, sempre tem alguém acordado.',
    ],
  },
  {
    id: 'viajante', name: 'Tomás · Ponte', x: 824, y: 214, reach: 31,
    lines: [
      'Parei para ouvir o riacho. O som muda bem no meio da ponte.',
      'Eu ia seguir viagem hoje, mas a Lia disse que o café ainda estava quente. Acho que vou ficar mais um pouco.',
    ],
  },
  {
    id: 'musico', name: 'Nilo · Praça', x: 502, y: 271, reach: 35,
    lines: [
      'Esta se chama Valsa do Lampião. Faço um verso novo quando alguém chega à vila.',
      'O seu começa na ponte ou junto da horta? Cada caminho rende uma melodia diferente.',
      'Fique à vontade para ouvir. Eu ainda tenho um acorde para encontrar.',
    ],
  },
];

export function residentNear(x, y) {
  let target;
  let nearest = Infinity;
  for (const resident of residents) {
    const point = resident.approach ?? resident;
    const distance = Math.hypot(point.x - x, point.y - y);
    if (distance <= resident.reach && distance < nearest) {
      target = resident;
      nearest = distance;
    }
  }
  return target;
}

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
  [[316, 306], [343, 326], [335, 340], [323, 347], [321, 356], [313, 367],
    [304, 377], [304, 384], [293, 389], [288, 398], [277, 401], [277, 410],
    [271, 419], [274, 429], [270, 435], [250, 435], [249, 422], [246, 411],
    [250, 397], [256, 387], [271, 379], [278, 373], [285, 365], [298, 359],
    [306, 348], [307, 337], [306, 326]],
  // South entrance and the street through the two gate posts.
  [[409, 324], [493, 327], [490, 353], [483, 367], [481, 390], [483, 424],
    [488, 454], [489, 488], [436, 492], [410, 479], [411, 447], [408, 426],
    [408, 389], [403, 366]],
  // The market lane branches off past the south gate, in front of the stall.
  [[470, 464], [499, 469], [522, 465], [545, 458], [563, 446], [568, 431],
    [579, 427], [592, 432], [597, 447], [626, 447], [672, 448], [698, 447],
    [697, 459], [667, 461], [616, 460], [587, 460], [569, 465], [551, 474],
    [526, 480], [501, 484], [472, 484]],
  // Bridge deck and the paved landing beyond the river.
  [[602, 219], [642, 218], [656, 214], [677, 213], [707, 211], [737, 211],
    [768, 212], [792, 216], [821, 216], [838, 219], [837, 235], [820, 247],
    [794, 247], [776, 241], [750, 239], [710, 238], [684, 240], [656, 242],
    [631, 251], [601, 250]],
];

const obstacles = [
  [413, 230, 477, 269], // Planter and trunk
  [366, 243, 390, 261], [377, 234, 407, 258], // Raised flowers west of the tree
  [390, 249, 407, 275], [474, 247, 492, 275], [424, 265, 465, 282],
  [491, 234, 516, 277], [513, 250, 529, 265], [511, 270, 529, 285], // Musician, guitar and case
  [374, 421, 404, 457], [486, 421, 516, 457], // Gate posts
  [573, 378, 621, 421], [594, 420, 702, 447], // Noticeboard and market stall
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
const bridgeLanterns = [[661, 240], [782, 240]];
const lanternClearanceX = 8 + radius;
const lanternClearanceY = 14 + radius;
const footOffsets = [[0, 0], [-radius, 0], [radius, 0], [0, -radius], [0, radius]];

export function canStand(x, y) {
  return footOffsets.every(([dx, dy]) => streets.some(street => contains(street, x + dx, y + dy))) &&
    !bridgeLanterns.some(([postX, postY]) => Math.hypot((x - postX) / lanternClearanceX, (y - postY) / lanternClearanceY) < 1) &&
    !obstacles.some(([left, top, right, bottom]) =>
      x + radius > left && x - radius < right && y + radius > top && y - radius < bottom);
}

// Only the painted object is redrawn in front; its footprint controls depth.
// Try progressively shallower approaches when the footprint hits an angled curb.
const glideAngles = [0, 18, -18, 36, -36, 54, -54].map(angle => angle * Math.PI / 180);

export function walkAlongStreet(x, y, dx, dy) {
  const approachingLantern = dy === 0 && dx !== 0 && bridgeLanterns.some(([postX, postY]) =>
    (postX - x) * Math.sign(dx) >= 0 && Math.abs(x - postX) < 18 && Math.abs(y - postY) < 23);
  for (const candidate of glideAngles) {
    const angle = approachingLantern && dx > 0 ? -candidate : candidate;
    const nextX = x + dx * Math.cos(angle) - dy * Math.sin(angle);
    const nextY = y + dx * Math.sin(angle) + dy * Math.cos(angle);
    if (canStand(nextX, nextY)) return [nextX, nextY];
  }
  // Enter the deck on the north side when the post blocks a straight approach.
  if (approachingLantern && canStand(x, y - Math.abs(dx))) return [x, y - Math.abs(dx)];
  return [x, y];
}

export const foreground = [
  {
    depth: 270,
    outline: [[486, 246], [487, 240], [494, 237], [496, 231], [504, 230], [512, 235],
      [514, 238], [519, 241], [515, 246], [514, 251], [512, 253], [523, 250],
      [531, 248], [534, 253], [522, 258], [519, 263], [515, 267], [510, 268],
      [510, 274], [505, 275], [503, 270], [499, 270], [498, 275], [492, 275],
      [492, 268], [488, 262], [489, 252]],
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
    depth: 254,
    outline: [[657, 222], [663, 222], [667, 227], [667, 232], [666, 240],
      [668, 244], [666, 247], [666, 254], [656, 254], [656, 246], [654, 245],
      [655, 240], [655, 232], [654, 229]],
  },
  {
    depth: 255,
    outline: [[778, 223], [784, 223], [788, 228], [788, 233], [787, 241],
      [789, 245], [787, 248], [787, 255], [777, 255], [777, 247], [775, 246],
      [776, 241], [776, 233], [775, 230]],
  },
  {
    depth: 246,
    outline: [[661, 239], [678, 235], [685, 235], [685, 233], [689, 233], [691, 235],
      [701, 233], [707, 233], [707, 231], [711, 231], [714, 233], [735, 233],
      [738, 231], [743, 231], [746, 234], [757, 235], [773, 238], [778, 239],
      [778, 247], [772, 249], [754, 246], [732, 245], [711, 245], [687, 248], [662, 251]],
  },
];
