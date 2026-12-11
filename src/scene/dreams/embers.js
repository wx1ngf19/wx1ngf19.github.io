import { shoreGeometry } from '../geometry/shore.js?v=reverie-8';
import { sampleWind, smooth } from '../../world/time.js?v=reverie-22';

const TAU = Math.PI * 2;
const mix = (a, b, weight) => a + (b - a) * weight;
const grains = ['#c9e7ff', '#d6ecff', '#e2f0ff', '#ebf3fb', '#f4f3ef', '#ffeed0', '#ffe7b6', '#ffde9d', '#ffd293'];
const palette = [
  ['#577fc6', '#bb5f4f'], ['#a987c1', '#df8158'], ['#6dbfcb', '#ffb66b'],
  ['#c5e2ee', '#ffe2ab'], ['#06101e', '#150f1b'],
];

// A little turbulent dust plate, reused at several scales. Its dark version
// obscures the luminous clouds underneath, leaving a broken dust lane.
function dustPlates(random) {
  const size = 128;
  const density = new Float32Array(size * size);
  for (let scale = 32; scale >= 1; scale /= 2) {
    const stride = size / scale + 1;
    const field = Float32Array.from({ length: stride ** 2 }, () => random() - .5);
    for (let y = 0; y < size; y++) {
      const row = Math.floor(y / scale) * stride;
      const fy = smooth(0, 1, (y % scale) / scale);
      for (let x = 0; x < size; x++) {
        const i = row + Math.floor(x / scale);
        const fx = smooth(0, 1, (x % scale) / scale);
        const a = mix(field[i], field[i + 1], fx);
        const b = mix(field[i + stride], field[i + stride + 1], fx);
        density[y * size + x] += mix(a, b, fy) * scale ** .25;
      }
    }
  }
  const mask = document.createElement('canvas');
  mask.width = mask.height = size;
  const ctx = mask.getContext('2d');
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < density.length; i++) {
    const x = (i % size) / size - .5, y = Math.floor(i / size) / size - .5;
    const edge = Math.max(0, 1 - (x * x + y * y) * 4);
    image.data[i * 4 + 3] = 255 * edge ** 3 * (.46 + .43 * density[i]);
  }
  ctx.putImageData(image, 0, 0);
  return palette.map(pair => pair.map(color => {
    const plate = document.createElement('canvas');
    plate.width = plate.height = size;
    const tint = plate.getContext('2d');
    tint.drawImage(mask, 0, 0);
    tint.globalCompositeOperation = 'source-in';
    tint.fillStyle = color;
    tint.fillRect(0, 0, size, size);
    return plate;
  }));
}

let field;
function makeField(seed) {
  let state = (seed * 4294967296) >>> 0;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const spray = () => random() + random() + random() - 1.5;
  const clouds = [];
  // Broad cobalt mist, advancing knots, a twisting rift, then thin filaments.
  function layer(count, radius, scatter, opacity, tint) {
    for (let i = 0; i < count; i++) {
      clouds.push({ t: random() * 1.3, side: scatter * spray(), lane: i % 5,
        radius: radius * (.4 + random()), alpha: opacity * (.3 + random()),
        tint: tint ?? Math.floor(random() * 4) });
    }
  }
  layer(80, 1.40, .95, .21, 0);
  layer(230, .57, .72, .28);
  layer(185, .28, .13, .49, 4);
  layer(280, .16, .30, .42);
  const stars = Array.from({ length: 2150 }, (_, i) => ({
    t: random() * 1.3, side: spray() * (i % 4 ? .78 : 2.2), lane: i % 5,
    phase: random() * TAU, depth: random(), size: .35 + random() ** 4 * 1.75,
    alpha: .16 + random() ** 2 * .78, bright: random() < .016,
  }));
  const mist = document.createElement('canvas');
  return { seed, clouds, stars, mist, plates: dustPlates(random) };
}

// Every depth follows the same stream, with a little longitudinal drift.
// Its narrow end tracks the flame. Heat travels the other way, into the sky.
function stream(width, height, world, dream) {
  const { fire } = shoreGeometry(width, height);
  const { age, progress, seed } = dream;
  const wind = sampleWind(world, fire.x / width);
  const phase = seed * TAU;
  const lean = (.18 * Math.cos(world.gust[0]) + Math.sin(world.seconds * .63) * .07) * wind;
  const x0 = fire.x + fire.size * lean * 1.7;
  const y0 = fire.y - fire.size * 1.32;
  const reach = (width - x0) * (.78 + .17 * seed);
  const scale = Math.min(width * .83, height);
  const tip = .66 * (1 - smooth(.025, .38, progress)) + smooth(.72, 1, progress) * .86;
  const heat = smooth(.32, .84, progress) * 1.27;
  const shift = -.14 * smooth(.02, .48, progress) + .24 * smooth(.48, 1, progress);
  const rows = [];
  for (let i = 0; i <= 192; i++) {
    const t = i / 160;
    const bend = smooth(0, .97, t);
    const twist = Math.sin(t * 11 + phase + age * .077);
    const turbulence = Math.sin(t * 27 - age * .14) + .38 * Math.sin(t * 61 + age * .19);
    const wobble = Math.sin(t * 7 - age * .106 + phase) * .065 + .013 * turbulence;
    const spread = scale * (.008 + t * .15 + .055 * smooth(.11, .47, t))
      * (1 + .22 * twist + .10 * turbulence);
    const x = x0 + reach * bend + scale * wobble * smooth(0, .25, t)
      + wind * scale * Math.sin(world.seconds * .63 - t * 11) * .016 * smooth(0, .12, t);
    const heightFade = smooth(tip - .075, tip + .13, t) * (1 - smooth(1, 1.2, t));
    const alpha = dream.strength * heightFade * (.84 + .12 * twist + .06 * turbulence);
    rows.push({ x, spread, alpha, lane: .27 * twist + .09 * turbulence,
      warm: 1 - smooth(heat - .21, heat + .11, t) });
  }
  return { rows, shift, y0, fire, height, scale };
}

function glow(ctx, x, y, size, color, alpha) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, size);
  halo.addColorStop(0, color);
  halo.addColorStop(.22, color + '65');
  halo.addColorStop(1, color + '00');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = halo;
  ctx.fillRect(x - size, y - size, 2 * size, 2 * size);
}

function glint(ctx, x, y, size, color, alpha) {
  glow(ctx, x, y, size * 8, color, alpha * .58);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, TAU);
  ctx.fill();
  ctx.fillRect(x - size * 3, y - .25, size * 6, .5);
  ctx.fillRect(x - .25, y - size * 4, .5, size * 8);
}

// Interpolate samples so that neither a near ember nor a distant cloud jumps
// between rows as the stream gathers, flows back, and finally recedes.
function locate(item, path, shift, at) {
  const t = (item.t + shift + 1.3) % 1.3;
  if (t >= 1.2) return false;
  const index = Math.floor(t * 160), fraction = t * 160 - index;
  const a = path.rows[index], b = path.rows[index + 1];
  at.alpha = mix(a.alpha, b.alpha, fraction) * item.alpha * smooth(.025, .14, t);
  if (at.alpha < .006) return false;
  const lane = mix(a.lane, b.lane, fraction);
  const filament = item.tint === 4 ? 0 : Math.sin(t * 19 + item.lane * 1.3) * .39;
  at.spread = mix(a.spread, b.spread, fraction);
  at.x = mix(a.x, b.x, fraction) + (item.side + lane + filament) * at.spread;
  at.y = path.y0 - t * path.height;
  at.warm = mix(a.warm, b.warm, fraction);
  return true;
}

function drawMist({ mist, clouds, plates }, path, width, height) {
  const ratio = Math.min(1, 590 / width, 412 / height);
  if (mist.width !== Math.ceil(width * ratio) || mist.height !== Math.ceil(height * ratio)) {
    mist.width = Math.ceil(width * ratio);
    mist.height = Math.ceil(height * ratio);
  }
  const fog = mist.getContext('2d');
  fog.setTransform(mist.width / width, 0, 0, mist.height / height, 0, 0);
  fog.clearRect(0, 0, width, height);
  const at = {};
  for (const cloud of clouds) {
    if (!locate(cloud, path, path.shift * .52, at)) continue;
    const r = at.spread * cloud.radius;
    if (at.y + r < 0 || at.x - r > width || at.x + r < 0) continue;
    const plate = plates[cloud.tint];
    if (at.warm < 1) {
      fog.globalAlpha = at.alpha * (1 - at.warm);
      fog.drawImage(plate[0], at.x - r, at.y - r, 2 * r, 2 * r);
    }
    if (at.warm > 0) {
      fog.globalAlpha = at.alpha * at.warm;
      fog.drawImage(plate[1], at.x - r, at.y - r, 2 * r, 2 * r);
    }
  }
}

export function drawEmbers(ctx, width, height, world, dream) {
  if (dream.strength < .001) return;
  if (field?.seed !== dream.seed) field = makeField(dream.seed);
  const path = stream(width, height, world, dream);
  const { stars, mist } = field;
  const at = {};
  // The diffuse layer moves very slowly. Keep the small bright grains at full
  // frame rate and only refresh the haze when the clock crosses another tick.
  const tick = Math.floor(dream.age * 12);
  if (field.tick !== tick || field.width !== width || field.height !== height) {
    drawMist(field, path, width, height);
    field.tick = tick;
    field.width = width;
    field.height = height;
  }
  ctx.save();
  ctx.drawImage(mist, 0, 0, width, height);
  const size = Math.max(.62, Math.min(1.25, path.scale / 900));
  const count = Math.min(stars.length, Math.round(600 + width * height / 1180));
  for (let i = 0; i < count; i++) {
    const star = stars[i];
    if (!locate(star, path, path.shift * (.67 + star.depth * .65), at)) continue;
    if (at.y < -10 || at.x > width + 10 || at.x < -10) continue;
    const shimmer = .80 + .20 * Math.sin(star.phase + dream.age * (.4 + star.depth));
    const alpha = at.alpha * shimmer;
    const color = grains[Math.round(smooth(-.25, .25, at.warm * 1.5 - star.depth - .25) * 7)];
    const r = size * star.size;
    if (star.bright) glint(ctx, at.x, at.y, size * (1 + star.depth * .46), color, alpha);
    else {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(at.x - r / 2, at.y - r / 2, r, r);
    }
  }
  ctx.restore();
}

// The last few sparks cross the lip of the shore in front of the ground.
function hearth(ctx, width, height, world, dream, alpha) {
  const path = stream(width, height, world, dream);
  const { fire } = path;
  const radius = Math.max(.5, Math.min(1.35, fire.size * .045));
  const heat = smooth(.29, .4, dream.progress);
  const phase = dream.age * .052;
  for (let i = 0; i < 125; i++) {
    const fraction = (i * .618034 + phase) % 1;
    const t = fraction * .23;
    const pos = t * 160, a = path.rows[Math.floor(pos)], b = path.rows[Math.ceil(pos)];
    const spread = mix(a.spread, b.spread, pos % 1);
    const x = mix(a.x, b.x, pos % 1) + Math.sin(i * 33.7 + fraction * 8) * spread * .62;
    const y = path.y0 - t * height;
    const color = grains[Math.round(smooth(0, 1, heat + .62 * (1 - fraction)) * 8)];
    const brightness = alpha * Math.sin(fraction * Math.PI);
    const r = radius * (.46 + i % 7 * .1);
    if (i % 4 === 0) glow(ctx, x, y, spread * .7, color, brightness * .13);
    ctx.fillStyle = color;
    ctx.globalAlpha = brightness * (.3 + (i % 3) * .24);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
}

export function drawDew(ctx, width, height, world, dream) {
  ctx.save();
  const close = smooth(.22, .37, dream.progress) * (1 - smooth(.72, .85, dream.progress));
  if (close * dream.strength > .001) hearth(ctx, width, height, world, dream, close * dream.strength);
  if (dream.dew > .001) {
    const trees = shoreGeometry(width, height).trees
      .filter(tree => !tree.distant && tree.x > 0).sort((a, b) => a.x - b.x);
    // Right-hand pine tips, following the same gust and branch flutter as camp.
    for (const [index, row] of [[0, 2], [0, 5], [1, 1], [1, 5], [2, 3], [3, 1]]) {
      const { x, base, height: h, phase } = trees[index];
      const wind = sampleWind(world, x / width), time = world.seconds;
      const flutter = Math.sin(time * .67 + phase) * .62 + Math.sin(time * 1.13 + phase * .7) * .23;
      const sway = h * (.010 * Math.cos(world.gust[0]) + .009 * flutter) * wind;
      const down = .09 + row * .073;
      const px = x + sway * (1 - down) ** 2 + h * (.025 + down * .22) * .91;
      const py = base - h * (1 - down - .084) - Math.sin(time * 1.7 + row * .9 + phase) * h * .0018 * wind;
      const pulse = .47 + .46 * Math.max(0, Math.sin(time * .84 + phase + row)) ** 4;
      glint(ctx, px, py, Math.max(.56, h * .0049), '#fff3c7', pulse * dream.dew);
    }
  }
  ctx.restore();
}
