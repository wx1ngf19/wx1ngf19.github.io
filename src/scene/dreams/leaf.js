import { SEA_LEVEL, smooth } from '../../world/time.js?v=reverie-22';
import { shoreGeometry } from '../geometry/shore.js?v=reverie-8';

const TAU = Math.PI * 2;
const IMPACT = 14;
const mix = (a, b, t) => a + (b - a) * t;

function flight(shore, seed) {
  const { width, height } = shore;
  const pine = shore.trees.find(tree => !tree.distant && tree.x > 0 && tree.x > shore.fire.x * .32);
  const launchX = pine.x + pine.height * .064;
  const launchY = pine.base - pine.height * .84;
  const crestX = width * (.34 + seed * .075);
  const crestY = height * (.29 + seed * .09);
  const landingX = width * (.61 + seed * .078);
  const landingY = height * (.85 + seed * .022);
  const reach = Math.min(width * .081, height * .11);
  return age => {
    if (age <= 4) {
      const lift = smooth(0, 4, age);
      const curl = Math.sin(lift * TAU);
      return [mix(launchX, crestX, lift) + reach * .48 * curl,
        mix(launchY, crestY, lift) + height * .04 * curl];
    }
    const t = Math.min(1, (age - 4) / (IMPACT - 4));
    const swing = t * TAU * 2.45 + seed * TAU;
    const drift = Math.sin(t * Math.PI) ** 2;
    return [mix(crestX, landingX, t * t * (3 - 2 * t)) + reach * drift * Math.sin(swing),
      mix(crestY, landingY, t * t * (2 - t)) + height * .019 * drift * Math.cos(2 * swing)];
  };
}

function halo(ctx, x, y, radius, opacity) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, `rgba(255,191,82,${opacity})`);
  glow.addColorStop(1, 'rgba(255,136,35,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function leaf(ctx, x, y, scale, age, seed) {
  const phase = Math.min(age, IMPACT) * 1.83 + seed * TAU;
  const settle = smooth(IMPACT - .25, IMPACT + .35, age);
  const pitch = Math.sin(phase * .66) * .63;
  const roll = phase + Math.sin(phase * .82) * .51;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale * (1 - settle * .83));
  ctx.rotate((.7 * Math.cos(phase * .61) - .35) * (1 - settle));
  halo(ctx, 0, 0, 29, .15);
  ctx.strokeStyle = '#ffd78d';
  ctx.lineWidth = .85;
  ctx.beginPath();
  ctx.moveTo(-15, 1.5);
  ctx.quadraticCurveTo(-11, -.1, -7, 0);
  ctx.stroke();
  // The two halves fold independently about a common vein. Projecting their
  // raised edges into the view preserves a sliver of light even edge-on.
  const near = Math.sin(roll) < 0 ? -1 : 1;
  for (const side of [-near, near]) {
    const fold = roll + side * .34;
    const tilt = Math.cos(fold);
    ctx.save();
    ctx.transform(Math.cos(pitch), 0, side * Math.sin(fold) * Math.sin(pitch), side * tilt, 0, 0);
    const amber = ctx.createLinearGradient(-9, 0, 12, 3);
    amber.addColorStop(0, '#bd5720');
    amber.addColorStop(.48, side * tilt > 0 ? '#ff9a31' : '#ffc95d');
    amber.addColorStop(1, '#fff2b2');
    ctx.fillStyle = amber;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.bezierCurveTo(-7, 7.8, -.5, 6.8, 3.5, 4.9);
    ctx.quadraticCurveTo(3, 4.9, 2, 4.2);
    ctx.quadraticCurveTo(6.3, 4.3, 11.8, 0);
    ctx.fill();
    ctx.beginPath();
    for (let i = -1; i <= 1; i++) {
      ctx.moveTo(i * 4 - 2, 0);
      ctx.quadraticCurveTo(i * 4 - 1, 2.5 - i * .7, i * 4 + 2, 4 - i);
    }
    ctx.lineWidth = .42;
    ctx.strokeStyle = 'rgba(255,248,190,.66)';
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(-10 * Math.cos(pitch), 0);
  ctx.lineTo(11.8 * Math.cos(pitch), 0);
  ctx.stroke();
  ctx.restore();
}

function rings(ctx, shore, x, y, elapsed, scale) {
  const { width, height, points } = shore;
  const horizon = height * (1 - SEA_LEVEL);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  for (const point of points) ctx.lineTo(...point);
  ctx.lineTo(width, height);
  ctx.lineTo(width, horizon);
  ctx.closePath();
  ctx.clip();
  ctx.globalCompositeOperation = 'screen';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, .25);
  halo(ctx, 0, 0, (36 + elapsed * 55) * scale, .48 * Math.exp(-elapsed * 1.4));
  ctx.restore();
  for (let i = 0; i < 4; i++) {
    const t = (elapsed - i * .48) / 6.4;
    if (t <= 0 || t >= 1) continue;
    const radius = width * .72 * t * (1.72 - .72 * t);
    const depth = radius * Math.min(.28, .3 * height / width);
    const strength = (1 - t) ** 1.8 * (.8 - i * .12);
    const color = ctx.createLinearGradient(x - radius, y, x + radius, y);
    color.addColorStop(0, 'rgba(161,221,232,.33)');
    color.addColorStop(.36, 'rgba(252,218,145,.85)');
    color.addColorStop(.65, 'rgba(255,247,195,.85)');
    color.addColorStop(1, 'rgba(134,209,236,.39)');
    ctx.beginPath();
    ctx.ellipse(x, y, radius, depth, 0, 0, TAU);
    ctx.strokeStyle = color;
    ctx.globalAlpha = strength * .24;
    ctx.lineWidth = 4 * scale;
    ctx.stroke();
    ctx.globalAlpha = strength;
    ctx.lineWidth = scale;
    ctx.stroke();
  }
  ctx.restore();
}

function starlight(ctx, width, height, elapsed, seed, x, y, scale) {
  const radius = Math.hypot(width, height);
  ctx.save();
  ctx.fillStyle = '#fff4bf';
  for (let i = 0; i < 175; i++) {
    const sx = ((i * .618034 + seed) % 1) * width;
    const sy = ((i * .414214 + seed) % 1) * height * .7;
    const delay = Math.hypot(sx - x, sy - y) / radius * 7;
    const pulse = Math.max(0, 1 - Math.abs(elapsed - delay) / .53);
    if (!pulse) continue;
    ctx.globalAlpha = pulse ** 2 * .65;
    const r = (.8 + .4 * Math.cos(i * 17)) * scale;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, TAU);
    ctx.fill();
    if (i % 5 === 0) {
      ctx.fillRect(sx - r * 3, sy - .3, r * 6, .6);
      ctx.fillRect(sx - .3, sy - r * 3, .6, r * 6);
    }
  }
  ctx.restore();
}

export function drawLeaf(ctx, width, height, world, dream) {
  const { age, seed, strength } = dream;
  if (age >= 22 || strength <= 0) return;
  const shore = shoreGeometry(width, height);
  const position = flight(shore, seed);
  const [x, y] = position(age);
  const scale = Math.max(.69, Math.min(1.32, width / 950, height / 705));
  const elapsed = age - IMPACT;
  if (elapsed >= 0) {
    rings(ctx, shore, x, y, elapsed, scale);
    starlight(ctx, width, height, elapsed, seed, x, y, scale);
  }
  if (elapsed > 1.6) return;
  ctx.save();
  const opacity = Math.sqrt(strength) * (1 - smooth(.15, 1.6, elapsed));
  ctx.fillStyle = '#ffdb8a';
  for (let i = 1; i <= 23; i++) {
    const delay = i * .065;
    if (age < delay || elapsed > delay) continue;
    const [tx, ty] = position(age - delay);
    ctx.globalAlpha = opacity * (1 - i / 24) ** 2 * .67;
    ctx.beginPath();
    ctx.arc(tx + Math.sin(i * 2.4) * delay * 5, ty + delay * 3,
      (.9 + Math.cos(i) * .4) * scale, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = opacity;
  leaf(ctx, x, y, scale, age, seed);
  ctx.restore();
}
