import {
  tile, columns, rows, width, height, spawn, residents, scenery, bridge,
  lighting, groundAt, canStand,
} from './village.js';

const stage = document.querySelector('.stage');
const canvas = stage.querySelector('canvas');
const context = canvas.getContext('2d', { alpha: false });
const status = document.querySelector('#loading');
const controls = document.querySelector('.controls');
const nearby = document.querySelector('#nearby');
const talk = document.querySelector('#talk');
const fullscreen = document.querySelector('#fullscreen');
const dialog = document.querySelector('dialog');
const speaker = document.querySelector('#speaker');
const portrait = document.querySelector('#portrait');
const line = document.querySelector('#line');
const advance = document.querySelector('#advance');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const touch = matchMedia('(pointer: coarse)');

const directions = {
  ArrowUp: 'up', ArrowLeft: 'left', ArrowDown: 'down', ArrowRight: 'right',
  w: 'up', a: 'left', s: 'down', d: 'right',
};
const facingColumn = { down: 0, left: 1, right: 2, up: 3 };
const pressed = new Map();
const fingers = new Map();
const player = { ...spawn, facing: 'up', stride: 0 };
const sprites = new Map();
const shore = document.createElement('canvas');
shore.width = width;
shore.height = height;
const wetTiles = [];
const camera = { x: 0, y: 0 };

let ready = false;
let target;
let conversation;
let lastFrame;
let returnFocus;

function clearMovement() {
  pressed.clear();
  fingers.clear();
}

window.addEventListener('blur', clearMovement);
document.addEventListener('visibilitychange', clearMovement);
window.addEventListener('keydown', event => {
  if (!ready || event.ctrlKey || event.altKey || event.metaKey) return;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (key === 'e') {
    event.preventDefault();
    if (!event.repeat) {
      if (conversation) nextLine();
      else startConversation();
    }
    return;
  }
  if (conversation || !Object.hasOwn(directions, key)) return;
  event.preventDefault();
  pressed.set(event.code || key, directions[key]);
});
window.addEventListener('keyup', event => pressed.delete(event.code || event.key.toLowerCase()));

for (const button of controls.querySelectorAll('[data-direction]')) {
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    fingers.set(event.pointerId, button.dataset.direction);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, event => fingers.delete(event.pointerId));
  }
}

canvas.addEventListener('pointerdown', () => canvas.focus({ preventScroll: true }));
nearby.addEventListener('click', startConversation);
talk.addEventListener('click', startConversation);
advance.addEventListener('click', nextLine);
document.querySelector('#close').addEventListener('click', closeConversation);
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeConversation();
});

function closeConversation() {
  if (!conversation) return;
  conversation = null;
  dialog.close();
  clearMovement();
  if (returnFocus instanceof HTMLElement && returnFocus !== document.body && !returnFocus.hidden) {
    returnFocus.focus({ preventScroll: true });
  } else {
    canvas.focus({ preventScroll: true });
  }
}

fullscreen.hidden = !stage.requestFullscreen || !document.fullscreenEnabled;
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement === stage) await document.exitFullscreen();
    else await stage.requestFullscreen();
  } catch {
    fullscreen.hidden = true;
  }
});
document.addEventListener('fullscreenchange', () => {
  const active = document.fullscreenElement === stage;
  fullscreen.setAttribute('aria-pressed', String(active));
  fullscreen.title = active ? 'Sair da tela cheia' : 'Tela cheia';
});

function startConversation() {
  if (!target || conversation) return;
  returnFocus = document.activeElement;
  conversation = { resident: target, index: 0 };
  clearMovement();
  const [offsetX, offsetY] = [target.x - player.x, target.y - player.y];
  player.facing = Math.abs(offsetX) > Math.abs(offsetY)
    ? (offsetX < 0 ? 'left' : 'right')
    : (offsetY < 0 ? 'up' : 'down');
  speaker.textContent = target.name;
  portrait.src = sprites.get(target.id).image.src;
  showLine();
  dialog.showModal();
  advance.focus();
}

function showLine() {
  const { resident, index } = conversation;
  line.textContent = resident.lines[index];
  advance.textContent = index === resident.lines.length - 1 ? 'Encerrar conversa' : 'Continuar';
}

function nextLine() {
  if (!conversation) return;
  conversation.index++;
  if (conversation.index === conversation.resident.lines.length) closeConversation();
  else showLine();
}

function resize() {
  const ratio = stage.clientWidth / Math.max(1, stage.clientHeight);
  const viewWidth = Math.min(width, Math.max(1, Math.round(height * ratio)));
  const viewHeight = Math.min(height, Math.max(1, Math.round(viewWidth / ratio)));
  canvas.width = viewWidth;
  canvas.height = viewHeight;
  context.imageSmoothingEnabled = false;
}

function update(delta) {
  if (conversation) return;
  const held = [...pressed.values(), ...fingers.values()];
  const horizontal = Number(held.includes('right')) - Number(held.includes('left'));
  const vertical = Number(held.includes('down')) - Number(held.includes('up'));
  if (horizontal || vertical) {
    const activeDirection = held.findLast(direction => {
      if (direction === 'left') return horizontal < 0;
      if (direction === 'right') return horizontal > 0;
      if (direction === 'up') return vertical < 0;
      return vertical > 0;
    });
    player.facing = activeDirection;
    const distance = 126 * delta / Math.hypot(horizontal, vertical);
    const x = player.x + horizontal * distance;
    const y = player.y + vertical * distance;
    const oldX = player.x;
    const oldY = player.y;
    if (canStand(x, player.y)) player.x = x;
    if (canStand(player.x, y)) player.y = y;
    player.stride = player.x !== oldX || player.y !== oldY ? player.stride + delta : 0;
  } else {
    player.stride = 0;
  }
  const previous = target;
  let nearest = 42;
  target = undefined;
  for (const resident of residents) {
    const distance = Math.hypot(resident.x - player.x, resident.y - player.y);
    if (distance < nearest) {
      target = resident;
      nearest = distance;
    }
  }
  if (previous !== target) {
    nearby.textContent = target ? (touch.matches ? 'Conversar' : 'E · Conversar') : '';
    if (target) nearby.setAttribute('aria-label', 'Conversar com ' + target.name.split(' · ')[0]);
    talk.disabled = !target;
  }
}

function paintGround() {
  const ground = shore.getContext('2d', { alpha: false });
  ground.imageSmoothingEnabled = false;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const name = groundAt(column, row);
      const x = column * tile;
      const y = row * tile;
      const image = sprites.get(name).image;
      if (name === 'agua-animada') {
        wetTiles.push([x, y]);
        ground.drawImage(image, 0, 0, 64, 64, x, y, tile, tile);
      } else if (name.startsWith('lajota-')) {
        drawPathTile(ground, image, column, row);
      } else {
        ground.drawImage(image, x, y, tile, tile);
      }
    }
  }
  ground.fillStyle = '#4c392a';
  ground.fillRect(103, 325, 135, 104);
  ground.strokeStyle = '#7a5a3b';
  ground.lineWidth = 2;
  ground.strokeRect(103, 325, 135, 104);
  ground.fillStyle = '#594129';
  for (const y of [340, 378, 416]) ground.fillRect(109, y, 123, 3);
}

function drawPathTile(ground, image, column, row) {
  const x = column * tile;
  const y = row * tile;
  const paved = (dx, dy) => groundAt(column + dx, row + dy).startsWith('lajota-');
  const tl = !paved(-1, 0) && !paved(0, -1) ? 7 : 0;
  const tr = !paved(1, 0) && !paved(0, -1) ? 7 : 0;
  const bl = !paved(-1, 0) && !paved(0, 1) ? 7 : 0;
  const br = !paved(1, 0) && !paved(0, 1) ? 7 : 0;

  ground.drawImage(sprites.get('grama-1').image, x, y, tile, tile);
  ground.save();
  ground.beginPath();
  ground.moveTo(x + tl, y);
  ground.lineTo(x + tile - tr, y);
  ground.lineTo(x + tile, y + tr);
  ground.lineTo(x + tile, y + tile - br);
  ground.lineTo(x + tile - br, y + tile);
  ground.lineTo(x + bl, y + tile);
  ground.lineTo(x, y + tile - bl);
  ground.lineTo(x, y + tl);
  ground.closePath();
  ground.clip();
  ground.drawImage(image, x, y, tile, tile);
  ground.restore();
}

function drawSprite({ id, x, y, width: spriteWidth }) {
  const { image, largura, altura, ancora } = sprites.get(id);
  const scale = spriteWidth / largura;
  context.drawImage(image, Math.round(x - ancora[0] * scale), Math.round(y - ancora[1] * scale),
    spriteWidth, Math.round(altura * scale));
}

function drawPlayer() {
  const sprite = sprites.get('jogador');
  const row = player.stride ? 1 + Math.floor(player.stride * 8) % 2 : 0;
  const column = facingColumn[player.facing];
  context.fillStyle = '#101715a6';
  context.beginPath();
  context.ellipse(Math.round(player.x), Math.round(player.y + 1), 9, 4, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#ffe7adbd';
  context.stroke();
  context.drawImage(sprite.image, column * 96, row * 96, 96, 96,
    Math.round(player.x) - 25, Math.round(player.y) - 44, 50, 50);
}

function drawLights(time) {
  context.save();
  context.globalCompositeOperation = 'screen';
  for (const [x, y, radius] of lighting) {
    const glow = context.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, 'rgba(201, 117, 37, .25)');
    glow.addColorStop(0.45, 'rgba(161, 93, 26, .12)');
    glow.addColorStop(1, 'rgba(161, 93, 26, 0)');
    context.fillStyle = glow;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  if (!reducedMotion.matches) {
    context.fillStyle = '#ffe492';
    for (let index = 0; index < 14; index++) {
      const x = 61 + index * 137 % 900 + 9 * Math.sin(time * .7 + index);
      const y = 126 + index * 83 % 405 + 7 * Math.cos(time * .9 + index);
      context.globalAlpha = .08 + .46 * Math.pow(.5 + .5 * Math.sin(time * 1.5 + index), 3);
      context.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
  }
  context.restore();
}

const actors = [...scenery, ...residents];
function render(timestamp) {
  const time = timestamp / 1000;
  const delta = Math.min(.035, time - (lastFrame ?? time));
  lastFrame = time;
  update(delta);
  camera.x = Math.round(Math.max(0, Math.min(width - canvas.width, player.x - canvas.width / 2)));
  camera.y = Math.round(Math.max(0, Math.min(height - canvas.height, player.y - canvas.height / 2)));
  context.save();
  context.translate(-camera.x, -camera.y);
  context.drawImage(shore, 0, 0);
  const water = sprites.get('agua-animada');
  const frame = reducedMotion.matches ? 0 : Math.floor(time * water.fps) % water.quadros;
  for (const [x, y] of wetTiles) context.drawImage(water.image, frame * 64, 0, 64, 64, x, y, tile, tile);
  drawSprite(bridge);
  for (const actor of [...actors, player].sort((a, b) => a.y - b.y)) {
    if (actor === player) drawPlayer();
    else drawSprite(actor);
  }
  drawLights(time);
  context.restore();

  nearby.hidden = !target || Boolean(conversation);
  if (target && !conversation) {
    nearby.style.left = 100 * (target.x - camera.x) / canvas.width + '%';
    nearby.style.top = 100 * (target.y - camera.y - 48) / canvas.height + '%';
  }
  requestAnimationFrame(render);
}

async function load() {
  if (!context) throw new Error('Canvas 2D indisponível');
  const response = await fetch('assets.json');
  if (!response.ok) throw new Error('Falha ao carregar a lista de assets');
  const catalog = await response.json();
  await Promise.all(catalog.map(async entry => {
    const image = new Image();
    image.src = entry.arquivo;
    await image.decode();
    sprites.set(entry.id, { ...entry, image });
  }));
  paintGround();
  resize();
  new ResizeObserver(resize).observe(stage);
  ready = true;
  status.hidden = true;
  controls.hidden = false;
  requestAnimationFrame(render);
}

load().catch(error => {
  status.textContent = 'Não foi possível carregar a vila. Recarregue a página para tentar novamente.';
  console.error(error);
});
