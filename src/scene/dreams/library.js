import { makeCanvas } from '../canvas.js';
import { cloudAt, smooth } from '../../world/time.js?v=reverie-27';
import { ringTransmission } from './rings.js?v=reverie-6';

const DAY = 86400000;
const TAU = 2 * Math.PI;
const tones = ['#8cbfff', '#b6ebfa', '#bbc8ff', '#ffdda0', '#ffd4c0'];
let stars = [], received = 0;
let chart;
const nebulae = new Map();

// Five reusable, softly graded halos instead of a gradient per star per frame.
function halo(tone) {
  if (nebulae.has(tone)) return nebulae.get(tone);
  const plate = makeCanvas();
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
      lights.push({
        seed,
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
  chart = null;
}

// A visitor keeps their colour and pulse. Only the projection changes at
// solar noon, along with the rest of the sky. Adding a light never moves
// its neighbours. The step between adjacent forms is always 1–4 modulo 5.
function nightChart({ nightIndex: night, seed, galaxyPose }) {
  const roll = salt => scatter(seed ^ salt);
  const step = 2 * night + Math.floor(night / 5) + Math.floor(2 * roll(341));
  const form = (step % 5 + 5) % 5;
  const winding = (roll(127) < .5 ? -1 : 1) * (2.8 + 2.45 * roll(411));
  const arms = 2 + Math.floor(roll(291) * 3);
  const tilt = .43 + .46 * roll(183);
  const bend = roll(751) - .5;
  const phase = TAU * roll(727);
  for (const star of stars) {
    const key = star.seed ^ seed;
    const u = scatter(key), v = scatter(key + 1), a = TAU * v;
    const spread = scatter(key + 2) + scatter(key + 3) - 1;
    const side = scatter(key + 4) < .5 ? -1 : 1;
    const radius = u ** .74;
    let x, y;
    if (form === 0) {
      // An open cluster with a loose, off-centre halo.
      x = radius * Math.cos(a) + .16 * spread;
      y = radius * Math.sin(a) * tilt + bend * x * x;
    } else if (form === 1) {
      // Two concentrations sharing a long tidal tail.
      const q = u ** .9;
      x = side * (.43 + q * .42 * Math.cos(a + q * winding));
      y = side * (.11 + q * .36 * Math.sin(a + q * winding));
      if (u > .76) {
        x = 1.92 * v - .96;
        y = .22 * Math.sin(4 * x) + .13 * spread + bend * x;
      }
    } else if (form === 2) {
      // A thin, edge-on disc with a thicker central bulge.
      x = side * radius;
      y = spread * (.13 + .36 * (1 - radius) ** 3) + .09 * side * Math.sin(radius * 4 + phase);
    } else if (form === 3) {
      const angle = Math.floor(v * arms) * TAU / arms + radius * winding + phase + .60 * spread;
      x = radius * Math.cos(angle);
      y = radius * Math.sin(angle) * tilt;
    } else {
      // Fragments along a curved veil. A few lights lie clear of the dust.
      x = 1.82 * u - .91;
      y = (.64 + .57 * bend) * (x * x - .31)
        + .12 * Math.sin(x * 5 + phase) + spread * (.16 + .33 * v);
    }
    const norm = Math.max(1, Math.hypot(x, y));
    star.x = x / norm;
    star.y = y / norm;
    star.depth = scatter(key + 5) - .5;
  }
  return {
    night, angle: (roll(659) - .5) * 2.15, scale: .88 + .21 * roll(859),
    side: galaxyPose[0] < .5 ? 1 : -1, height: .295 + roll(29) * .16,
    offset: .085 + .135 * roll(419),
  };
}

export function drawLibrary(ctx, width, height, world, motion, visibility) {
  if (!stars.length || visibility < .01) return;
  if (chart?.night !== world.celestial.nightIndex) chart = nightChart(world.celestial);
  const t = world.seconds, size = Math.min(width * .245, height * .184) * chart.scale;
  const unit = Math.max(.67, Math.min(1.65, Math.sqrt(size / 166)));
  const turn = world.galaxyAngle * motion;
  const offset = Math.min(width * chart.offset, .425 * width - 1.12 * size);
  const cx = width * (.5 + turn * .073) + chart.side * offset;
  const cy = height * (chart.height - turn * .082);
  const angle = chart.angle + turn * .77 + Math.sin(t * .002) * .19 * motion;
  const c = Math.cos(angle) * size, s = Math.sin(angle) * size;
  const shear = Math.sin(t * .019) * .27 * motion;
  const tilt = Math.cos(t * .013) * .16 * motion;
  const reveal = smooth(0, 3600, performance.now() - received);
  const clarity = visibility * reveal * (1 - world.moonlight * .68)
    * (1 - world.rings.uniform[0] * .83) * (1 - world.comet.veil * .81);
  const exposure = Math.min(1, (38 / stars.length) ** .46);
  if (clarity < .003) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const star of stars) {
    const px = star.x + shear * star.depth * star.y;
    const py = star.y + tilt * star.depth * star.x;
    const x = cx + px * c - py * s, y = cy + px * s + py * c;
    const opacity = (1 - cloudAt(x / width, 1 - y / height, width / height, world)) ** 2;
    const light = clarity * opacity * star.light * exposure * ringTransmission(x, y, width, height, world.rings);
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
