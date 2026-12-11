import { sampleWind, smooth } from '../../world/time.js?v=reverie-23';
import { shoreGeometry, shoreComposition } from '../geometry/shore.js?v=reverie-8';
import { cabinGeometry } from '../geometry/cabin.js?v=reverie-8';
import { cabinLayout } from '../camp.js?v=reverie-23';
import { seedOrigin } from './ridge.js?v=reverie-1';
export { drawRidge } from './ridge.js?v=reverie-1';

const TAU = Math.PI * 2;
const root = [435, 937];
const mix = (a, b, t) => a + (b - a) * t;
const random = n => (Math.sin(n * 24.5454) * 9462.189 % 1 + 1) % 1;

const softBrushes = new Map();
function glow(ctx, x, y, radius, color, alpha) {
  if (!softBrushes.has(color)) {
    const brush = document.createElement('canvas');
    brush.width = brush.height = 64;
    const paint = brush.getContext('2d');
    const halo = paint.createRadialGradient(32, 32, 0, 32, 32, 32);
    halo.addColorStop(0, color);
    halo.addColorStop(1, 'transparent');
    paint.fillStyle = halo;
    paint.fillRect(0, 0, 64, 64);
    softBrushes.set(color, brush);
  }
  const opacity = ctx.globalAlpha;
  ctx.globalAlpha *= alpha;
  ctx.drawImage(softBrushes.get(color), x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = opacity;
}

// Sun flecks can move across the pitched roof but never spill onto the water.
// Use the same fitted terrain and roof silhouette as the house.
function surface(ctx, layout, frame) {
  const { x, y, scale } = layout;
  const roof = cabinGeometry.roofSilhouette.map(([px, py]) =>
    [(x + px * scale - frame.x) / frame.scale, (y + py * scale - frame.y) / frame.scale]);
  ctx.beginPath();
  ctx.moveTo(0, 1000);
  for (const [px, py] of shoreComposition.points) ctx.lineTo(px, py);
  ctx.closePath();
  ctx.moveTo(...roof[0]);
  for (const point of roof) ctx.lineTo(...point);
  ctx.lineTo(roof.at(-1)[0], 900);
  ctx.lineTo(roof[0][0], 900);
  ctx.closePath();
  ctx.clip();
}

function canopy(ctx, world, motion) {
  const { seconds, solarView } = world;
  const wind = sampleWind(world, .25) * motion;
  const swing = seconds * .55;
  const shift = -solarView[0] * 160 + wind * Math.sin(swing) * 9;
  ctx.save();
  ctx.translate(root[0], root[1]);
  ctx.transform(1, -.11, .06, .54, 0, 0);
  // The fork of the old tree converges on the exact landing spot of its seed.
  ctx.fillStyle = 'rgba(8,32,40,.34)';
  ctx.beginPath();
  ctx.moveTo(5, -3);
  ctx.bezierCurveTo(-68, 21, -164 + shift * .5, -85, -235 + shift, -204);
  ctx.quadraticCurveTo(-211 + shift, -118, -175 + shift, -92);
  ctx.quadraticCurveTo(-267 + shift, -113, -396 + shift, -88);
  ctx.quadraticCurveTo(-191 + shift, -101, -149 + shift, -55);
  ctx.quadraticCurveTo(-273 + shift, -39, -326 + shift, 56);
  ctx.quadraticCurveTo(-183 + shift, -57, -128 + shift, -32);
  ctx.quadraticCurveTo(-61, 24, -3, 8);
  ctx.fill();
  ctx.translate(shift - 162, -109);
  const strength = ctx.globalAlpha;
  for (let i = 0; i < 72; i++) {
    const a = i * 2.4;
    const q = Math.sqrt(i / 72);
    const dx = Math.cos(a) * 308 * q;
    const dy = Math.sin(a) * 250 * q;
    const sway = Math.sin(swing - dx * .021 + dy * .016) * wind;
    const x = dx + sway * 12;
    const y = dy + Math.cos(a + swing) * wind * 8;
    const size = 48 + random(i) * 80;
    glow(ctx, x, y, size, '#021d26', .14);
    ctx.fillStyle = '#071e27';
    ctx.globalAlpha = strength * (.08 + random(i + 821) * .12);
    ctx.beginPath();
    for (let j = 0; j < 7; j++) {
      const angle = j + a + sway * .56;
      const r = 13 + random(j * 19 + i) * 17;
      const px = x + size * .4 * Math.cos(angle);
      const py = y + size * .36 * Math.sin(angle);
      ctx.moveTo(px + Math.cos(angle) * r, py + Math.sin(angle) * r);
      ctx.ellipse(px, py, r, .51 * r, angle, 0, TAU);
    }
    ctx.fill();
    ctx.globalAlpha = strength;
  }
  // A second, slower wave opens and closes pinholes between the branches.
  for (let i = 0; i < 96; i++) {
    const phase = random(i + 731) * TAU;
    const radius = Math.sqrt(random(i + 45));
    const dx = Math.cos(phase) * 337 * radius;
    const dy = Math.sin(phase) * 242 * radius;
    const wave = Math.sin(swing - dx * .021 + dy * .016);
    const pulse = .5 + .5 * Math.cos(i + 2.5 * wave);
    const x = dx + wind * (wave * 12 + Math.sin(swing * 3.1 + phase) * 3);
    const y = dy + wind * Math.cos(swing + i * .5) * 5;
    const size = 3 + random(i * 331) ** 2 * 15;
    ctx.globalAlpha = strength;
    glow(ctx, x, y, size * 2.3, '#ffe9a6', .11 + .23 * pulse);
    ctx.globalAlpha = strength * (.04 + .11 * pulse);
    ctx.fillStyle = i % 5 === 0 ? '#f8fbd7' : '#fce695';
    ctx.beginPath();
    ctx.ellipse(x, y, size * .67, size * (.25 + pulse * .24), wave + phase, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// The broad, slow penumbra moves less than one design pixel in a twelfth
// of a second. Clip it to the current frame only at the final composite.
let shadow;
function shade(ctx, world, motion) {
  if (!shadow) {
    const canvas = document.createElement('canvas');
    canvas.width = 780;
    canvas.height = 280;
    const paint = canvas.getContext('2d');
    paint.translate(0, -720);
    shadow = { canvas, paint };
  }
  const stamp = Math.floor(world.seconds * 12);
  if (shadow.stamp !== stamp || shadow.motion !== motion) {
    shadow.paint.clearRect(0, 720, 780, 280);
    canopy(shadow.paint, world, motion);
    shadow.stamp = stamp;
    shadow.motion = motion;
  }
  ctx.globalAlpha *= world.dream.strength * world.daylight;
  ctx.drawImage(shadow.canvas, 0, 720);
}

function sprout(ctx, world, motion) {
  const growth = world.memory.sprout;
  if (!growth) return;
  const { daylight, seconds, moonlight } = world;
  const height = 42 * growth;
  const wind = sampleWind(world, .31) * motion;
  const sway = (Math.sin(seconds * 1.35) + .5 * Math.sin(seconds * .64)) * wind * 3;
  ctx.save();
  ctx.translate(...root);
  ctx.globalAlpha *= smooth(0, .14, growth);
  ctx.fillStyle = 'rgba(3,10,17,.48)';
  ctx.beginPath(); ctx.ellipse(1, 0, 12 * growth, 2.5 * growth, 0, 0, TAU); ctx.fill();
  ctx.globalAlpha *= .29 + daylight * .69 + moonlight * .13;
  ctx.strokeStyle = '#afbe7b';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.quadraticCurveTo(-4, -height * .42, sway, -height);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const v = .29 + .149 * i;
    const direction = i % 2 ? 1 : -1;
    const size = smooth(.06 + i * .14, .36 + i * .14, growth) * (1.25 - v * .47);
    if (size < .001) continue;
    ctx.save();
    ctx.translate(-8 * v * (1 - v) + sway * v * v, -height * (v * .84 + v * v * .16));
    ctx.scale(size * direction, size);
    ctx.rotate(.13 * Math.sin(seconds * 1.27 + i) * wind);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3, -11, 15, -10.5);
    ctx.quadraticCurveTo(13, 0, 0, 0);
    ctx.fillStyle = i % 2 ? '#97b06b' : '#7d9853';
    ctx.fill();
    ctx.lineWidth = .85;
    ctx.strokeStyle = '#c4cb81';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -6, 14, -10); ctx.stroke();
    ctx.restore();
  }
  const flower = smooth(.83, 1, growth);
  if (flower > .001) {
    ctx.translate(sway, -height);
    ctx.rotate(sway * .15);
    ctx.scale(flower, flower);
    glow(ctx, 0, 0, 16, '#fff0c5', .31);
    ctx.fillStyle = '#fff9dc';
    for (let i = 0; i < 5; i++) {
      ctx.rotate(TAU / 5);
      ctx.beginPath(); ctx.ellipse(0, -3.7, 2.5, 4.2, 0, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#f2b855';
    ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function seed(ctx, width, height, frame, world, motion) {
  const travel = world.memory.seed;
  if (!travel || world.memory.sprout >= .2) return;
  const flying = world.dream?.kind === 'return' && travel < 1;
  const endX = frame.x + root[0] * frame.scale;
  const endY = frame.y + root[1] * frame.scale;
  const progress = flying ? travel : 1;
  const [x, y] = flying ? seedOrigin(width, height, world, motion) : [endX, endY];
  const size = Math.min(width, height);
  const lift = Math.sin(progress * Math.PI);
  const drift = Math.sin(progress * TAU * 3) * lift * motion;
  const px = mix(x, endX, progress) + drift * size * .047;
  const py = mix(y, endY, progress) - lift * size * .27 + drift * size * .039;
  ctx.save();
  ctx.globalAlpha *= smooth(0, .07, travel) * (1 - smooth(0, .2, world.memory.sprout));
  ctx.translate(px, py);
  const scale = frame.scale + lift * .009 * Math.sqrt(size);
  ctx.scale(scale, scale);
  ctx.rotate(-.6 + drift + lift * 3);
  glow(ctx, 0, -3, 17, '#ffeba5', .23 + lift * .4);
  ctx.fillStyle = '#f6df8a';
  ctx.beginPath(); ctx.ellipse(0, -1.5, 3.5, 1.9, 0, 0, TAU); ctx.fill();
  ctx.globalAlpha *= lift;
  ctx.strokeStyle = '#fff8ce';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.quadraticCurveTo(-4, -10, 3, -16);
  for (let i = -4; i <= 4; i++) {
    ctx.moveTo(3, -16);
    ctx.quadraticCurveTo(3 + i, -19, 3 + i * 2.25, -23 + Math.abs(i));
  }
  ctx.stroke();
  ctx.restore();
}

export function drawGrove(ctx, width, height, world, motion = 1) {
  const memory = world.memory;
  if (!memory || (!memory.seed && !memory.sprout && world.dream?.kind !== 'shade')) return;
  const { frame } = shoreGeometry(width, height);
  if (frame.scale <= 0) return;
  ctx.save();
  ctx.translate(frame.x, frame.y);
  ctx.scale(frame.scale, frame.scale);
  if (world.dream?.kind === 'shade') {
    ctx.save();
    surface(ctx, cabinLayout(width, height), frame);
    shade(ctx, world, motion);
    ctx.restore();
  }
  sprout(ctx, world, motion);
  ctx.restore();
  seed(ctx, width, height, frame, world, motion);
}
