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

// The spine flexes before the tail follows. The same pose guides the fish
// and the shadow, even when the window is much wider than the water is deep.
function passageAt(sea, t, motion) {
  const { turnX, span, horizon, depth } = sea;
  const phase = (t - 5) * .32;
  const beat = .81 * t;
  return {
    strength: smooth(-6, 2, t) * (1 - smooth(9, 16, t)) * smooth(.4, 1, motion),
    x: turnX + span * (.52 - (t - 5) * .056),
    y: horizon + depth * (.55 + .028 * Math.sin(phase)),
    length: Math.min(span, 4.8 * depth),
    girth: Math.min(depth, .34 * span),
    pitch: -.15 * Math.cos(phase),
    bend: .047 * Math.sin(beat),
    tail: .105 * Math.sin(beat - .93),
    tips: .13 * Math.sin(beat - 1.54),
  };
}

// Each lane takes a slightly different radius around the outer basalt tooth.
function current(sea, u, t, lane, drift) {
  const { turnX, turnY, bend, span, horizon, depth, scale, seed, shadow } = sea;
  const distance = Math.sqrt(u * u + bend * bend);
  const side = u / distance;
  const open = smooth(0, .34, Math.abs(u));
  const x = turnX + (distance - bend) * span - scale * (1 - open) * (13 * lane + 5 * drift);
  const near = .5 + .5 * side;
  const curl = Math.sin(u * 10 - t * .16 + seed);
  const meander = .5 + .179 * side + (.087 + .044 * near) * curl
    + .041 * Math.sin(u * 17 + t * .31);
  const fork = smooth(.12, .34, u) * (1 - smooth(.4, .78, u));
  const branch = lane / (.19 + Math.abs(lane));
  const width = mix(10 * scale, depth * (.078 + .042 * near), open);
  let y = mix(turnY + side * 18 * scale, horizon + meander * depth, open)
    + width * (lane * (1 + .29 * curl) + .24 * drift + branch * fork * (.54 + .34 * curl));

  // The two schools keep to opposite flanks. The pressure wave reaches
  // the inner lanes first and disperses gradually behind the flukes.
  let scatter = 0;
  if (shadow.strength > 0) {
    const q = (x - shadow.x) / shadow.length;
    const delay = .055 * Math.abs(lane) - .024 * drift;
    const startle = shadow.strength * open * smooth(-.48 + delay, -.24 + delay, q)
      * (1 - smooth(.32 - delay, .68 - delay, q));
    const shoulders = smooth(-.36, -.14, q) * (1 - smooth(.01, .24, q));
    const wake = smooth(.07, .31, q);
    const clearance = .13 + .092 * shoulders + .066 * wake + .086 * Math.abs(lane);
    const spine = shadow.pitch * q + mix(shadow.bend * smooth(0, .15, q), shadow.tail, wake);
    const edge = shadow.y + shadow.girth * (spine + side * clearance + .063 * drift + .055 * lane);
    y = mix(y, edge, startle * (.94 - .09 * Math.abs(lane)));
    scatter = startle * (.74 + .26 * drift);
  }
  return { x, y, near, scatter, open };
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
function drawShadow(ctx, shadow, t, alpha, blue) {
  const { x, y, length, girth, pitch, bend, tail, tips, strength } = shadow;
  if (strength < .001) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(length, girth);
  ctx.transform(1, pitch, 0, 1, 0, 0);
  // Light suspended in the disturbed water reveals a blunt snout, long
  // swept fins and the narrow wrist of the tail, with no outline.
  bloom(ctx, blue, -.045, 0, .58, .46, alpha * strength * .53);
  bloom(ctx, blue, -.22, 0, .25, .32, alpha * strength * .39);
  bloom(ctx, blue, .27, tail, .23, .31, alpha * strength * .46);
  ctx.fillStyle = '#010816';
  const bank = .032 * Math.sin(.54 * t);
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.scale(.943 + .016 * i, .74 + .08 * i);
    ctx.globalAlpha = alpha * strength * .19;
    ctx.beginPath();
    ctx.moveTo(-.298, 0);
    ctx.bezierCurveTo(-.298, -.086, -.204, -.154, -.104, -.134);
    ctx.bezierCurveTo(-.058, -.159, -.033, -.272, .078, -.294 + bank);
    ctx.quadraticCurveTo(.015, -.217 + bank, .008, -.105);
    ctx.bezierCurveTo(.092, -.069, .12, bend - .05, .167, bend - .045);
    ctx.bezierCurveTo(.216, bend - .04, .242, tail - .02, .274, tail - .022);
    ctx.bezierCurveTo(.304, tail - .059, .303, tips - .149, .38, tips - .17);
    ctx.quadraticCurveTo(.336, tips - .072, .328, tips);
    ctx.quadraticCurveTo(.336, tips + .072, .38, tips + .17);
    ctx.bezierCurveTo(.303, tips + .149, .304, tail + .059, .274, tail + .022);
    ctx.bezierCurveTo(.242, tail + .02, .216, bend + .04, .167, bend + .045);
    ctx.bezierCurveTo(.12, bend + .05, .092, .071, .008, .105);
    ctx.quadraticCurveTo(.019, .217 + bank, .089, .295 + bank);
    ctx.bezierCurveTo(-.03, .274, -.058, .163, -.104, .134);
    ctx.bezierCurveTo(-.204, .153, -.298, .086, -.298, 0);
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
  const sea = { turnX, turnY, bend: 29 * scale / span, span, horizon, depth, scale, seed };
  sea.shadow = passageAt(sea, t, motion);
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
    const { x, y, near, open } = current(sea, u, t, random(i + 334) * 1.6 - .8, drift);
    if (y <= horizon) continue;
    const radius = (.075 + .056 * near) * span * (1.42 - .42 * reveal);
    const pulse = .75 + .25 * Math.sin(u * 14 - t * .49);
    const opacity = alpha * pulse * (.14 + .11 * near) * (.65 + .35 * open);
    bloom(ctx, blue, x, y, radius, Math.min(y - horizon, depth * (.21 + .16 * near)), opacity);
  }
  drawShadow(ctx, sea.shadow, t, alpha, blue);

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
