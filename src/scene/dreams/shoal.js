import { DAY_SECONDS, SEA_LEVEL, smooth } from '../../world/time.js?v=reverie-23';
import { foregroundFrame, shoreComposition } from '../geometry/shore.js?v=reverie-8';
import { tidalRockLayout } from '../tidal-secrets.js?v=reverie-3';
import { sampleSea } from '../sea-state.js?v=reverie-1';

const TAU = 2 * Math.PI;
const mix = (a, b, t) => a + (b - a) * t;

function random(i) {
  let n = Math.imul(i ^ 39181, 0x45d9f3b);
  n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}

export function shoalStrength(world) {
  const night = Math.round(world.seconds / DAY_SECONDS);
  const t = world.seconds - night * DAY_SECONDS;
  if (Math.abs(t) >= 35 || !world.night || random(night) > .62) return 0;
  const dark = (1 - smooth(.015, .14, world.moonlight))
    * (1 - smooth(.035, .27, world.moon[3]));
  const quiet = (1 - smooth(.02, .19, world.rain)) * (1 - smooth(.23, .61, world.fog))
    * (1 - .55 * smooth(.55, .88, world.wind));
  const dream = world.dream;
  const other = dream && dream.kind !== 'still' ? dream.strength : 0;
  return world.night * dark * quiet * (1 - smooth(0, .46, other))
    * smooth(-35, -22, t) * (1 - smooth(19, 35, t));
}

// The two reaches of the current are a single continuous hairpin. Its narrow
// end turns around the outermost basalt tooth, even when it is submerged.
function current(sea, u, t, lane, drift) {
  const { turnX, turnY, bend, span, horizon, depth, scale, seed, shadow, passage } = sea;
  const distance = Math.sqrt(u * u + bend * bend);
  const side = u / distance;
  const x = turnX + (distance - bend) * span;
  const open = smooth(0, .34, Math.abs(u));
  const near = .5 + .5 * side;
  const curl = Math.sin(u * 10 - t * .16 + seed);
  const meander = .5 + .179 * side + (.087 + .044 * near) * curl
    + .041 * Math.sin(u * 17 + t * .31);
  const fork = smooth(.12, .34, u) * (1 - smooth(.4, .78, u));
  const branch = lane > 0 ? 1 : -1;
  const width = mix(6 * scale, depth * (.056 + .048 * near), open);
  let y = mix(turnY + side * 18 * scale, horizon + meander * depth, open)
    + width * (lane * (1 + .29 * curl) + .16 * drift + branch * fork * (.62 + .36 * curl));

  // The pressure front travels ahead of the animal. Surprised fish peel
  // away in different directions, then close the long gap behind its tail.
  const q = (x - shadow) / span;
  const startle = passage * smooth(-.43, -.18, q) * (1 - smooth(.07, .6, q)) * open;
  const scatter = startle * (.74 + .26 * drift);
  const edge = horizon + depth * (.593 - .14 * q + branch * (.189 + .09 * Math.abs(lane)));
  y += startle * (edge - y) + depth * scatter * (.09 * drift - .075 * (1 - near));
  return { x, y, near, scatter };
}

function bloom(ctx, color, x, y, rx, ry, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

function light(ctx, core, rim) {
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, core);
  gradient.addColorStop(.46, rim);
  gradient.addColorStop(1, 'transparent');
  return gradient;
}

// Just the loss of scattered light through a great depth of water. Several
// soft, offset contours leave the extremities almost impossible to follow.
function drawShadow(ctx, sea, t, alpha, blue) {
  const { shadow, horizon, depth, span, passage } = sea;
  if (passage < .001) return;
  ctx.save();
  ctx.translate(shadow, horizon + depth * .593);
  ctx.scale(span, depth);
  ctx.transform(1, -.14, 0, 1, 0, 0);
  // A dim, deeper veil remains in the gap as the surface shoal parts.
  bloom(ctx, blue, -.04, 0, .62, .48, alpha * passage * .46);
  ctx.fillStyle = '#010816';
  const sweep = .108 * Math.sin(.67 * t);
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.scale(.88 + .038 * i, .66 + .11 * i);
    ctx.globalAlpha = alpha * passage * .17;
    ctx.beginPath();
    ctx.moveTo(-.296, 0);
    ctx.bezierCurveTo(-.265, -.132, -.136, -.189, -.023, -.132);
    ctx.quadraticCurveTo(.051, -.24, .164, -.265);
    ctx.quadraticCurveTo(.083, -.182, .068, -.087);
    ctx.bezierCurveTo(.20, -.026, .26, sweep - .079, .37, sweep);
    ctx.bezierCurveTo(.26, sweep + .04, .19, .057, .057, .103);
    ctx.quadraticCurveTo(.103, .215, .165, .23);
    ctx.quadraticCurveTo(.025, .227, -.055, .139);
    ctx.bezierCurveTo(-.186, .169, -.274, .106, -.296, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function minnow(ctx, x, y, size, angle, beat, opacity, flash) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  const tail = .145 * beat;
  ctx.globalAlpha = opacity;
  ctx.fillStyle = flash > .65 ? '#b9f5ff' : '#54d7ff';
  ctx.beginPath();
  ctx.moveTo(.52, 0);
  ctx.quadraticCurveTo(.29, -.201, -.30, tail * .36 - .026);
  ctx.lineTo(-.58, tail - .138);
  ctx.lineTo(-.49, tail);
  ctx.lineTo(-.58, tail + .138);
  ctx.lineTo(-.30, tail * .36 + .026);
  ctx.quadraticCurveTo(.26, .192, .52, 0);
  ctx.fill();
  if (size > 5) {
    ctx.globalAlpha = opacity * (.33 + .66 * flash);
    ctx.fillStyle = '#e1ffff';
    ctx.beginPath();
    ctx.moveTo(-.24, tail * .32);
    ctx.quadraticCurveTo(.19, -.17, .47, -.008);
    ctx.quadraticCurveTo(.19, -.059, -.24, tail * .32);
    ctx.fill();
  }
  ctx.restore();
}

export function drawShoal(ctx, width, height, world, motion = 1) {
  const alpha = ctx.globalAlpha * shoalStrength(world);
  if (alpha < .002 || width <= 0 || height <= 0) return;
  const night = Math.round(world.seconds / DAY_SECONDS);
  const age = world.seconds - night * DAY_SECONDS;
  const t = age * motion;
  const frame = foregroundFrame(width, height);
  const { scale } = frame;
  const rock = tidalRockLayout(shoreComposition, world.tide)[2];
  const turnX = frame.x + (rock.x - 2.1 * rock.radius) * scale;
  const turnY = frame.y + (rock.base - .53 * rock.height) * scale;
  const depth = SEA_LEVEL * height, horizon = height - depth;
  const span = width - turnX, seed = random(night + 531) * TAU;
  const sea = { turnX, turnY, bend: 29 * scale / span, span, horizon, depth, scale, seed,
    shadow: turnX + span * (.52 - (t - 5) * .056),
    passage: smooth(-6, 2, t) * (1 - smooth(9, 16, t)) * smooth(.4, 1, motion) };
  const blue = light(ctx, '#1164e8', '#0439be66');
  const cyan = light(ctx, '#4edfff', '#117aff52');
  const unit = Math.min(1.7, Math.max(.61, Math.sqrt(scale)));
  const count = Math.min(1080, Math.ceil(825 * scale / unit));
  const reveal = smooth(-25, -10, age) * (1 - smooth(21, 33, age));

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizon, width, depth);
  ctx.clip();
  // Deep light comes into focus before silver backs appear at the surface.
  for (let i = 0; i < 84; i++) {
    const u = (i + random(131 * i)) / 84 * 2.25 - 1.125;
    const drift = Math.sin(i * 4 + .26 * t);
    const { x, y, near } = current(sea, u, t, random(i + 334) * 1.6 - .8, drift);
    const radius = (.075 + .056 * near) * span * (1.42 - .42 * reveal);
    const pulse = .75 + .25 * Math.sin(u * 14 - t * .49);
    const opacity = alpha * pulse * (.18 + .13 * near);
    bloom(ctx, blue, x, y, radius, Math.min(y - horizon, depth * (.21 + .16 * near)), opacity);
  }
  drawShadow(ctx, sea, t, alpha, blue);

  const speed = .032;
  for (let i = 0; i < count; i++) {
    const n = 17 * i + night * 31;
    const phase = random(n + 1) * TAU;
    const travel = random(n) * 2.26 + t * speed + .012 * Math.sin(t * .52 + phase);
    const u = (travel + 2.26) % 2.26 - 1.13;
    const lane = random(n + 2) + random(n + 3) + random(n + 4) - 1.5;
    const drift = Math.sin(t * .83 + phase);
    const { x, y, near, scatter } = current(sea, u, t, lane, drift);
    if (x > width + 22 || y <= horizon || y >= height) continue;
    const wave = sampleSea(world, x, y, width, height, motion);
    const sy = y - wave.height * unit * (1.4 + 1.8 * near);
    const flash = (.5 + .5 * Math.sin(phase + t * 1.74 + 3.4 * wave.slope)) ** 2;
    const pulse = .74 + .26 * Math.cos(20 * u - t * .48 + seed + lane);
    const glint = alpha * pulse * (.54 + .46 * random(n + 5)) * (1 - .51 * wave.crest)
      * smooth(.03, .2, (sy - horizon) / depth);
    if (glint * reveal < .006) continue;
    const size = unit * (.48 + .52 * near) * (4.7 + 9.3 * random(n + 6) ** 2);
    bloom(ctx, cyan, x, sy, size * 2.12, size * 1.16, glint * (.23 + .45 * flash) * reveal);
    const next = current(sea, u + .0032, t + .1, lane, Math.sin((t + .1) * .83 + phase));
    const heading = Math.atan2(next.y - y, next.x - x) + (.076 + .28 * scatter) * drift;
    const beat = Math.sin(t * (5.5 + random(n + 7) * 3) + phase);
    minnow(ctx, x, sy, size, heading, beat, glint * reveal * (.61 + .39 * flash), flash);
  }
  ctx.restore();
}
