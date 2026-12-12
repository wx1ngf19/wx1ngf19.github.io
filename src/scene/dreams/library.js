import { cloudAt, smooth } from '../../world/time.js?v=reverie-23';

const DAY = 86400000;
const TAU = 2 * Math.PI;
const tones = ['#8cbfff', '#b6ebfa', '#bbc8ff', '#ffdda0', '#ffd4c0'];
let stars = [], received = 0;
const nebulae = new Map();

// Five reusable, softly graded halos instead of a gradient per star per frame.
function halo(tone) {
  if (nebulae.has(tone)) return nebulae.get(tone);
  const plate = document.createElement('canvas');
  plate.width = plate.height = 128;
  const brush = plate.getContext('2d');
  const glow = brush.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, tone + 'af');
  glow.addColorStop(.08, tone + '32');
  glow.addColorStop(.27, tone + '0d');
  glow.addColorStop(1, tone + '00');
  brush.fillStyle = glow;
  brush.fillRect(0, 0, 128, 128);
  nebulae.set(tone, plate);
  return plate;
}

function scatter(n) {
  let x = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

// A public daily count is enough to reconstruct the cluster. The date and
// the ordinal within that day are the only inputs to a star's identity.
export function setStarlight(daily, updatedAt) {
  const now = Date.parse(updatedAt);
  if (!Number.isFinite(now) || !Array.isArray(daily)) return;
  const days = daily.slice(-90).filter(d => Number.isSafeInteger(d?.views) && d.views > 0);
  const total = days.reduce((n, d) => n + d.views, 0);
  const lights = [];
  for (const { day, views } of days) {
    const birth = Date.parse(day + 'T00:00:00+08:00');
    const age = (now - birth) / DAY;
    if (!(age >= 0 && age < 90)) continue;
    // On crowded nights nearby points merge into unresolved light. Reserve
    // at least one point per day and keep the newest point visible.
    const count = Math.min(views, Math.ceil(320 * views / total));
    for (let i = 0; i < count; i++) {
      const ordinal = i === count - 1 ? views - 1 : i;
      const seed = Math.imul(Math.round(birth / DAY), 65537) ^ Math.imul(ordinal, 1009);
      const life = 65 + 25 * scatter(seed + 1);
      const energy = 1 - smooth(life * .54, life, age);
      if (!energy) continue;
      const r = .045 + .94 * scatter(seed + 2) ** .72;
      const angle = (seed & 1) * Math.PI + 4.5 * r + age * .012
        + .67 * (scatter(seed + 3) + scatter(seed + 4) - 1);
      lights.push({
        x: r * Math.cos(angle), y: r * Math.sin(angle) * .54,
        tone: tones[Math.floor(scatter(seed + 5) * tones.length)],
        phase: TAU * scatter(seed + 6), speed: .45 + scatter(seed + 7),
        size: .53 + .95 * scatter(seed + 8) ** 3,
        light: energy * (.68 + .32 * scatter(seed + 9)),
        young: age < 1 && ordinal === views - 1,
      });
    }
  }
  if (!stars.length) received = performance.now();
  stars = lights;
}

export function drawLibrary(ctx, width, height, world, motion, visibility) {
  if (!stars.length || visibility < .01) return;
  const t = world.seconds, size = Math.min(width * .31, height * .174);
  const unit = Math.max(.67, Math.min(1.65, Math.sqrt(size / 166)));
  const turn = world.galaxyAngle * motion;
  const cx = width * (.64 + turn * .16), cy = height * (.30 - turn * .19);
  const angle = -.53 + turn * .8 + Math.sin(t * .002) * .19 * motion;
  const c = Math.cos(angle) * size, s = Math.sin(angle) * size;
  const reveal = smooth(0, 3600, performance.now() - received);
  const clarity = visibility * reveal * (1 - world.moonlight * .68)
    * (1 - world.rings.uniform[0] * .83) * (1 - world.comet.veil * .81);
  const exposure = Math.min(1, (38 / stars.length) ** .46);
  if (clarity < .003) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const star of stars) {
    const x = cx + star.x * c - star.y * s, y = cy + star.x * s + star.y * c;
    const opacity = (1 - cloudAt(x / width, 1 - y / height, width / height, world)) ** 2;
    const light = clarity * opacity * star.light * exposure;
    if (light < .01) continue;
    const pulse = 1 + .19 * motion * Math.sin(t * star.speed + star.phase);
    const radius = unit * star.size * (star.young ? 1.65 : 1);
    const mist = size * .24 + radius * 8;
    ctx.globalAlpha = Math.min(1, light * pulse * (star.young ? 1.25 : .75));
    ctx.drawImage(halo(star.tone), x - mist, y - mist, 2 * mist, 2 * mist);
    ctx.fillStyle = star.tone;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
