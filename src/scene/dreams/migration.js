import { smooth } from '../../world/time.js?v=reverie-23';

const TAU = 2 * Math.PI;
const grains = [];

function grain(i) {
  const depth = i * .3818827 % 1;
  return {
    lane: (i * .61803399 % 1) * 2 - 1, depth,
    across: Math.sin(i * 2.091) * (.47 + .58 * depth),
    phase: (i % 4) * 1.49 + Math.sin(i * 3.55) * .31,
    color: i % 7 === 0 ? '#ffca86' : i % 4 === 0 ? '#c8bcfa' : '#87d9ff',
  };
}

// Advect each star through a shared three-dimensional curve. Lag along the
// curve and the two transverse waves form folds like a turning murmuration.
function flock(path, lane, across, depth, phase, out) {
  const t = path.progress;
  const s = lane * .39 + (t - .5) * 1.56;
  const bend = 8 * s - t * 5 + path.seed * 1.6;
  const spread = .038 + .066 * (.5 + .5 * Math.cos(bend * 1.71));
  const lift = .145 * Math.sin(bend) + .043 * Math.sin(2.3 * bend + t * 3);
  const a = 10 * s + t * 9 + phase;
  const x = .5 + path.direction * (s + across * .04 * Math.cos(a));
  const y = .376 + lift + spread * (across * Math.sin(a) + depth * Math.cos(a) * .72);
  out[0] = x * path.width;
  out[1] = y * path.height;
}

export function migrationPath(ctx, width, height, dream) {
  const path = { progress: dream.progress, seed: dream.seed, width, height,
    direction: dream.seed < .5 ? -1 : 1, point: [0, 0], visibility: 1 };
  const mist = smooth(.17, .39, dream.progress) * (1 - smooth(.61, .84, dream.progress));
  if (mist < .001) return path;

  // Fine stars briefly resolve in the folds of the flock. They are drawn
  // beneath the larger stars so the original constellation remains legible.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // A little scattered light joins the individual grains in the folds.
  const span = Math.sqrt(width * height);
  const scale = Math.max(.73, Math.min(1.35, span / 1100));
  for (let i = 0; i <= 80; i++) {
    const lane = i / 40 - 1;
    flock(path, lane, 0, 0, 0, path.point);
    const [x, y] = path.point;
    const r = span * (.062 + .021 * Math.cos(lane * 6 + dream.progress * 5));
    if (x < -r || x > width + r) continue;
    const halo = ctx.createRadialGradient(x, y, 0, x, y, r);
    const warm = 1 - smooth(-.52, -.08, lane), violet = smooth(.07, .58, lane);
    halo.addColorStop(0, `rgb(${104 + 151 * warm + 67 * violet},${202 - 45 * violet},${247 - 103 * warm})`);
    halo.addColorStop(1, 'transparent');
    ctx.globalAlpha = mist * .044 * (1 - lane * lane);
    ctx.fillStyle = halo;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const count = Math.floor(5000 * scale);
  for (let i = 0; i < count; i++) {
    const { lane, depth, across, phase, color } = grains[i] ??= grain(i);
    flock(path, lane, across, depth - .5, phase, path.point);
    const [x, y] = path.point;
    const radius = (.48 + depth * 1.15) * scale;
    if (x < -radius || x >= width || y < -radius || y >= height) continue;
    ctx.globalAlpha = mist * (.12 + .48 * depth) * (1 - lane * lane);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, radius, radius);
  }
  ctx.restore();
  return path;
}

export function carryStar(path, star, x, y) {
  const lane = star.phase / Math.PI - 1;
  const delay = (lane * path.direction + 1) * .048;
  const gather = smooth(.025 + delay, .32 + delay, path.progress);
  const release = smooth(.58 + delay, .88 + delay, path.progress);
  const amount = gather * (1 - release);
  // Hide the catalogue's wrap seam while both sides are drawn inwards.
  const edge = Math.min(x + 16, path.width + 16 - x);
  path.visibility = 1 - (1 - smooth(0, 16, edge)) * (1 - smooth(.88, 1, amount));
  flock(path, lane, star.phase2 / Math.PI - 1, star.depth - .6,
    Math.floor(star.phase3 / TAU * 4) * 1.49, path.point);
  path.point[0] = x + (path.point[0] - x) * amount;
  path.point[1] = y + (path.point[1] - y) * amount;
  return path.point;
}
