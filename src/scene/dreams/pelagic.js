import { smooth, SEA_LEVEL } from '../../world/time.js?v=reverie-22';
import { lunarOrbit } from './tides.js?v=reverie-1';

const TAU = Math.PI * 2;
function random(i) {
  let n = Math.imul(i ^ 51739, 0x45d9f3b);
  n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}

function glow(ctx, x, y, radius, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, 'transparent');
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function polygon(ctx, color, points) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

// A broken slab of rock with the same dark fir silhouettes as the campsite.
// Flip it about the horizon to reveal the coast on the far side of the sea.
function island(ctx, x, y, size, seed, inverted, lift) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, inverted ? -size : size);
  const edge = [[-.51, .01], [-.43, -.012], [-.30, -.028], [-.18, -.026],
    [-.09, -.056], [.10, -.044], [.16, -.01], [.28, .002], [.43, .012], [.49, .029]];
  const cliff = [[.40, .061], [.33, .058], [.21, .14], [.17, .12],
    [.06, .30], [.032, .21], [-.02, .235], [-.11, .14], [-.22, .16], [-.27, .09], [-.41, .07]];
  const stone = ctx.createLinearGradient(0, -.04, 0, .31);
  stone.addColorStop(0, '#162642');
  stone.addColorStop(.34, '#080f24');
  stone.addColorStop(1, '#1b2040');
  polygon(ctx, stone, [...edge, ...cliff]);
  polygon(ctx, '#223550', [edge[3], edge[4], edge[5], edge[7], [.04,.022], [-.35,.008]]);
  polygon(ctx, '#101533', [edge[0], [-.31, .023], cliff[9]]);
  polygon(ctx, '#25355a', [edge[8], edge[9], cliff[0], cliff[1], cliff[2]]);
  polygon(ctx, '#192946', [[.15, .035], cliff[3], cliff[4]]);
  polygon(ctx, '#060e1e', [[-.12, .04], [.067, .07], cliff[5], cliff[6]]);
  for (let i = 0; i < 39; i++) {
    const n = seed + i * 29;
    const px = -.44 + random(n) * .75;
    const py = -.046 * Math.exp(-((px + .03) ** 2) * 17) + .013;
    const h = (.019 + random(n + 2) ** 3 * .13) * (.45 + .55 * Math.cos(px * 5));
    const r = .21 * h;
    polygon(ctx, i % 3 ? '#0e2030' : '#14293a', [[px - r, py], [px - r * .4, py - h * .42],
      [px - r * .73, py - h * .35], [px, py - h], [px + r, py]]);
  }
  // A few lights and loosened pieces of basalt retain the scale of the coast.
  glow(ctx, .113, -.054, .058, 'rgba(255,181,99,.72)');
  ctx.fillStyle = '#ffe1a5';
  ctx.fillRect(.108, -.061, .012, .01);
  for (let i = 0; i < 9; i++) {
    const px = random(seed + i + 107) * .74 - .37;
    const py = .11 + .14 * random(seed + i + 210) + lift * .05;
    const r = .006 + .012 * random(i + 36);
    polygon(ctx, '#121632', [[px - r, py], [px + r, py - r * .5], [px, py + r * 1.7]]);
  }
  ctx.restore();
}

function waterStars(ctx, width, height, dream, inverted) {
  const count = Math.min(2750, Math.floor(width * height / (inverted ? 2100 : 480)) + 180);
  const scale = Math.min(1.3, Math.max(.65, width / 1350));
  const clock = dream.age;
  const opacity = ctx.globalAlpha;
  for (let i = 0; i < count; i++) {
    const n = i * 13 + dream.night;
    const depth = random(n + 2);
    const x = random(n + 1) * width + Math.sin(clock * .15 + i) * 2;
    const y = height * (inverted ? 1 - SEA_LEVEL * depth : depth);
    const pulse = .74 + .26 * Math.cos(clock * .64 + i);
    const r = (.42 + 1.32 * random(n + 3) ** 6) * scale;
    ctx.globalAlpha = opacity * pulse * (.22 + .72 * random(n + 4));
    ctx.fillStyle = i % 5 === 0 ? '#ffd49f' : '#b5e5fc';
    ctx.fillRect(x, y, r, r);
    if (i % 61 === 0) {
      glow(ctx, x, y, r * 7, 'rgba(162,217,255,.66)');
      ctx.fillStyle = '#fff8e3';
      ctx.fillRect(x - 2.35 * r, y, r * 5, .55);
      ctx.fillRect(x, y - 2.35 * r, .55, r * 5);
    }
  }
  ctx.globalAlpha = opacity;
}

// Articulated fins and slower turns at the head give the school a sense of
// depth. The second shoal arcs away into the distance.
function shoal(ctx, width, height, dream, far) {
  const p = dream.progress;
  const length = Math.min(width, height);
  const count = far ? 18 : 33;
  const time = dream.age;
  const start = far ? -.14 + p * 1.47 : -.19 + p * 1.79;
  const facing = far ? 1 : -1;
  for (let i = 0; i < count; i++) {
    const n = 31 * i + (far ? 407 : 289);
    const depth = random(n + 2);
    const s = start + (random(n) - .5) * .37 + .018 * Math.sin(i + time * .14);
    if (s < -.08 || s > 1.08) continue;
    const angle = s * 4.8 - .5;
    const y = far ? .22 - .074 * Math.sin(angle) : .67 - .205 * Math.sin(angle);
    const offset = (random(n + 3) + depth - 1) * .16 + .011 * Math.sin(time * .5 + i);
    const x = (far ? s : 1 - s) * width;
    const size = length * (.009 + depth ** 2 * .023) * (far ? .52 : 1);
    const turn = Math.atan2(-(far ? .355 : .984) * Math.cos(angle) * height, width);
    const tail = Math.sin(time * (2.3 + random(n + 5)) + i) * .19;
    ctx.save();
    ctx.translate(x, (y + offset) * height);
    ctx.scale(facing * size, size);
    ctx.rotate(turn + .075 * Math.sin(time * .96 + i));
    ctx.globalAlpha *= .46 + .51 * depth;
    glow(ctx, 0, 0, 1.15, i % 6 === 0 ? 'rgba(255,187,98,.35)' : 'rgba(83,195,255,.32)');
    const color = i % 6 === 0 ? '#ffd299' : '#8ae1fa';
    polygon(ctx, color, [[-.28,0],[-.65,tail - .17],[-.56,tail],[-.65,tail + .17]]);
    ctx.beginPath();
    ctx.moveTo(-.43, tail * .47);
    ctx.bezierCurveTo(-.16, -.12, .2, -.245, .48, 0);
    ctx.bezierCurveTo(.18, .18, -.08, .12, -.43, tail * .47);
    ctx.fillStyle = color;
    ctx.fill();
    polygon(ctx, '#dcfbff', [[-.32,tail * .28],[.02,-.106],[.30,-.074],[.43,0],[.1,-.052]]);
    ctx.restore();
  }
}

function risingStar(ctx, width, height, dream) {
  const t = (dream.progress - .34) / .23;
  if (t <= 0 || t >= 1) return;
  const x = width * (.53 - .21 * t);
  const y = height * (.96 - .82 * t * t);
  const tail = height * (.03 + t * .11);
  const angle = Math.atan2(height * 1.64 * t, width * .21);
  const dx = Math.cos(angle) * tail, dy = Math.sin(angle) * tail;
  ctx.save();
  ctx.globalAlpha *= Math.sin(t * Math.PI) ** .55;
  const trail = ctx.createLinearGradient(x, y, x + dx, y + dy);
  trail.addColorStop(0, '#fff3cc');
  trail.addColorStop(.23, 'rgba(109,229,255,.71)');
  trail.addColorStop(1, 'rgba(66,142,254,0)');
  ctx.strokeStyle = trail;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + dx, y + dy);
  ctx.stroke();
  glow(ctx, x, y, 18, 'rgba(102,213,255,.84)');
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath();
  ctx.arc(x, y, 1.75, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawPelagic(ctx, width, height, dream, motion) {
  const inverted = dream.kind === 'mirror';
  const unit = Math.min(width, height);
  const lift = Math.sin(dream.age * .139 + dream.seed * TAU);
  const horizon = height * (1 - SEA_LEVEL);
  ctx.save();
  ctx.globalAlpha *= dream.strength;
  if (inverted) {
    const mx = width * (.5 + lunarOrbit.x - dream.age * lunarOrbit.dx);
    const my = height * (1 - lunarOrbit.y + dream.age * lunarOrbit.dy);
    const radius = Math.min(width * lunarOrbit.rx, height * lunarOrbit.ry);
    ctx.beginPath();
    ctx.rect(0, horizon, width, height - horizon);
    ctx.moveTo(mx + radius, my);
    ctx.arc(mx, my, radius, 0, TAU);
    ctx.clip('evenodd');
    waterStars(ctx, width, height, dream, true);
    island(ctx, width * .81, horizon + height * .049 + lift * 2, unit * .141, 27, true, lift);
    island(ctx, width * .415, horizon + height * .031 + lift * 1.5, unit * .098, 5, true, lift);
  } else {
    waterStars(ctx, width, height, dream, false);
    const rise = smooth(0, .29, dream.progress) * (1 - smooth(.73, 1, dream.progress));
    const altitude = height * rise;
    island(ctx, width * .79, horizon - altitude * .172 + lift * 6, unit * .156, 19, false, lift);
    island(ctx, width * .45, horizon - altitude * .082 - lift * 4, unit * .079, 77, false, lift);
    island(ctx, width * .90, horizon - altitude * .254 - lift * 6, unit * .068, 32, false, lift);
    ctx.globalAlpha *= motion;
    shoal(ctx, width, height, dream, true);
    shoal(ctx, width, height, dream, false);
  }
  ctx.restore();
  if (inverted && motion > .5) risingStar(ctx, width, height, dream);
}
