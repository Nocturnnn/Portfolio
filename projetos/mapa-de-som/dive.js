import { createOcean } from './ocean.js';
import { connectSound } from './sound.js';

const ocean = document.querySelector('#ocean');
const wildlife = document.querySelector('#wildlife');
const hint = document.querySelector('#hint');
const still = document.querySelector('.still');
const context = wildlife.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.min(1, Math.max(0, value));
const ease = value => value * value * (3 - 2 * value);

let depth = 0;
let drawOcean;
let lastFrame = 0;
let previousDepth = -1;
let needsResize = true;
const mixSound = connectSound(document.querySelector('#sound'), () => depth);

const fish = Array.from({ length: 10 }, (_, index) => ({
  offset: (index * 0.618) % 1,
  level: 0.2 + (index * 0.247) % 0.49,
  scale: 0.53 + (index * 0.147) % 0.72,
  direction: index % 4 === 0 ? -1 : 1,
  speed: 0.024 + (index * 0.013) % 0.026,
}));

function drawWildlife(time) {
  if (!context) return;
  const { width, height } = wildlife;
  context.clearRect(0, 0, width, height);
  const visibility = ease(clamp((depth - 0.25) / 0.49));
  if (!visibility) return;

  for (const item of fish) {
    const travel = ((time * item.speed + item.offset) % 1) * 1.18 - 0.09;
    const x = (item.direction > 0 ? travel : 1 - travel) * width;
    const y = (item.level + 0.04 * Math.sin(time * 0.85 + item.offset * 15)
      + (1 - visibility) * 0.29) * height;
    const size = Math.min(width, height) * 0.025 * item.scale;
    context.save();
    context.translate(x, y);
    context.rotate(Math.sin(time + item.offset * 9) * 0.08);
    context.scale(size * item.direction, size);
    context.globalAlpha = visibility * 0.78;
    context.fillStyle = '#6e9c79';
    context.beginPath();
    const tail = 0.86 + 0.18 * Math.sin(time * 7 + item.offset * 9);
    context.moveTo(-0.65, 0);
    context.lineTo(-tail - 0.3, -0.35);
    context.quadraticCurveTo(-tail + 0.01, 0, -tail - 0.27, 0.29);
    context.closePath();
    context.fill();

    context.fillStyle = '#b6bc76';
    context.beginPath();
    context.moveTo(-0.72, 0);
    context.bezierCurveTo(-0.32, -0.45, 0.35, -0.54, 0.66, -0.08);
    context.bezierCurveTo(0.93, 0.13, 0.08, 0.55, -0.72, 0);
    context.fill();
    context.clip();
    context.strokeStyle = '#285955';
    context.lineWidth = 0.13;
    for (const stripe of [-0.41, -0.12, 0.19, 0.48]) {
      context.beginPath();
      context.moveTo(stripe, -0.48);
      context.quadraticCurveTo(stripe + 0.18, 0, stripe - 0.1, 0.45);
      context.stroke();
    }
    context.restore();
  }
}

function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 1.5, 1920 / ocean.clientWidth);
  for (const canvas of [ocean, wildlife]) {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
  }
  needsResize = false;
}

function render(timestamp) {
  const seconds = timestamp / 1000;
  const delta = Math.min(0.05, seconds - lastFrame);
  lastFrame = seconds;
  const range = document.documentElement.scrollHeight - window.innerHeight;
  const target = clamp(window.scrollY / Math.max(1, range));
  const motion = !reducedMotion.matches;
  depth = motion ? depth + (target - depth) * (1 - Math.exp(-delta * 10)) : target;
  const resized = needsResize;
  if (resized) resize();
  if (motion || previousDepth !== depth || resized) {
    if (drawOcean) {
      drawOcean(motion ? seconds % 1000 : 0, depth, Number(motion));
    } else {
      still.style.backgroundPositionY = `${32 + 64 * ease(depth)}%`;
      still.style.backgroundSize = `auto ${200 - 18 * ease(depth)}%`;
    }
    drawWildlife(motion ? seconds : 0);
    hint.style.opacity = 1 - clamp(target * 13);
    previousDepth = depth;
  }
  mixSound(seconds, depth);
  requestAnimationFrame(render);
}

window.addEventListener('resize', () => { needsResize = true; });
reducedMotion.addEventListener('change', () => { previousDepth = -1; });

const image = new Image();
function initializeOcean() {
  try {
    drawOcean = createOcean(ocean, image);
  } catch (error) {
    console.warn('Renderização WebGL indisponível.', error);
  }
  ocean.classList.toggle('ready', Boolean(drawOcean));
  previousDepth = -1;
}
image.addEventListener('load', initializeOcean);
ocean.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  drawOcean = null;
  ocean.classList.remove('ready');
  previousDepth = -1;
});
ocean.addEventListener('webglcontextrestored', initializeOcean);
image.src = new URL('cove.webp', import.meta.url).href;
wildlife.classList.add('ready');
requestAnimationFrame(render);
