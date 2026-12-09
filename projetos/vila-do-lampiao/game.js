import {
  width, height, spawn, residents, residentNear, foreground, walkAlongStreet,
} from './village.js';
import { createAtmosphere } from './atmosphere.js';

const stage = document.querySelector('.stage');
const canvas = stage.querySelector('canvas');
const context = canvas.getContext('2d', { alpha: false });
const status = document.querySelector('#loading');
const controls = document.querySelector('.controls');
const nearby = document.querySelector('#nearby');
const nearbyName = document.querySelector('#nearby-name');
const nearbyAction = document.querySelector('#nearby-action');
const talk = document.querySelector('#talk');
const fullscreen = document.querySelector('#fullscreen');
const dialog = document.querySelector('dialog');
const speaker = document.querySelector('#speaker');
const portrait = document.querySelector('#portrait');
const line = document.querySelector('#line');
const advance = document.querySelector('#advance');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const directions = {
  ArrowUp: 'up', ArrowLeft: 'left', ArrowDown: 'down', ArrowRight: 'right',
  w: 'up', a: 'left', s: 'down', d: 'right',
};
const facingColumn = { down: 0, left: 1, right: 2, up: 3 };
const backgroundFoliage = [
  { id: 'copa-esquerda', x: 300, y: 73, box: [259, 13, 342, 73], sway: .023, phase: .5 },
  { id: 'copa-direita', x: 614, y: 59, box: [566, 9, 659, 59], sway: .018, phase: 2.7 },
];
const bridgeVisitor = residents.find(resident => resident.id === 'viajante');
const worldSprites = [
  { id: 'tomas-mapa', x: bridgeVisitor.x, y: bridgeVisitor.y, box: [693, 180, 731, 230], anchor: [711, 226], sway: 0, phase: 0 },
  { id: 'arvore-praca', x: 442, y: 260, box: [368, 153, 507, 263], sway: .024, phase: 1.7 },
];
const occluders = foreground.map(({ depth, outline }) => {
  const path = new Path2D();
  for (const [x, y] of outline) path.lineTo(x, y);
  path.closePath();
  const xs = outline.map(([x]) => x);
  return { depth, path, left: Math.min(...xs), right: Math.max(...xs),
    top: Math.min(...outline.map(([, y]) => y)) };
});
const pressed = new Map();
const fingers = new Map();
const player = { ...spawn, facing: 'up', stride: 0 };
const sprites = new Map();
const camera = { x: 0, y: 0, width, height };
const usedSprites = new Set(['cenario', 'jogador', 'jogador-costas',
  ...[...backgroundFoliage, ...worldSprites].map(item => item.id)]);
const atmosphere = context && createAtmosphere(context);

let ready = false;
let target;
let conversation;
let lastFrame;
let returnFocus;
let nextFrame = null;
let interactionX;
let interactionY;
let backdrop;
let backdropX;
let backdropY;
let backdropReady = false;

function scheduleFrame() {
  if (ready && !document.hidden && nextFrame === null) nextFrame = requestAnimationFrame(render);
}

function clearMovement() {
  pressed.clear();
  fingers.clear();
  scheduleFrame();
}

window.addEventListener('blur', clearMovement);
document.addEventListener('visibilitychange', () => {
  clearMovement();
  lastFrame = undefined;
  if (document.hidden && nextFrame !== null) {
    cancelAnimationFrame(nextFrame);
    nextFrame = null;
  }
});
reducedMotion.addEventListener('change', scheduleFrame);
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
  scheduleFrame();
});
window.addEventListener('keyup', event => {
  if (pressed.delete(event.code || event.key.toLowerCase())) scheduleFrame();
});

for (const button of controls.querySelectorAll('[data-direction]')) {
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    fingers.set(event.pointerId, button.dataset.direction);
    scheduleFrame();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, event => {
      if (fingers.delete(event.pointerId)) scheduleFrame();
    });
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
  const bounds = stage.getBoundingClientRect();
  const displayWidth = Math.max(1, bounds.width);
  const displayHeight = Math.max(1, bounds.height);
  const ratio = displayWidth / displayHeight;
  camera.width = Math.min(width, height * ratio);
  camera.height = Math.min(height, width / ratio);
  const scale = Math.min(devicePixelRatio || 1, 4096 / Math.max(displayWidth, displayHeight));
  canvas.width = Math.round(displayWidth * scale);
  canvas.height = Math.round(displayHeight * scale);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  backdropReady = false;
  backdropX = undefined;
  backdropY = undefined;
  scheduleFrame();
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
    const distance = 112 * delta / Math.hypot(horizontal, vertical);
    const oldX = player.x;
    const oldY = player.y;
    [player.x, player.y] = walkAlongStreet(oldX, oldY, horizontal * distance, vertical * distance);
    player.stride = player.x !== oldX || player.y !== oldY ? player.stride + delta : 0;
  } else {
    player.stride = 0;
  }
  if (interactionX === player.x && interactionY === player.y) return;
  interactionX = player.x;
  interactionY = player.y;
  const previous = target;
  target = residentNear(player.x, player.y);
  if (previous !== target) {
    if (target) {
      portrait.src = sprites.get(target.id).arquivo;
      const name = target.name.split(' · ')[0];
      const action = target.approach ? 'Chamar ' + name : 'Conversar';
      nearbyName.textContent = name;
      nearbyAction.textContent = action === 'Conversar' ? 'Conversar' : 'Chamar da rua';
      nearby.setAttribute('aria-label', target.approach ? action : 'Conversar com ' + name);
      talk.textContent = target.approach ? action : 'Conversar com ' + name;
    } else {
      talk.textContent = 'Conversar';
    }
    talk.disabled = !target;
  }
}

function drawPlayer() {
  context.fillStyle = '#20181165';
  context.beginPath();
  context.ellipse(player.x, player.y + 1, 9.5, 3, 0, 0, Math.PI * 2);
  context.fill();

  if (player.facing === 'up' && !player.stride) {
    const { image, ancora } = sprites.get('jogador-costas');
    const scale = width / sprites.get('cenario').largura;
    context.drawImage(image, player.x - ancora[0] * scale, player.y - ancora[1] * scale,
      image.naturalWidth * scale, image.naturalHeight * scale);
    return;
  }
  const { image, quadro, ancora } = sprites.get('jogador');
  const [frameWidth, frameHeight] = quadro;
  const scale = 64 / frameWidth;
  const row = player.stride ? 1 + Math.floor(player.stride * 8) % 2 : 0;
  const column = facingColumn[player.facing];
  context.drawImage(image, column * frameWidth, row * frameHeight, frameWidth, frameHeight,
    player.x - ancora[0] * scale, player.y - ancora[1] * scale, 64, frameHeight * scale);
}

function cacheBackdrop(scaleX, scaleY) {
  if (backdropX !== camera.x || backdropY !== camera.y) {
    backdropX = camera.x;
    backdropY = camera.y;
    backdropReady = false;
    return;
  }
  if (backdropReady) return;
  // Cache only a settled viewport. Rebuilding while panning would draw the map twice.
  backdrop ??= document.createElement('canvas');
  if (backdrop.width !== canvas.width) backdrop.width = canvas.width;
  if (backdrop.height !== canvas.height) backdrop.height = canvas.height;
  const cached = backdrop.getContext('2d', { alpha: false });
  cached.imageSmoothingEnabled = true;
  cached.imageSmoothingQuality = 'high';
  cached.setTransform(scaleX, 0, 0, scaleY, -camera.x * scaleX, -camera.y * scaleY);
  cached.drawImage(sprites.get('cenario').image, 0, 0, width, height);
  backdropReady = true;
}

function drawMap() {
  if (!backdropReady) {
    context.drawImage(sprites.get('cenario').image, 0, 0, width, height);
    return;
  }
  context.save();
  context.resetTransform();
  context.drawImage(backdrop, 0, 0);
  context.restore();
}

function drawForeground() {
  for (const { depth, path, left, right, top } of occluders) {
    if (player.y >= depth || player.y + 7 < top || player.x + 32 < left || player.x - 32 > right) continue;
    context.save();
    context.clip(path);
    drawMap();
    context.restore();
  }
}

function drawWorldSprite(sprite, time, motion) {
  const { id, x, y, sway, phase, box, anchor = [x, y] } = sprite;
  const [left, top, right, bottom] = box;
  context.save();
  context.translate(x, y);
  if (motion && sway) {
    const tilt = Math.sin(time * 1.35 + phase) * sway + Math.sin(time * 2.6 + phase) * sway * .28;
    context.transform(1, 0, tilt, 1, 0, 0);
  }
  context.drawImage(sprites.get(id).image, left - anchor[0], top - anchor[1], right - left, bottom - top);
  context.restore();
}

function render(timestamp) {
  nextFrame = null;
  const time = timestamp / 1000;
  const delta = Math.min(.035, time - (lastFrame ?? time));
  lastFrame = time;
  update(delta);
  camera.x = Math.max(0, Math.min(width - camera.width, player.x - camera.width / 2));
  camera.y = Math.max(0, Math.min(height - camera.height, player.y - camera.height / 2));
  const scaleX = canvas.width / camera.width;
  const scaleY = canvas.height / camera.height;
  cacheBackdrop(scaleX, scaleY);
  context.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  context.translate(-camera.x, -camera.y);
  const motion = !reducedMotion.matches;
  drawMap();
  atmosphere.water(time, motion);
  if (motion) for (const foliage of backgroundFoliage) drawWorldSprite(foliage, time, motion);
  atmosphere.lights(time, motion);
  for (const layer of worldSprites) if (layer.y <= player.y) drawWorldSprite(layer, time, motion);
  drawPlayer();
  for (const layer of worldSprites) if (layer.y > player.y) drawWorldSprite(layer, time, motion);
  drawForeground();
  atmosphere.fireflies(time, motion);

  const hideNearby = !target || Boolean(conversation);
  if (nearby.hidden !== hideNearby) nearby.hidden = hideNearby;
  if (motion || (!conversation && (pressed.size || fingers.size))) scheduleFrame();
  else lastFrame = undefined;
}

async function load() {
  if (!context) throw new Error('Canvas 2D indisponível');
  const response = await fetch('assets.json');
  if (!response.ok) throw new Error('Falha ao carregar a lista de assets');
  const catalog = await response.json();
  for (const entry of catalog) sprites.set(entry.id, entry);
  await Promise.all([...usedSprites].map(async id => {
    const entry = sprites.get(id);
    const image = new Image();
    image.src = entry.arquivo;
    await image.decode();
    sprites.set(id, { ...entry, image });
  }));
  resize();
  new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize', resize);
  ready = true;
  status.hidden = true;
  controls.hidden = false;
  scheduleFrame();
}

load().catch(error => {
  status.textContent = 'Não foi possível carregar a vila. Recarregue a página para tentar novamente.';
  console.error(error);
});
