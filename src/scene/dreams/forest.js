import { makeCanvas } from '../canvas.js';
import { sampleWind, smooth } from '../../world/time.js?v=reverie-27';
import { shoreGeometry, shoreComposition } from '../geometry/shore.js?v=reverie-8';
import { cabinGeometry } from '../geometry/cabin.js?v=reverie-8';
import { groundLights, lightAt, projectShadow } from '../lighting.js?v=reverie-26';
import { cabinLayout } from '../camp.js?v=reverie-31';
import { seedOrigin } from './ridge.js?v=reverie-9';
export { drawRidge } from './ridge.js?v=reverie-9';

const TAU = Math.PI * 2;
const root = [435, 937];
const mix = (a, b, t) => a + (b - a) * t;
const random = n => (Math.sin(n * 24.5454) * 9462.189 % 1 + 1) % 1;

const softBrushes = new Map();
function glow(ctx, x, y, radius, color, alpha) {
  if (!softBrushes.has(color)) {
    const brush = makeCanvas();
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
    const canvas = makeCanvas();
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

// Height on the stem, reach, rise, width and the start of unfurling.
const leaves = [
  [.12, -10, 4, 2.4, .05], [.20, 12, 7, 2.8, .12],
  [.38, -9, 8, 2.2, .24], [.53, 7, 5, 1.8, .39], [.68, -4, 6, 1.3, .55],
];

function blossom(ctx, open, tint) {
  const shade = tint([75, 85, 93], [201, 206, 189]);
  const silk = tint([94, 107, 122], [237, 235, 215]);
  const ivory = tint([121, 136, 148], [255, 252, 233]);
  // The petals on the far side catch light above the foreshortened disc.
  ctx.scale(.22 + open * .78, .41 + open * .31);
  for (let i = 0; i < 11; i++) {
    const angle = Math.PI + (i + .23 + .18 * random(i)) * TAU / 11;
    const length = 4.7 + random(i + 15) * 1.3;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = i < 6 ? (i % 2 ? ivory : silk) : (i % 2 ? shade : silk);
    ctx.beginPath();
    ctx.moveTo(.6, 0);
    ctx.bezierCurveTo(2, -.4, length - .9, -2.1, length, -.4);
    ctx.bezierCurveTo(length + .5, .9, length - 1.3, 1.9, .6, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = tint([94, 77, 51], [191, 132, 45]);
  ctx.beginPath(); ctx.arc(0, 0, 1.85, 0, TAU); ctx.fill();
  ctx.fillStyle = tint([141, 125, 88], [255, 216, 119]);
  ctx.beginPath(); ctx.arc(-.16, -.45, 1.45, 0, TAU); ctx.fill();
}

function flowerShadow(ctx, world, span, elbow, tip, height, growth) {
  const fire = shoreComposition.fire;
  const alpha = ctx.globalAlpha;
  ctx.save();
  ctx.beginPath();
  for (const [x, y] of shoreComposition.points) ctx.lineTo(x, y);
  ctx.lineTo(0, shoreComposition.height);
  ctx.clip();
  ctx.lineCap = 'round';
  for (const source of groundLights(world, fire)) {
    const light = lightAt(source, root[0], span);
    const local = light.kind === 'fire';
    const distance = Math.hypot(root[0] - fire.x, root[1] - fire.y);
    const strength = local ? Math.max(0, 1 - distance / light.radius) ** 2 : 1;
    ctx.globalAlpha = alpha * light.alpha * strength;
    // Only the stem below the height of the flame can cast a fire shadow.
    const cap = local ? Math.min(height, light.height * .43) : height;
    const q = cap / height;
    const end = projectShadow([root[0] + 2 * elbow * q * (1 - q) + tip * q * q, root[1], cap], light);
    const mid = projectShadow([root[0] + elbow * q, root[1], cap * .5], light);
    const ink = ctx.createLinearGradient(...root, ...end);
    ink.addColorStop(0, '#041419e0');
    ink.addColorStop(1, local ? '#04141900' : '#04141964');
    ctx.strokeStyle = ctx.fillStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(...root);
    ctx.quadraticCurveTo(...mid, ...end);
    ctx.stroke();
    if (growth < .78 || cap < height) continue;
    ctx.beginPath();
    ctx.ellipse(...end, 5 * smooth(.78, .92, growth), 1.65, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function sprout(ctx, world, motion, span) {
  const growth = world.memory.sprout * (1 - .34 * world.cold - .58 * world.snowpack);
  if (!growth) return;
  const { daylight, seconds, moonlight = 0, coverage = 0 } = world;
  const light = daylight * (1 - .16 * coverage) + moonlight * .26;
  const tint = (night, day) => `rgb(${night.map((n, i) => Math.round(mix(n, day[i], light))).join(',')})`;
  const moss = tint([22, 36, 34], [79, 106, 58]);
  const green = tint([38, 52, 42], [122, 147, 74]);
  const edge = tint([68, 72, 53], [180, 186, 106]);
  const wind = sampleWind(world, root[0] / span) * motion;
  const phase = seconds * 1.62 - root[0] * .018;
  const bend = wind * (1.1 + Math.sin(phase) * 2.8 + Math.sin(seconds * .77) * 1.4);
  const lag = wind * Math.sin(phase - .56);
  const tip = (3.3 + bend) * growth;
  const height = (32 - .015 * tip * tip) * growth;
  const elbow = (-4.3 + .13 * bend) * growth;
  ctx.save();
  ctx.globalAlpha *= smooth(0, .14, growth);
  flowerShadow(ctx, world, span, elbow, tip, height, growth);
  ctx.translate(...root);
  ctx.save();
  ctx.scale(1, .28);
  glow(ctx, -1, 1, 15 * growth, '#0c201c', .34);
  ctx.restore();
  const stem = ctx.createLinearGradient(0, 0, tip, -height);
  stem.addColorStop(0, moss);
  stem.addColorStop(.46, green);
  stem.addColorStop(1, edge);
  ctx.fillStyle = stem;
  ctx.beginPath();
  ctx.moveTo(-.8, 0);
  ctx.quadraticCurveTo(elbow - .6, -height * .5, tip - .44, -height);
  ctx.lineTo(tip + .44, -height);
  ctx.quadraticCurveTo(elbow + .6, -height * .5, .8, 0);
  ctx.fill();
  for (const [v, reach, rise, width, start] of leaves) {
    const size = smooth(start, start + .31, growth);
    if (size < .001) continue;
    ctx.save();
    // Attach each leaf to the same quadratic even when a gust bends the stem.
    ctx.translate(2 * elbow * v * (1 - v) + tip * v * v, -height * v);
    ctx.rotate(.12 * wind * Math.sin(phase - v + reach * .2));
    ctx.scale(size, size);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(.25 * reach, -rise, .62 * reach, -rise - width, reach, -rise);
    ctx.quadraticCurveTo(reach * .44, -rise * .83, 0, 0);
    ctx.fillStyle = reach < 0 ? green : edge;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(reach * .44, -rise * .83, reach, -rise);
    ctx.quadraticCurveTo(reach * .55, -rise * .45 + width * .5, 0, 0);
    ctx.fillStyle = reach < 0 ? moss : green;
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  const spread = smooth(.02, .56, growth);
  ctx.scale(spread, spread);
  for (let i = 0; i < 13; i++) {
    const x = (random(i + 73) - .5) * 17;
    const y = random(i + 42) * 2;
    const h = 3 + random(i + 84) * 9;
    const dx = x * .73 + .29 * bend + .6 * wind * Math.sin(phase + i);
    ctx.fillStyle = i % 4 === 0 ? green : moss;
    ctx.beginPath();
    ctx.moveTo(x - .55, y);
    ctx.quadraticCurveTo(x + dx * .25 - .7, y - h * .74, x + dx, y - h);
    ctx.quadraticCurveTo(x + dx * .25 + .55, y - h * .69, x + .55, y);
    ctx.fill();
  }
  ctx.restore();
  const bud = smooth(.78, .92, growth);
  if (bud > .001) {
    ctx.translate(tip, -height);
    ctx.rotate(.14 + bend * .027 + lag * .11 + world.solarView[0] * daylight * .21 + world.rain * .28);
    ctx.scale(bud, bud);
    const opening = .39 + .61 * daylight * (1 - .63 * world.rain);
    blossom(ctx, smooth(.86, 1, growth) * opening, tint);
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
  sprout(ctx, world, motion, width / frame.scale);
  ctx.restore();
  seed(ctx, width, height, frame, world, motion);
}
