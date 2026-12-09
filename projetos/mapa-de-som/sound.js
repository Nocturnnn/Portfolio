export function connectSound(button, getDepth) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return () => {};

  let scene;
  let active = false;
  let busy = false;
  button.hidden = false;

  function mix(time, depth) {
    if (!scene) return;
    const { context, filter, surf, master } = scene;
    const now = context.currentTime;
    const swell = 0.7 + 0.2 * Math.sin(time * 1.1) + 0.1 * Math.sin(time * 0.53);
    filter.frequency.setTargetAtTime(2650 * Math.pow(0.09, depth), now, 0.18);
    surf.gain.setTargetAtTime((0.14 + swell * 0.34) * (1 - depth * 0.46), now, 0.18);
    master.gain.setTargetAtTime(active ? 0.68 : 0, now, 0.1);
  }

  button.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    try {
      scene ??= createSea(Audio);
      if (!active) await scene.context.resume();
      active = !active;
      button.setAttribute('aria-pressed', String(active));
      mix(performance.now() / 1000, getDepth());
    } catch {
      active = false;
      button.setAttribute('aria-pressed', 'false');
    } finally {
      busy = false;
    }
  });

  return (time, depth) => {
    if (active) mix(time, depth);
  };
}

function createSea(Audio) {
  const context = new Audio();
  const source = context.createBufferSource();
  const buffer = context.createBuffer(1, context.sampleRate * 5, context.sampleRate);
  const samples = buffer.getChannelData(0);
  let pink = 0;
  for (let i = 0; i < samples.length; i++) {
    const white = Math.random() * 2 - 1;
    pink = pink * 0.94 + white * 0.06;
    samples[i] = pink * 0.78 + white * 0.12;
  }
  source.buffer = buffer;
  source.loop = true;
  const filter = context.createBiquadFilter();
  const surf = context.createGain();
  const master = context.createGain();
  master.gain.value = 0;
  source.connect(filter).connect(surf).connect(master).connect(context.destination);
  source.start();
  return { context, filter, surf, master };
}
