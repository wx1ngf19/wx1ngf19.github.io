import { BANKS, LEVELS, mix } from '../world/basin.js?v=reverie-5';
import { smooth, sampleWind } from '../world/time.js?v=reverie-27';

// A high tide can deposit many seeds at the same elevation. Individual
// plants have fixed roots and different thresholds for flowering.
const clumps = [];
let seed = 935773;
const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
for (let i = 0; i < BANKS; i++) {
  for (let j = 0; j < LEVELS; j++) {
    for (let k = 0; k < 5; k++) {
      const x = 298 + (i + random()) * 13.9;
      const inset = 11 + j * 12 + random() * 10;
      const y = 1.3 * Math.sin(x * .231) + inset;
      // Leave the white flower that carries the island's seed its own space.
      if (Math.abs(x - 435) < 18) continue;
      clumps.push({ x, y, height: 5 + 10 * random(), phase: random() * 6.28,
        cell: i * LEVELS + j, threshold: .0013 + .114 * random() ** 2,
        lean: random() - .5, tone: Math.floor(4 * random()) });
    }
  }
}

export function drawStrand(ctx, terrain, world, motion) {
  if (!world.coast) return;
  const { a, b, t } = world.coast;
  const time = world.seconds;
  const glow = world.daylight + .35 * world.moonlight;
  const visible = ctx.globalAlpha * (.18 + .82 * glow) * (1 - .61 * world.fog);
  const flowers = ['#a6b6e2', '#e4ddae', '#fff5db', '#f3ae88'];
  ctx.save();
  ctx.lineCap = 'round';
  for (const { x, y, height, phase, cell, threshold, lean, tone } of clumps) {
    const mass = mix(a.flowers[cell], b.flowers[cell], t);
    if (mass < threshold) continue;
    const root = terrain.groundAt(x) + y;
    if (root > terrain.height - 2) continue;
    const age = smooth(threshold, threshold + .026, mass);
    const wind = sampleWind(world, x / terrain.width, .96) * motion;
    const h = Math.min(y - 3, height) * (.36 + .64 * age);
    const sway = Math.sin(1.22 * time - x * .056) + .33 * Math.sin(time * 3.07 + phase);
    const dx = h * (.51 * lean + wind * (.38 + .36 * sway));
    const px = x + dx, py = root - h;
    ctx.globalAlpha = visible * age * .56;
    ctx.strokeStyle = '#182a24';
    ctx.lineWidth = 1.24;
    ctx.beginPath();
    ctx.moveTo(x, root);
    ctx.lineTo(x + dx * .53 - world.solarView[0] * h * .46, root + 1.6);
    ctx.stroke();
    ctx.globalAlpha = visible * age * .89;
    ctx.strokeStyle = '#899851';
    ctx.lineWidth = .81;
    ctx.beginPath();
    ctx.moveTo(x, root);
    ctx.quadraticCurveTo(x + dx * .15, root - h * .68, px, py);
    ctx.stroke();
    ctx.fillStyle = '#8caa68';
    ctx.beginPath();
    ctx.ellipse(x + dx * .26 + lean * 2, root - .43 * h, h * .25, .71, -.68 - lean * 1.9, 0, 6.29);
    ctx.fill();
    const r = age * (.76 + height * .11) * (.65 + .35 * world.daylight);
    ctx.fillStyle = flowers[tone];
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const angle = phase + k * 1.257 + .18 * wind * sway;
      ctx.moveTo(px, py);
      ctx.ellipse(px + .5 * r * Math.cos(angle), py + .36 * r * Math.sin(angle),
        .58 * r, .36 * r, angle, 0, 6.29);
    }
    ctx.fill();
    ctx.fillStyle = '#dc933e';
    ctx.fillRect(px - .52, py - .58, 1.04, .95);
  }
  ctx.restore();
}
