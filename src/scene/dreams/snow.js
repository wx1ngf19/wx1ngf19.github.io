import { makeCanvas } from '../canvas.js';
import { SEA_LEVEL, sampleWind, smooth } from '../../world/time.js?v=reverie-27';
import { shoreGeometry } from '../geometry/shore.js?v=reverie-8';
import { cabinLayout } from '../camp.js?v=reverie-31';
import { cabinGeometry as house } from '../geometry/cabin.js?v=reverie-8';

const TAU = Math.PI * 2;
const ice = ['#9dd6ff', '#d8f7ff', '#ffdbac', '#c0b4ff'];
const mix = (a, b, t) => a + (b - a) * t;

export function snowVeil(dream) {
  if (dream?.kind !== 'snow') return 0;
  return smooth(.14, .67, dream.progress) * (1 - smooth(.83, 1, dream.progress));
}

// The same speck begins aloft and ends in a particular fold of the tide.
// Analytic flight times also work for visitors who arrive after the snowfall.
let field;
function snowfall(seed, width, height) {
  let state = Math.floor(seed * 4294967296);
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const shore = shoreGeometry(width, height);
  const cabin = cabinLayout(width, height);
  const count = Math.round(Math.min(3300, 580 + width * height / 520));
  const flakes = [];
  for (let i = 0; i < count; i++) {
    const land = i % 11 === 0;
    const channel = !land && random() < .58;
    const depth = .035 + random() * .961;
    const y = height * (1 - SEA_LEVEL * (1 - depth));
    const drift = Math.cos(depth * 5.5 + .3 * seed);
    const scatter = random() + random() + random() - 1.5;
    const x = width * (channel ? .657 + .158 * drift + scatter * (.035 + .11 * depth) : random());
    if (!land && (x < cabin.x + .52 * cabin.width || y > shore.groundAt(x) - 3)) continue;
    // A few of the nearer flakes descend towards the pines and eaves.
    const px = land ? random() * cabin.width * 1.5 : x;
    const py = land ? cabin.y - cabin.width * (.56 + random() * .75) : y;
    const start = .035 + random() * .525;
    const end = start + .20 + random() * .127;
    const distance = random();
    const warm = channel ? .24 + .14 * Math.sin(depth * 12) : .11;
    flakes.push({ x: px, y: py, depth, start, end, land, phase: random() * TAU,
      originX: random() * width, originY: random() ** 1.65 * height * .59,
      hue: random() < warm ? 2 : random() < .18 ? 3 : i % 2,
      size: .47 + distance ** 5 * 1.41, bright: distance > .963, channel });
  }
  return { seed, width, height, flakes };
}

let lights;
function halos() {
  return ice.map(tint => {
    const plate = makeCanvas();
    plate.width = plate.height = 48;
    const ctx = plate.getContext('2d');
    const aura = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
    aura.addColorStop(0, '#fffffa');
    aura.addColorStop(.12, tint + '8c');
    aura.addColorStop(.30, tint + '32');
    aura.addColorStop(.63, tint + '0e');
    aura.addColorStop(1, tint + '00');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 48, 48);
    return plate;
  });
}

function crystal(ctx, x, y, r, hue, twin, stretch = 1) {
  if (r > .55) {
    const s = r * 7.2;
    const opacity = ctx.globalAlpha;
    ctx.globalAlpha *= smooth(.55, 1.45, r);
    ctx.drawImage(lights[hue], x - s, y - s * stretch, s * 2, s * 2 * stretch);
    ctx.globalAlpha = opacity;
  }
  ctx.fillStyle = r > 1.18 ? '#fffdef' : ice[hue];
  ctx.fillRect(x - r * .61, y - r * .58, r * 1.22, r * 1.16);
  if (twin > 0) {
    const opacity = ctx.globalAlpha;
    ctx.globalAlpha *= twin;
    ctx.fillRect(x - r * 2.3, y - .31, r * 4.6, .62);
    ctx.fillRect(x - .29, y - r * 3.2 * stretch, .58, r * 6.4 * stretch);
    ctx.globalAlpha = opacity;
  }
}

// Diffuse light beneath the fallen stars resolves into a winding current.
function current(ctx, width, height, seed, opacity, time) {
  const shore = shoreGeometry(width, height);
  const horizon = height * (1 - SEA_LEVEL);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  for (const point of shore.points) ctx.lineTo(...point);
  ctx.lineTo(width, height);
  ctx.lineTo(width, horizon);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 112; i++) {
    const depth = .046 + .954 * i / 112;
    const spray = Math.sin(i * 2.2 + .15 * time) * (.01 + .028 * depth);
    const x = (.657 + .158 * Math.cos(depth * 5.5 + .3 * seed) + spray) * width;
    const y = horizon + height * SEA_LEVEL * depth;
    const size = width * (.038 + .091 * depth);
    const h = height * (.012 + .016 * depth);
    ctx.globalAlpha = opacity * (.056 + .033 * Math.cos(i * 2.4 + time * .7));
    ctx.drawImage(lights[i % 4 ? 0 : 3], x - size, y - h, 2 * size, 2 * h);
  }
  ctx.restore();
}

function fall(ctx, width, height, world, motion, pointer, scale) {
  const { seed, progress, strength, age } = world.dream;
  if (field?.seed !== seed || field.width !== width || field.height !== height) {
    field = snowfall(seed, width, height);
  }
  const gust = sampleWind(world, .5, .38);
  const px = (.5 + pointer.x * .5) * width;
  const py = (.5 - pointer.y * .5) * height;
  const reach = Math.min(137, width * .23, height * .23);
  const active = motion > .5 && Math.abs(pointer.x) + Math.abs(pointer.y) > .01;
  const drift = Math.min(width, height) * (.022 + gust * .046) * motion;
  const opacity = strength * (.54 + .46 * motion);
  if (progress > .30) current(ctx, width, height, seed, opacity * smooth(.30, .78, progress), age * motion);
  for (const f of field.flakes) {
    if (progress < f.start - .08) continue;
    const t = Math.max(0, Math.min(1, (progress - f.start) / (f.end - f.start)));
    const swing = Math.sin(t * Math.PI);
    const w = age * .61 + f.phase;
    const pulse = .64 + .36 * Math.sin(w * 2.4 + f.depth * 21);
    const glow = opacity * smooth(f.start - .08, f.start + .03, progress);
    const r = f.size * scale;
    if (t < 1) {
      const down = t * t * (1.82 - .82 * t);
      let x = mix(f.originX, f.x, smooth(0, 1, t)) + drift * swing * (Math.sin(w) + .44 * Math.cos(w * 1.6));
      let y = mix(f.originY, f.y, down) + swing * drift * .18 * Math.sin(w * 2);
      // Rotate around the pointer, preserving the final impact coordinates.
      const dx = x - px, dy = y - py;
      if (active && Math.abs(dx) < reach && Math.abs(dy) < reach) {
        const twist = (1 - smooth(0, reach, Math.hypot(dx, dy))) * swing * (1.4 + .54 * Math.sin(w));
        const c = Math.cos(twist), s = Math.sin(twist);
        x = px + dx * c - dy * s;
        y = py + dx * s + dy * c;
      }
      ctx.globalAlpha = glow * (.46 + .52 * pulse) * (f.land ? 1 - smooth(.76, 1, t) : 1);
      crystal(ctx, x, y, r * (.81 + .24 * swing), f.hue, f.bright ? smooth(.28, .80, pulse) : 0);
      continue;
    }
    if (f.land) continue;
    const since = (progress - f.end) * world.dream.duration;
    const roll = Math.sin(since * .58) * motion;
    const x = f.x + roll * Math.cos(f.phase) * 10 * scale;
    const y = f.y + roll * Math.sin(w) * scale * 2.4;
    const impact = Math.max(0, 1 - since / 1.7);
    ctx.globalAlpha = glow * (.37 + .44 * pulse) * (f.channel ? 1 : .68);
    crystal(ctx, x, y, r * (.58 + .52 * f.depth + .31 * impact), f.hue, f.bright, .43);
    if (r > 1.25 && impact > 0) {
      const radius = (1 - impact * impact) * scale * (9 + 23 * f.depth);
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * .22, 0, 0, TAU);
      ctx.globalAlpha = impact * glow * .66;
      ctx.strokeStyle = ice[f.hue];
      ctx.lineWidth = .75;
      ctx.stroke();
    }
  }
}

// Follow the moving upper edge of each branch. Daylight softens the dust
// into beads and the same sites shed their last droplets after sunrise.
function rime(ctx, width, height, world, motion, settled, scale) {
  const shore = shoreGeometry(width, height);
  const cabin = cabinLayout(width, height);
  const time = world.seconds * Math.max(.25, motion);
  const thaw = world.daylight;
  const power = settled * (1 - .44 * thaw) * (.52 + .31 * Math.min(1, cabin.width / 200));
  function fringe(x, y, bx, by, key, bold) {
    const length = Math.hypot(bx - x, by - y);
    const count = Math.max(2, Math.floor(length / (scale * 3.9)));
    ctx.strokeStyle = '#a0e1ff';
    ctx.lineWidth = scale * (bold ? 2.5 : 1.4);
    ctx.globalAlpha = power * (bold ? .26 : .15);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(bx, by);
    ctx.stroke();
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const sx = mix(x, bx, t), sy = mix(y, by, t);
      const twinkle = Math.sin(time * 1.6 + i * 5.2 + key);
      const weight = .5 + .5 * Math.cos(key * 17 + i * 3.8);
      ctx.globalAlpha = power * (.23 + .73 * weight) * (.76 + twinkle * .23);
      const glint = smooth(.77, 1, twinkle) * smooth(.85, 1, weight);
      crystal(ctx, sx, sy, scale * (.42 + weight ** 2 * .92), i % 6 ? 1 : 2, glint);
    }
    if (thaw < .06) return;
    const drop = ((time * .36 + key * .31) % 1 + 1) % 1;
    ctx.globalAlpha = power * thaw * (1 - drop ** 2);
    crystal(ctx, bx, by + scale * 23 * drop ** 3, scale * 1.47, 1, false);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  for (const [i, [x, y]] of house.roofSilhouette.slice(0, 4).entries()) {
    const px = cabin.x + x * cabin.scale, py = cabin.y + y * cabin.scale;
    if (!i) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.lineTo(cabin.x + 50 * cabin.scale, cabin.y + 5 * cabin.scale);
  ctx.lineTo(cabin.x - 48 * cabin.scale, cabin.y + 5 * cabin.scale);
  ctx.closePath();
  ctx.clip('evenodd');
  for (const tree of shore.trees) {
    if (tree.distant) continue;
    const { x, base, height: h, phase } = tree;
    const wind = sampleWind(world, x / width);
    const sway = h * (.01 * Math.cos(world.gust[0]) + .009 * (.62 * Math.sin(time * .67 + phase)
      + .23 * Math.sin(time * 1.13 + phase * .7))) * wind;
    for (let j = 0; j < 11; j++) {
      const down = .09 + j * .073;
      const spread = h * (.025 + down * .22);
      const tip = x + sway * (1 - down) ** 2;
      const y = base - h * (1 - down);
      const flutter = Math.sin(time * 1.7 + j * .9 + phase) * h * .0018 * wind;
      const lean = Math.sin(j * 12.7 + phase) * .13;
      for (const side of [-1, 1]) {
        const bx = tip + side * spread * (side > 0 ? 1.05 - lean : 1 + lean);
        const by = y + h * (side > 0 ? .061 : .069) - side * flutter;
        if (bx < 0 || (bx < cabin.x + cabin.width * .5 && by > cabin.y)) continue;
        fringe(mix(tip, bx, .54), mix(y - h * .065, by, .54), bx, by, phase + j * side, false);
      }
    }
  }
  ctx.restore();
  const edges = [house.roofFrontEdge.slice(0, 3), house.ridge, house.roofSideEdge.slice(0, 2), house.chimneyCap.slice(0, 2)];
  for (const [k, edge] of edges.entries()) {
    for (let i = 1; i < edge.length; i++) {
      const [ax, ay] = edge[i - 1], [bx, by] = edge[i];
      fringe(cabin.x + ax * cabin.scale, cabin.y + ay * cabin.scale,
        cabin.x + bx * cabin.scale, cabin.y + by * cabin.scale, k + i * .44, true);
    }
  }
}

export function drawStarSnow(ctx, width, height, world, motion, pointer) {
  const event = world.dream?.kind === 'snow' ? world.dream : null;
  const settled = Math.max(world.memory?.frost ?? 0, event ? smooth(.31, .81, event.progress) : 0);
  if (!event && settled < .001) return;
  lights ??= halos();
  const scale = Math.max(.66, Math.min(1.38, Math.sqrt(width * height) / 1080));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  if (event) fall(ctx, width, height, world, motion, pointer, scale);
  if (settled > .001) rime(ctx, width, height, world, motion, settled, scale);
  ctx.restore();
}
