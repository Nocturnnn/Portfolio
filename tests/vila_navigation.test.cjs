const assert = require('node:assert/strict');
const test = require('node:test');

const village = import('../projetos/vila-do-lampiao/village.js');

test('crosses the bridge in both directions from different parts of the deck', async () => {
  const { canStand, walkAlongStreet } = await village;
  for (const x of [661, 782]) {
    assert(!canStand(x, 228), 'front lantern blocks the player footprint');
    assert(canStand(x, 221), 'the deck behind the lantern stays open');
  }
  for (const startY of [223, 229, 235]) {
    let position = [631, startY];
    for (let step = 0; step < 100; step++) position = walkAlongStreet(...position, 2, 0);
    assert(position[0] >= 800, `eastbound from y=${startY}`);

    position = [808, startY];
    for (let step = 0; step < 100; step++) position = walkAlongStreet(...position, -2, 0);
    assert(position[0] <= 636, `westbound from y=${startY}`);
  }
});

test('slides along a sloped street edge while staying on the road', async () => {
  const { canStand, walkAlongStreet } = await village;
  assert(canStand(607, 247));
  assert(!canStand(607, 250));

  const [x, y] = walkAlongStreet(607, 247, 0, 3);
  assert(x < 607 && y > 247);
  assert(canStand(x, y));
});

test('keeps feet off landmarks and lets the player use the south gate', async () => {
  const { canStand, spawn, walkAlongStreet } = await village;
  const blocked = [[158, 324], [740, 270], [440, 245], [502, 271], [382, 433]];
  for (const point of blocked) assert(!canStand(...point), point.join(', '));

  let position = [spawn.x, spawn.y];
  for (let step = 0; step < 45; step++) position = walkAlongStreet(...position, 0, 3);
  assert(position[1] > 468);
});

test('meets the market vendor at his stall instead of calling from the plaza', async () => {
  const { residentNear, spawn, walkAlongStreet } = await village;
  assert.equal(residentNear(554, 321), undefined);

  let position = [spawn.x, spawn.y];
  for (let step = 0; step < 60; step++) position = walkAlongStreet(...position, 0, 2);
  for (let step = 0; step < 100; step++) position = walkAlongStreet(...position, 2, 0);
  assert.equal(residentNear(...position)?.name, 'Afonso · Feira');
});

test('keeps feet off the plaza flowers, musician and trees while leaving the stone bend open', async () => {
  const { canStand, residentNear } = await village;
  for (const [x, y] of [[380, 252], [313, 374], [513, 252]]) assert(!canStand(x, y));
  assert.equal(residentNear(503, 299)?.id, 'musico');

  assert(canStand(320, 330));
  const positions = [[320, 330]];
  const visited = new Set(['320,330']);
  for (let index = 0; index < positions.length; index++) {
    const [x, y] = positions[index];
    for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
      const next = [x + dx, y + dy];
      const key = next.join(',');
      if (next[1] < 326 || next[0] > 343 || visited.has(key) || !canStand(...next)) continue;
      visited.add(key);
      positions.push(next);
    }
  }
  assert(visited.has('262,416'), 'the stone path remains connected through its bend');
});
