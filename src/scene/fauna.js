import { smooth, SEA_LEVEL, sampleWind } from '../world/time.js?v=reverie-18';
import { shoreComposition, foregroundFrame } from './geometry/shore.js?v=reverie-8';

const TAU = Math.PI * 2;
const mod = (x, n) => ((x % n) + n) % n;
function seeded(index, salt) {
  let n = Math.imul(index ^ salt, 0x45d9f3b);
  n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}

// Visits belong to the shared clock, so a refresh never restarts a flock.
export function flockAt(seconds) {
  const visit = Math.floor(seconds / 95);
  const elapsed = mod(seconds, 95) - 7 - seeded(visit, 91827) * 23;
  const duration = 34 + seeded(visit, 33109) * 19;
  return {
    visit,
    progress: elapsed / duration,
    active: seeded(visit, 73191) > .23 && elapsed >= 0 && elapsed < duration,
    count: 3 + Math.floor(seeded(visit, 92731) * 5),
    direction: seeded(visit, 27129) > .5 ? 1 : -1,
    altitude: .26 + seeded(visit, 41731) * .27,
    scale: .72 + seeded(visit, 19127) * .42,
  };
}

export function coastalVisitAt(seconds, kind = 'birds') {
  const ship = kind === 'ship';
  const period = ship ? 383 : 163;
  const visit = Math.floor(seconds / period);
  const elapsed = mod(seconds, period) - (ship ? 18 : 12) - seeded(visit, ship ? 47119 : 79103) * (ship ? 60 : 35);
  const duration = ship ? 150 + seeded(visit, 12617) * 95 : 28 + seeded(visit, 91621) * 14;
  return {
    visit,
    progress: elapsed / duration,
    active: seeded(visit, ship ? 28711 : 41399) > (ship ? .66 : .34) && elapsed >= 0 && elapsed < duration,
    count: ship ? 1 : 1 + Math.floor(seeded(visit, 54731) * 3),
    direction: seeded(visit, ship ? 37139 : 53411) > .5 ? 1 : -1,
    depth: seeded(visit, ship ? 95401 : 64997),
  };
}

function birdWings(ctx, x, y, span, flap) {
  ctx.beginPath();
  ctx.moveTo(x - span, y - flap);
  ctx.quadraticCurveTo(x - span * .45, y - flap * .72 - span * .13, x, y + span * .17);
  ctx.quadraticCurveTo(x + span * .45, y - flap * .72 - span * .13, x + span, y - flap);
  ctx.stroke();
}

function drawFlock(ctx, width, height, world, motion, visibility) {
  const flock = flockAt(world.seconds);
  if (!flock.active) return;
  const t = flock.progress;
  const fade = smooth(0, .08, t) * (1 - smooth(.92, 1, t));
  const leadX = (flock.direction > 0 ? -.12 + t * 1.24 : 1.12 - t * 1.24) * width;
  const leadY = (flock.altitude - Math.sin(t * Math.PI) * .055) * height;
  const span = Math.max(2.1, Math.min(5.6, height * .006)) * flock.scale;
  const spacing = Math.max(span * 3.8, width * .014);
  ctx.save();
  ctx.strokeStyle = `rgba(22, 43, 48, ${fade * visibility * (1 - world.fog * .78) * .72})`;
  ctx.lineWidth = Math.max(.75, span * .18);
  ctx.lineCap = 'round';
  for (let bird = 0; bird < flock.count; bird += 1) {
    const rank = Math.ceil(bird / 2);
    const side = bird % 2 ? -1 : 1;
    const x = leadX - rank * spacing * flock.direction;
    const y = leadY + rank * spacing * .34 * side + Math.sin(world.seconds * .8 + bird) * span * .3;
    const flap = Math.sin(world.seconds * (5.8 + flock.scale) + bird * .91);
    const glide = smooth(-.2, .7, Math.sin(world.seconds * .27 + bird * .61));
    const wing = (flap * (1 - glide * .75) * .62 - .13) * span * Math.max(.2, motion);
    birdWings(ctx, x, y, span, wing);
  }
  ctx.restore();
}

function drawSkimmers(ctx, width, height, world, motion, visibility) {
  const visit = coastalVisitAt(world.seconds);
  if (!visit.active) return;
  const t = visit.progress;
  const fade = smooth(0, .1, t) * (1 - smooth(.88, 1, t));
  const span = Math.max(1.2, Math.min(3.1, height * .0033));
  const baseX = (visit.direction > 0 ? -.06 + t * 1.12 : 1.06 - t * 1.12) * width;
  const baseY = height * (1 - SEA_LEVEL + .016 + visit.depth * .029);
  const seconds = world.seconds * Math.max(.25, motion);
  ctx.save();
  ctx.lineWidth = Math.max(.6, span * .23);
  ctx.lineCap = 'round';
  for (let bird = 0; bird < visit.count; bird += 1) {
    const x = baseX - visit.direction * bird * span * 7.5;
    const y = baseY + Math.sin(t * Math.PI * 2 + bird * .7) * span * 1.7 - bird * span * .7;
    const glide = smooth(-.35, .5, Math.sin(seconds * .53 + bird));
    const flap = (Math.sin(seconds * 8.4 + bird) * (1 - glide * .85) * .48 - .13) * span;
    ctx.strokeStyle = `rgba(27, 47, 50, ${fade * visibility * .62})`;
    birdWings(ctx, x, y, span, flap);
    ctx.strokeStyle = `rgba(164, 193, 186, ${fade * visibility * .10})`;
    ctx.lineWidth *= .8;
    ctx.beginPath();
    ctx.moveTo(x - span * .7, y + span * 3.8);
    ctx.lineTo(x + span * .9, y + span * 3.8);
    ctx.stroke();
    ctx.lineWidth /= .8;
  }
  ctx.restore();
}

function drawShip(ctx, width, height, world) {
  const visibility = world.night * (1 - smooth(.2, .65, world.fog)) * (1 - world.rain * .8);
  if (visibility < .015) return;
  const visit = coastalVisitAt(world.seconds, 'ship');
  if (!visit.active) return;
  const t = visit.progress;
  const fade = smooth(0, .14, t) * (1 - smooth(.86, 1, t)) * visibility;
  const x = (visit.direction > 0 ? .40 + t * .68 : 1.08 - t * .68) * width;
  const y = height * (1 - SEA_LEVEL + .005 + visit.depth * .007);
  const scale = Math.max(.55, Math.min(1, width / 1250));
  const shimmer = .82 + Math.sin(world.seconds * .73) * .11 + Math.sin(world.seconds * 1.71) * .07;
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 0, x, y, 3.5 * scale);
  glow.addColorStop(0, `rgba(234, 206, 152, ${fade * .25})`);
  glow.addColorStop(1, 'rgba(234, 206, 152, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 4 * scale, y - 4 * scale, 8 * scale, 8 * scale);
  ctx.fillStyle = `rgba(245, 218, 163, ${fade * .72 * shimmer})`;
  ctx.beginPath(); ctx.ellipse(x, y, .9 * scale, .6 * scale, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(217, 191, 137, ${fade * .17 * shimmer})`;
  ctx.lineWidth = .6 * scale;
  ctx.beginPath();
  ctx.moveTo(x - scale * .65, y + scale * 2.2);
  ctx.lineTo(x + scale * .8, y + scale * 2.2);
  ctx.moveTo(x - scale * .4, y + scale * 3.7);
  ctx.lineTo(x + scale * .5, y + scale * 3.7);
  ctx.stroke();
  // Only luminous-water nights reveal the small disturbed wake. Broken glints
  // decay behind the moving ship and remain below the horizon, under the land.
  const wake = Math.max(0, (world.seaGlow ?? 0) - .10) * fade;
  if (wake > .005) for (let part = 0; part < 5; part += 1) {
    const back = (2.5 + part * 3.1) * scale * visit.direction;
    const ripple = Math.sin(world.seconds * .63 + part * .9) * .38 * scale;
    ctx.strokeStyle = `rgba(110, 210, 207, ${wake * .24 * (1 - part / 5)})`;
    ctx.lineWidth = .7 * scale;
    ctx.beginPath();
    ctx.moveTo(x - back - scale, y + scale * (1.1 + part * .12) + ripple);
    ctx.lineTo(x - back + scale * .9, y + scale * (1.1 + part * .12) - ripple * .4);
    ctx.stroke();
  }
  ctx.restore();
}

// Water-level visitors are drawn before the solid shore, which naturally hides them.
export function drawBirds(ctx, width, height, world, motion) {
  if (!ctx || width <= 0 || height <= 0) return;
  const warmth = world.warmth ?? (.5 - .5 * Math.cos((world.season ?? .5) * TAU));
  const visibility = smooth(.12, .42, world.daylight) * (1 - smooth(.06, .24, world.rain))
    * (.72 + warmth * .28);
  if (visibility >= .001) {
    drawFlock(ctx, width, height, world, motion, visibility);
    drawSkimmers(ctx, width, height, world, motion, visibility * (1 - world.fog * .8));
  }
  drawShip(ctx, width, height, world);
}

// Fireflies stay in the forest's open understory, away from the cabin and fire.
export function drawLife(ctx, width, height, world, motion = 1) {
  if (!ctx || width <= 0 || height <= 0) return;
  const warmth = world.warmth ?? (.5 - .5 * Math.cos((world.season ?? .5) * TAU));
  const frame = foregroundFrame(width, height);
  const understoryWind = sampleWind(world, shoreComposition.width * .22 * frame.scale / width, 1);
  const suitability = world.night * smooth(.38, .78, warmth)
    * (1 - smooth(.22, .61, understoryWind)) * (1 - smooth(.015, .16, world.rain));
  if (suitability < .015) return;
  const visit = Math.floor(world.seconds / 77);
  if (seeded(visit, 83171) < .42) return;
  const elapsed = mod(world.seconds, 77);
  const envelope = smooth(4, 14, elapsed) * (1 - smooth(57, 73, elapsed)) * suitability;
  if (envelope < .005) return;
  const time = world.seconds * Math.max(.25, motion);
  const count = 3 + Math.floor(seeded(visit, 36341) * 4);
  ctx.save();
  ctx.translate(frame.x, frame.y);
  ctx.scale(frame.scale, frame.scale);
  for (let index = 0; index < count; index += 1) {
    const seed = Math.imul(visit, 31) + index;
    const phase = seeded(seed, 99643) * TAU;
    const baseX = shoreComposition.width * (.190 + seeded(seed, 72221) * .060);
    const baseY = shoreComposition.groundAt(baseX) + 22 + seeded(seed, 51647) * 21;
    const x = baseX + Math.sin(time * .23 + phase) * 5 + Math.sin(time * .51 + phase) * 2;
    const y = baseY - 10 + Math.sin(time * .31 + phase * 1.7) * 6;
    const pulse = Math.max(0, Math.sin(time * (.64 + seeded(seed, 23143) * .31) + phase)) ** 6;
    const alpha = envelope * pulse;
    if (alpha < .009) continue;
    const radius = 3.5 + seeded(seed, 98129) * 1.6;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, `rgba(198, 225, 134, ${alpha * .24})`);
    glow.addColorStop(.27, `rgba(149, 190, 107, ${alpha * .10})`);
    glow.addColorStop(1, 'rgba(149, 190, 107, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.fillStyle = `rgba(221, 237, 153, ${alpha * .75})`;
    ctx.beginPath(); ctx.arc(x, y, .64 + seeded(seed, 25969) * .25, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
