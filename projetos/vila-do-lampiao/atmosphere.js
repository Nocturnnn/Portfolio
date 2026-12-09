const pools = [
  [206, 76, 26], [193, 213, 35], [242, 314, 31], [412, 227, 40], [467, 227, 40],
  [358, 137, 32], [398, 141, 29], [660, 201, 30], [660, 238, 32],
  [782, 201, 32], [782, 240, 32], [811, 92, 41], [371, 414, 37],
  [512, 417, 36], [670, 413, 35],
];

const flows = [
  [[731, 62], [743, 90], 6], [[705, 129], [681, 159], 5],
  [[709, 161], [700, 196], 6], [[739, 256], [728, 305], 5],
  [[729, 287], [701, 314], 9], [[691, 329], [734, 356], 7],
  [[731, 376], [767, 411], 6], [[769, 407], [785, 432], 7],
];

const insects = [
  [73, 312], [122, 411], [202, 62], [261, 262], [296, 390], [332, 196],
  [376, 342], [570, 302], [592, 63], [625, 106], [643, 275], [679, 358],
  [715, 97], [773, 160], [828, 250], [850, 380], [804, 442], [548, 449],
];

function glow(r, rgb, power) {
  const size = Math.ceil(r * 2);
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = size;
  const ctx = stamp.getContext('2d');
  const fill = ctx.createRadialGradient(r, r, 0, r, r, r);
  fill.addColorStop(0, `rgba(${rgb}, ${power})`);
  fill.addColorStop(.35, `rgba(${rgb}, ${power * .55})`);
  fill.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, size, size);
  return stamp;
}

export function createAtmosphere(context) {
  const lamp = glow(40, '243, 159, 66', .32);
  const insect = glow(5, '247, 223, 128', .68);

  function water(time, motion) {
    if (!motion) return;
    context.save();
    context.globalCompositeOperation = 'screen';
    for (const [[x, y], [endX, endY], spread] of flows) {
      const dx = endX - x;
      const dy = endY - y;
      const length = Math.hypot(dx, dy);
      for (let index = 0; index < 7; index++) {
        const travel = (time * (.37 + spread * .014) + index * .381 + x * .001) % 1;
        const side = Math.sin(index * 4.1 + time * .8) * spread;
        const x0 = x + dx * travel + dy / length * side;
        const y0 = y + dy * travel - dx / length * side;
        const tail = 1.5 + index % 4;
        context.strokeStyle = index % 2 ? '#8dcce8' : '#e4fffa';
        context.globalAlpha = Math.sin(travel * Math.PI) * (.17 + (index % 3) * .08);
        context.lineWidth = index % 3 === 1 ? .8 : 1.35;
        context.beginPath();
        context.moveTo(x0, y0);
        context.quadraticCurveTo(x0 + dx / length * tail, y0 + dy / length * tail,
          x0 + dx / length * tail * 1.5, y0 + dy / length * tail * 1.3);
        context.stroke();
      }
    }
    context.restore();
  }

  function lights(time, motion) {
    context.save();
    context.globalCompositeOperation = 'screen';
    for (const [x, y, radius] of pools) {
      context.globalAlpha = motion ? .7 + .14 * Math.sin(time * 2.6 + x) + .09 * Math.sin(time * 4.9 + y) : .76;
      context.drawImage(lamp, x - radius, y - radius, radius * 2, radius * 2);
    }
    context.restore();
  }

  function fireflies(time, motion) {
    if (!motion) return;
    context.save();
    context.globalCompositeOperation = 'screen';
    context.fillStyle = '#fff1ab';
    for (const [index, [x, y]] of insects.entries()) {
      const phase = index * 1.8;
      const px = x + Math.sin(time * .78 + phase) * (6 + index % 10);
      const py = y + Math.cos(time * 1.11 + phase) * (4 + index % 7);
      const pulse = Math.pow(.5 + .5 * Math.sin(time * (1.9 + index % 3 * .22) + phase), 4);
      context.globalAlpha = .15 + pulse * .85;
      context.drawImage(insect, px - 5, py - 5, 10, 10);
      context.fillRect(px - .6, py - .6, 1.2, 1.2);
    }
    context.restore();
  }

  return { water, lights, fireflies };
}
