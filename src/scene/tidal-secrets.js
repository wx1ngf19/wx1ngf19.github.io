import { smooth } from '../world/time.js?v=reverie-23';
import { sampleSea } from './sea-state.js?v=reverie-1';

const TAU = Math.PI * 2;
const clamp = value => Math.max(0, Math.min(1, value));
const blend = (a, b, amount) => a.map((value, index) => value + (b[index] - value) * amount);

function tone(night, day, world) {
  let lit = blend(night, day, world.daylight);
  lit = lit.map((value, index) => value + [5, 9, 11][index] * world.moonlight * (1 - world.daylight));
  const haze = world.fog * .25;
  return `rgb(${blend(lit, world.skyTint, haze).map(Math.round).join(',')})`;
}

function polygon(ctx, points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

// Each profile runs from the submerged left foot over the crest to the right.
const outcrops = [
  { at: .315, radius: 20, height: 15, setback: 13, phase: 1.4,
    section: [[-1, 0], [-.89, .38], [-.48, .96], [-.16, 1], [.57, .74], [.86, .47], [1, 0]] },
  { at: .349, radius: 15, height: 11.5, setback: 14, phase: 3.1,
    section: [[-1, 0], [-.81, .49], [-.26, .82], [.32, 1], [.68, .9], [.91, .42], [1, 0]] },
  { at: .373, radius: 11, height: 8.5, setback: 56, phase: 5.2,
    section: [[-1, 0], [-.9, .63], [-.55, 1], [.04, .92], [.46, .6], [.85, .41], [1, 0]] },
];

export function tidalRockLayout(terrain, tide) {
  return outcrops.map(rock => {
    const x = terrain.width * rock.at;
    // On a piecewise linear bank the closest point is an endpoint or a vertex.
    // Allow room for both the foot and the broken wash spreading beyond it.
    const margin = rock.radius * 1.5;
    let edge = Math.min(terrain.groundAt(x - margin), terrain.groundAt(x + margin));
    for (const [px, py] of terrain.points) {
      if (Math.abs(x - px) < margin) edge = Math.min(edge, py);
    }
    const base = edge - rock.setback;
    const water = base - .9 - clamp(tide ?? .5) * 54;
    const freeboard = 1 + (water - base) / rock.height;
    return { ...rock, x, base, water, freeboard, exposure: smooth(-.13, .34, freeboard) };
  });
}

function wash(ctx, left, right, water, depth, world, angle) {
  const x = (left + right) / 2, r = (right - left) / 2;
  const alpha = ctx.globalAlpha;
  const light = .12 + .84 * world.daylight + .23 * world.moonlight;
  ctx.save();
  ctx.fillStyle = '#031b23';
  // The dark contact dissolves into short fragments of reflected rock.
  for (let i = 0; i < 6; i++) {
    const q = i / 6, drift = Math.sin(angle + 7.8 * q);
    const span = r * (1 - q * .63 + .1 * drift);
    const y = water + q * depth * .61;
    ctx.globalAlpha = alpha * .49 * (1 - q) ** 1.6;
    ctx.beginPath();
    ctx.ellipse(x + q * drift * r * .48, y, span, .64 + depth * .04, .016 * drift, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = '#c1e5df';
  for (let i = 0; i < 3; i++) {
    const q = ((angle / TAU + i / 3) % 1 + 1) % 1;
    const y = water + q * r * .29;
    ctx.globalAlpha = alpha * light * Math.sin(q * Math.PI) * (.48 - q * .31);
    ctx.lineWidth = .54 + .3 * (1 - q);
    const sign = i === 1 ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(x - sign * r * (1 + .46 * q), y - .9);
    ctx.quadraticCurveTo(x - sign * r, y + .4, x - sign * r * (.26 + .24 * q), y + .6);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTidalSecrets(ctx, terrain, world, view = {}) {
  if (world.tide > .32) return;
  const { width = terrain.width, height = terrain.height, frame, coast, motion = 1 } = view;
  const zoom = coast?.scale ?? 1;
  const scale = (frame?.scale ?? 1) * zoom;
  const offsetX = (coast?.x ?? 0) + (frame?.x ?? 0) * zoom;
  const offsetY = (coast?.y ?? 0) + (frame?.y ?? 0) * zoom;
  for (const rock of tidalRockLayout(terrain, world.tide)) {
    const { x, base, height: h, freeboard, exposure } = rock;
    const wave = sampleSea(world, offsetX + x * scale, offsetY + rock.water * scale, width, height, motion);
    const rise = wave.height * h * .38;
    const water = Math.min(base - .7, rock.water - rise * (rise > 0 ? 1 : smooth(-.18, .22, freeboard)));
    const depth = water - (base - h);
    if (depth <= 0 && exposure <= 0) continue;
    const time = world.seconds;
    const rim = depth > 0 ? paintStone(ctx, rock, water, depth, world, time * motion + wave.height) : null;
    if (exposure > 0) breakWater(ctx, rock, wave, water, rim, world, motion);
  }
}

// Each steep front folds around the rock, throws spray, then leaves a
// short-lived raft of bubbles. No emitter state survives a time jump.
function breakWater(ctx, rock, wave, water, rim, world, motion) {
  const { x, base, radius: r, height: h, phase, exposure } = rock;
  const { energy, crest, surge } = wave;
  const age = ((wave.phase - .82) % TAU + TAU) % TAU;
  // Sample the crossing wave at impact. Its angle changes with each set.
  const eddy = Math.sin(wave.cross - age * 1.64);
  const spray = smooth(.18, .79, energy) * (1 - smooth(.56, 1.38, age))
    * smooth(0, .13, age) * (.77 + .23 * eddy) * motion;
  const wash = .68 * crest + .52 * surge + spray * .28;
  if (wash < .004) return;
  const daylight = world.daylight * (1 - .24 * (world.coverage ?? 0));
  const moon = world.moonlight, glow = world.seaGlow || 0;
  const light = .10 + .8 * daylight + .24 * moon + .21 * glow;
  const sea = blend([178, 216, 222], [245, 246, 227], daylight * .77 + .23 * (world.twilight || 0));
  const ink = 'rgb(' + blend(sea, [81, 234, 250], glow).map(Math.round).join(',') + ')';
  const alpha = ctx.globalAlpha * exposure * light * (1 - .53 * world.fog);
  const level = Math.max(water, base - h);
  const wind = wave.wind * Math.cos(world.gust?.[0] ?? 0);
  const tip = x + r * rock.section.find(([, y]) => y === 1)[0];
  const [left, right] = rim || [tip, tip];
  const jet = right - (right - left) * .14;
  const t = world.seconds * motion;
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = ink;
  ctx.lineCap = 'round';
  // A trailing ribbon separates into disconnected bubbles on the lee face.
  for (let i = 0; i < 14; i++) {
    const u = (i + .5) / 14;
    const spin = Math.sin(i * 3.74 + t * 2.65 + phase);
    const px = left + (right - left) * u;
    const py = level + surge * (2.3 + 1.6 * Math.sin(u * Math.PI)) + spin * .68;
    ctx.globalAlpha = alpha * clamp(wash) * (.31 + .25 * spin);
    ctx.beginPath();
    ctx.ellipse(px, py, r * (.08 + .044 * spin), .48 + .49 * surge, spin * .15, 0, TAU);
    ctx.fill();
  }
  // The outer wash splits around either shoulder and thins as it recedes.
  for (let i = 0; i < 21; i++) {
    const n = i * 4.39 + phase;
    const side = i % 2 ? -1 : 1;
    const q = .5 + .5 * Math.sin(n * 2.4);
    const edge = side < 0 ? left : right;
    const px = edge + side * r * (q * .29 + surge * .28 - .12) + 1.36 * Math.sin(n + t * 2.4);
    const py = level + q * (1.5 + surge * r * .28) + .73 * Math.cos(n * 5 + t * 2.64);
    const width = r * (.04 + .23 * (.5 + .5 * Math.cos(n)));
    ctx.globalAlpha = alpha * clamp(wash) * (.85 - q * .54);
    ctx.lineWidth = .46 + (1 - q) * .82;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px - side * width * .46, py + 1, px - side * width, py + .6);
    ctx.stroke();
  }
  if (spray > .001) {
    // A curling sheet clings to the windward shoulder. The low, late jets
    // connect it to the faster droplets as they peel off and fall back.
    const sheet = Math.sin(Math.PI * clamp(age / 1.12)) * h * energy * .72 * motion;
    const lean = sheet * (.45 * wind + .29 * Math.sin(wave.cross));
    ctx.globalAlpha = alpha * spray * .66;
    ctx.beginPath();
    ctx.moveTo(jet - r * .51, level + .4);
    ctx.quadraticCurveTo(jet, level - .12 * sheet, jet - .24 * r, level - sheet * .76);
    ctx.quadraticCurveTo(jet, level - sheet * .4, jet + lean, level - sheet);
    ctx.bezierCurveTo(jet + .15 * r, level - sheet * .34, right + 1, level - .9, right + r * .32, level + .7);
    ctx.quadraticCurveTo(jet, level + 1.7, jet - r * .51, level + .4);
    ctx.fill();
    for (let i = 0; i < 58; i++) {
      const n = 2.39996 * i + phase + eddy * 1.71;
      const speed = .5 + .5 * Math.sin(n);
      const drift = Math.sin(n * 5.34);
      const delay = (.5 + .5 * Math.cos(n * 3.31)) * (.72 - .48 * speed);
      const q = (age - delay) / (.42 + .57 * speed);
      if (q <= 0 || q >= 1) continue;
      const arc = 4 * q * (1 - q);
      const height = h * energy * (.19 + speed ** 2.7 * .81) * motion;
      const dx = r * (.65 * drift + .39 * wind) * q;
      const px = jet + r * .28 * Math.cos(n) + dx;
      const py = level - height * arc + drift * .68;
      const size = (.67 + .83 * (.5 + .5 * Math.sin(n * 9))) * (1 - q * .49);
      ctx.globalAlpha = alpha * spray * Math.min(1, arc * 3) * (.61 + .38 * speed);
      ctx.lineWidth = size * 1.22;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - .11 * dx, py + (1 - q * 2) * height * (.09 + .24 * (1 - speed)));
      ctx.stroke();
    }
  }
  ctx.restore();
}

function paintStone(ctx, rock, water, depth, world, time) {
  const { x, base, radius: r, height: h, phase, section } = rock;
  const corners = section.map(([dx, dy]) => [x + r * dx, base - h * dy]);
  // Intersect both slopes with the water. Foam follows the exposed section
  // instead of leaving a full-width ring as the last tip goes under.
  const ends = [];
  for (let i = 1; i < corners.length; i++) {
    const [a, b] = corners[i - 1], [p, q] = corners[i];
    if ((b > water) !== (q > water)) ends.push(a + (p - a) * (water - b) / (q - b));
  }
  if (ends.length !== 2) return;
  const [left, right] = ends;
  ctx.save();
  ctx.globalAlpha *= clamp(depth / 1.55);
  wash(ctx, left, right, water, depth, world, phase + time * 1.31);
  ctx.beginPath();
  ctx.rect(x - r, base - h, r * 2, depth);
  ctx.clip();
  const side = world.solarView?.[0] ?? 0;
  const seam = [x + r * .11 * Math.cos(phase), base - h * .57];
  const slope = [x - r * .34, base];
  polygon(ctx, corners, tone([6, 16, 21], [43, 60, 63], world));
  ctx.clip();
  polygon(ctx, [corners[0], corners[1], corners[2], seam, slope],
    tone([9, 22, 28], blend([90, 98, 93], [50, 70, 74], .5 + side * .5), world));
  polygon(ctx, [seam, corners[4], corners[5], corners[6], slope],
    tone([10, 21, 28], blend([48, 65, 67], [94, 102, 95], .5 + side * .5), world));
  polygon(ctx, [corners[1], corners[2], corners[3], corners[4], seam],
    tone([14, 29, 37], blend([105, 118, 114], world.skyLight?.color ?? world.skyTint,
      (world.skyLight?.amount ?? 0) * .65), world));
  // A wet band remains above the moving waterline.
  const wet = ctx.createLinearGradient(x, water - h * .42, x, water);
  wet.addColorStop(0, '#07212a00');
  wet.addColorStop(.8, '#04171f98');
  wet.addColorStop(1, '#03141adb');
  ctx.fillStyle = wet;
  ctx.fillRect(x - r, water - h * .42, r * 2, h * .42);
  const revealed = clamp((depth / h - .5) / .28);
  if (revealed > .01) {
    const stars = [[-.37, -.64], [-.12, -.77], [.08, -.53], [.36, -.65], [.50, -.45]];
    ctx.globalAlpha *= revealed * (.32 + world.daylight * .28 + world.moonlight * .10);
    ctx.strokeStyle = tone([38, 53, 53], [162, 164, 135], world);
    ctx.lineWidth = .55;
    ctx.beginPath();
    for (const [sx, sy] of stars) ctx.lineTo(x + sx * r, base + sy * h);
    ctx.stroke();
    ctx.fillStyle = tone([45, 60, 58], [180, 178, 146], world);
    for (const [sx, sy] of stars) {
      ctx.beginPath();
      ctx.ellipse(x + sx * r, base + sy * h, .62, .32, -.24, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
  return ends;
}
