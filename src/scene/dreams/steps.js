import { SEA_LEVEL, smooth } from '../../world/time.js?v=reverie-23';
import { shoreGeometry } from '../geometry/shore.js?v=reverie-8';

const TAU = Math.PI * 2;
const pools = [
  ['#ffcc79', '#d77061', '#543f66', '#fcad70'],
  ['#99d6e8', '#495c94', '#131637', '#92c3ff'],
  ['#b8c5d7', '#5a6391', '#282a44', '#bad9fd'],
  ['#ffedc6', '#cd8ba7', '#4a456d', '#ffadb0'],
  ['#79c2ab', '#1e5767', '#162639', '#7debc5'],
];

function polygon(ctx, points, color) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

// Each hollow holds a sliver of a different, inverted sky. The reflected
// treetops start at the far lip and point towards the viewer.
function reflection(ctx, index, palette, time, w, h, scale) {
  const sky = ctx.createLinearGradient(0, -h, 0, 0);
  sky.addColorStop(0, palette[0]);
  sky.addColorStop(.31, palette[1]);
  sky.addColorStop(1, palette[2]);
  const shimmer = Math.sin(time * .56 + index);
  ctx.save();
  ctx.translate(0, .045 * h);
  ctx.beginPath();
  ctx.moveTo(-.47 * w, -.48 * h);
  ctx.bezierCurveTo(-.38 * w, -.95 * h, -.11 * w, -.86 * h, .06 * w, -.88 * h);
  ctx.bezierCurveTo(.31 * w, -.88 * h, .39 * w, -.74 * h, .36 * w, -.41 * h);
  ctx.bezierCurveTo(.26 * w, -.17 * h, .14 * w, -.24 * h, -.15 * w, -.22 * h);
  ctx.bezierCurveTo(-.31 * w, -.24 * h, -.47 * w, -.21 * h, -.47 * w, -.48 * h);
  ctx.closePath();
  ctx.strokeStyle = '#ccdecc';
  ctx.lineWidth = .65 * scale;
  ctx.stroke();
  ctx.clip();
  ctx.translate(w * .052, 0);
  ctx.fillStyle = sky;
  ctx.fillRect(-w, -h, 2 * w, h);
  if (h > 4) {
    if (index === 0 || index === 3) {
      const x = (.04 + .024 * shimmer - index * .06) * w;
      const y = h * (-.76 + .066 * shimmer);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, w * .26);
      glow.addColorStop(0, '#fffbd7');
      glow.addColorStop(.22, '#ffdf8099');
      glow.addColorStop(1, '#ffbc7500');
      ctx.fillStyle = glow;
      ctx.fillRect(-w, -h, 2 * w, h);
      ctx.beginPath();
      ctx.arc(x, y, h * .275, 0, TAU);
      ctx.fillStyle = '#fffbd3';
      ctx.fill();
    } else if (index === 1 || index === 4) {
      ctx.fillStyle = '#dffaff';
      for (let i = 1; i <= 22; i++) {
        const r = (.42 + .39 * Math.sin(i * 1.91 + time)) * scale;
        ctx.fillRect((i * .618034 % 1 - .6) * w, -(i * .414214 % 1) * h, r, r);
      }
      const x = (.045 + .013 * shimmer) * w, y = -.54 * h, radius = h * .24;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.clip();
      ctx.beginPath();
      ctx.rect(x - radius, y - radius, radius * 2, radius * 2);
      ctx.moveTo(x + radius * 1.42, y - radius * .16);
      ctx.arc(x + radius * .42, y - radius * .16, radius, 0, TAU);
      ctx.fill('evenodd');
      ctx.restore();
    } else {
      // A passing squall.
      ctx.strokeStyle = '#d6edff77';
      ctx.lineWidth = scale * .67;
      ctx.beginPath();
      for (let i = 0; i < 26; i++) {
        const x = (i * .618034 % 1 - .5) * w;
        const y = -((i * .36 + time * .34) % 1) * h;
        ctx.moveTo(x, y);
        ctx.lineTo(x + h * .12, y - h * .25);
      }
      ctx.stroke();
    }
    for (const side of [-1, 1]) for (let i = 0; i < 15; i++) {
      const x = (i * .021 + .093) * w * side;
      const y = -.91 * h;
      const tip = y + (.18 + i * .011 + .145 * Math.cos(i * 2.41)) * h;
      polygon(ctx, [[x - .023 * w, y], [x, tip], [x + .024 * w, y]], '#1b273f9f');
    }
    ctx.fillStyle = '#fffddd66';
    for (let i = 1; i < 12; i++) {
      const x = ((i * .61803 % 1) - .6 + Math.cos(time + i) * .053) * w;
      const y = (.32 + i * .04) * h;
      ctx.fillRect(x, -y, w * (.05 + .032 * Math.sin(i)), .5 * scale);
    }
  }
  ctx.restore();
}

function tread(ctx, world, motion, index, x, y, w, h, shift, depth, scale) {
  const { progress, age, seed } = world.dream;
  const time = age * motion;
  const lag = (1 - depth) * .28;
  const open = smooth(.012 + lag, .154 + lag, progress) * (1 - smooth(.846 - lag, .988 - lag, progress));
  if (open < .001) return;
  const sky = (index + Math.floor(seed * 5)) % pools.length;
  const palette = pools[sky];
  const half = w * .5;
  const thickness = .28 * h;
  const water = -h + (h + thickness) * open + Math.sin(time * .92 + index) * .05 * h;
  const side = `rgb(${19 + world.daylight * 34}, ${36 + world.daylight * 36}, ${51 + world.daylight * 23})`;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= (.34 + .66 * smooth(.01, .26, depth)) * (1 - world.fog * .48) * smooth(0, .17, open);

  // Wet stone, an irregular bevel and a wedge of shadow just under its lip.
  const contact = ctx.createLinearGradient(-half, 0, half, 0);
  contact.addColorStop(0, '#05101100');
  contact.addColorStop(.45, '#030e13bf');
  contact.addColorStop(1, '#03121900');
  ctx.fillStyle = contact;
  ctx.beginPath();
  ctx.ellipse(0, water, w * .57, h * .32, 0, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.rect(-w, -h * 1.17, w * 2, Math.max(0, water + h * 1.17));
  ctx.clip();
  const slab = [[-.48 * w, -.21 * h], [-.5 * w + shift * .38, -.48 * h],
    [-.4 * w + shift, -.97 * h], [.19 * w + shift, -h], [.38 * w + shift, -.88 * h],
    [.47 * w + shift * .5, -.45 * h], [.46 * w, -.14 * h], [.38 * w, 0],
    [-.02 * w, -.05 * h], [-.19 * w, -.02 * h], [-.38 * w, -.069 * h]];
  const face = ctx.createLinearGradient(0, -h, 0, .04 * h);
  face.addColorStop(0, '#526668');
  face.addColorStop(.7, '#394b52');
  face.addColorStop(1, '#6e776e');
  polygon(ctx, [...slab.slice(0, 7), [.45 * w, thickness * .54], [.38 * w, thickness],
    [-.28 * w, thickness], [-.46 * w, .16 * h]], side);
  polygon(ctx, [slab[6], slab[7], [.36 * w, thickness], [.45 * w, thickness * .54]], '#233544');
  polygon(ctx, [[-.38 * w, 0], [-.33 * w, thickness], [-.24 * w, thickness]], '#283b42');
  polygon(ctx, slab, face);
  ctx.strokeStyle = '#a0b6b67e';
  ctx.lineWidth = .76 * scale;
  ctx.stroke();
  ctx.clip();
  if (h > 3) {
    ctx.fillStyle = '#10161655';
    for (let i = 1; i <= 28; i++) {
      const fx = ((i * .618034 + index * .17) % 1) - .5;
      ctx.fillRect(fx * w, -(i * .318914 % 1) * h, scale * (1 + (i % 4) * .57), scale * .57);
    }
    polygon(ctx, [[-.27 * w, 0], [-.24 * w, -.26 * h], [-.16 * w, -.47 * h],
      [-.229 * w, -.23 * h], [-.249 * w, 0]], '#1c303b');
  }
  reflection(ctx, sky, palette, time + index, w, h, scale);
  ctx.restore();

  // The bright moving line belongs to the water plane, not the tread.
  const ripple = Math.sin(time * 1.22 + index);
  const light = ctx.createLinearGradient(-half, 0, half, 0);
  light.addColorStop(0, palette[3] + '00');
  light.addColorStop(.5 + ripple * .19, palette[3]);
  light.addColorStop(1, palette[3] + '00');
  ctx.fillStyle = light;
  ctx.globalAlpha *= .46 + .33 * (1 - open);
  ctx.fillRect(-half + shift * (1 - open), water, w, .55 + scale * depth);
  for (let i = 0; i < 3; i++) {
    const dx = w * (.16 * Math.cos(i * 7 + time * .43 + index));
    ctx.fillRect(dx - half, water + h * (.13 + .139 * i), w, .46 * scale);
  }
  ctx.restore();
}

export function drawTimeSteps(ctx, width, height, world, motion) {
  const { strength, seed } = world.dream;
  if (strength < .001) return;
  const shore = shoreGeometry(width, height);
  const start = shore.fire.x * 1.82;
  // Keep the vanishing point in the open channel left of the island.
  const end = width * (.539 + seed * .048);
  const horizon = height * (1 - SEA_LEVEL);
  const near = shore.groundAt(start);
  const scale = Math.max(.62, Math.min(1.45, Math.sqrt(width * height) / 960));
  const size = Math.min(width * .285, height * .212);
  const ratio = .795;
  const span = near - horizon;
  const bend = depth => (end - start) * (1 - depth)
    + Math.sin((1 - depth) * TAU) * size * (.15 + .08 * seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizon + .5, width, height - horizon);
  ctx.clip();
  ctx.globalAlpha *= strength;
  // A geometric depth series shortens each successive run toward the horizon.
  // The first stone tucks under the fitted shoreline, painted in the next pass.
  for (let i = 18; i >= 0; i--) {
    const depth = ratio ** i;
    const x = start + bend(depth);
    const y = horizon + span * depth;
    const shift = (bend(depth * ratio) - bend(depth)) * .54;
    const w = size * (.96 + .048 * Math.sin(i * 13.86)) * depth;
    const h = span * depth * (1 - ratio) * .744;
    if (h < .45 || w < 1) continue;
    tread(ctx, world, motion, i, x, y, w, h, shift, depth, scale);
  }
  ctx.restore();
}
