import {
  width, height, spawn, residents, foreground, canStand,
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
const waterfalls = [[726, 64, 10], [700, 161, 9], [711, 310, 12], [778, 418, 10]];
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
const usedSprites = new Set(['cenario', 'jogador', 'jogador-costas', ...residents.map(resident => resident.id)]);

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
  let nearest = Infinity;
  target = undefined;
  for (const resident of residents) {
    const { x, y } = resident.approach ?? resident;
    const distance = Math.hypot(x - player.x, y - player.y);
    if (distance <= resident.reach && distance < nearest) {
      target = resident;
      nearest = distance;
    }
  }
  if (previous !== target) {
    if (target) {
      const name = target.name.split(' · ')[0];
      const action = target.approach ? 'Chamar ' + name : 'Conversar';
      nearby.textContent = touch.matches ? action : 'E · ' + action;
      nearby.setAttribute('aria-label', target.approach ? action : 'Conversar com ' + name);
    }
    talk.disabled = !target;
  }
}

function drawPlayer() {
  context.fillStyle = '#3b2e2170';
  context.strokeStyle = '#ffe9b5';
  context.lineWidth = 1.2;
  context.beginPath();
  context.ellipse(player.x, player.y + 1, 18, 6, 0, 0, Math.PI * 2);
  context.fill();
  context.stroke();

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

function drawForeground() {
  const { image } = sprites.get('cenario');
  for (const { depth, path, left, right, top } of occluders) {
    if (player.y >= depth || player.y + 7 < top || player.x + 32 < left || player.x - 32 > right) continue;
    context.save();
    context.clip(path);
    context.drawImage(image, 0, 0, width, height);
    context.restore();
  }
}

function drawWater(time) {
  if (reducedMotion.matches) return;
  context.save();
  context.globalCompositeOperation = 'screen';
  for (const [x, y, radius] of waterfalls) {
    const pulse = Math.sin(time * 3 + x) * 0.035 + 0.055;
    const light = context.createRadialGradient(x, y, 1, x, y, radius);
    light.addColorStop(0, `rgba(188, 224, 231, ${pulse})`);
    light.addColorStop(1, 'rgba(188, 224, 231, 0)');
    context.fillStyle = light;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  context.restore();
}

function render(timestamp) {
  const time = timestamp / 1000;
  const delta = Math.min(.035, time - (lastFrame ?? time));
  lastFrame = time;
  update(delta);
  camera.x = Math.max(0, Math.min(width - camera.width, player.x - camera.width / 2));
  camera.y = Math.max(0, Math.min(height - camera.height, player.y - camera.height / 2));
  context.setTransform(canvas.width / camera.width, 0, 0, canvas.height / camera.height, 0, 0);
  context.translate(-camera.x, -camera.y);
  context.drawImage(sprites.get('cenario').image, 0, 0, width, height);
  drawWater(time);
  drawPlayer();
  drawForeground();

  nearby.hidden = !target || Boolean(conversation);
  if (target && !conversation) {
    const { x, y } = target.approach ? player : target;
    nearby.style.left = 100 * (x - camera.x) / camera.width + '%';
    nearby.style.top = 100 * (y - camera.y - (target.approach ? 51 : 39)) / camera.height + '%';
  }
  requestAnimationFrame(render);
}

async function load() {
  if (!context) throw new Error('Canvas 2D indisponível');
  const response = await fetch('assets.json');
  if (!response.ok) throw new Error('Falha ao carregar a lista de assets');
  const catalog = await response.json();
  await Promise.all(catalog.filter(entry => usedSprites.has(entry.id)).map(async entry => {
    const image = new Image();
    image.src = entry.arquivo;
    await image.decode();
    sprites.set(entry.id, { ...entry, image });
  }));
  resize();
  new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize', resize);
  ready = true;
  status.hidden = true;
  controls.hidden = false;
  requestAnimationFrame(render);
}

load().catch(error => {
  status.textContent = 'Não foi possível carregar a vila. Recarregue a página para tentar novamente.';
  console.error(error);
});
