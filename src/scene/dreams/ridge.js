import { makeCanvas } from '../canvas.js';
import { islandGrowth, mix } from '../../world/basin.js?v=reverie-5';
import { SEA_LEVEL, sampleWind, smooth } from '../../world/time.js?v=reverie-27';
import { sampleSea } from '../sea-state.js?v=reverie-6';
import { blossomTip, drawBlossom } from './blossom.js?v=reverie-7';

const TAU = Math.PI * 2;
function noise(n) {
  let bits = Math.imul(n ^ 241113, 0x45d9f3b);
  bits = Math.imul(bits ^ bits >>> 16, 0x45d9f3b);
  return ((bits ^ bits >>> 16) >>> 0) / 4294967296;
}
const ridge = [[-182, 3], [-161, -5], [-153, -13], [-132, -16], [-117, -25], [-100, -27],
  [-71, -48], [-60, -46], [-47, -53], [-35, -52], [-27, -55], [-13, -54], [6, -62],
  [21, -55], [30, -48], [56, -42], [64, -35], [82, -35], [105, -20], [124, -17],
  [133, -8], [148, -6], [160, 1]];

// The animal keeps its heading on its way home, circling the world offscreen.
export function ridgePose(w, h, world, motion, lag = 0) {
  const { dream, seconds } = world;
  const going = dream?.kind === 'depart', coming = dream?.kind === 'return';
  const p = (dream?.progress || 0) - lag / (dream?.duration || 72);
  const awake = going ? smooth(.075, .36, p) : coming ? 1 - smooth(.51, .76, p) : 0;
  const approach = coming ? smooth(.01, .71, p) : 1;
  const travel = going ? smooth(.34, 1, p) : 0;
  const stroke = Math.sin((seconds - lag) * .54);
  const span = Math.min(w * .33, h * .386, .178 * w + .1 * h);
  const zoom = 1 + awake * .23 * motion;
  const scale = span / 340 * zoom;
  const x = mix(-.32, .78, approach) * w + travel * .69 * w - awake * span * .26 * motion;
  const y = (1 - SEA_LEVEL) * h + span * (.046 + awake * .062) + world.tide * span * .012;
  const lift = awake * (45 + 3 * stroke * motion);
  return { x, y, lift, scale, awake, stroke, going, coming, position: x / w };
}

export function seedOrigin(w, h, world, motion) {
  const base = ridgePose(w, h, world, motion);
  const [x, y] = blossomTip(world, motion, base.position);
  return [base.x + x * base.scale, base.y + (y - base.lift) * base.scale];
}

// The sheltered summit and the two water contacts are hard rock.
// The softer outer ledges respond to the same load as the submerged bed.
function retreat(x, coast) {
  if (!coast) return 0;
  const soft = smooth(55, 106, Math.abs(x)) * (1 - smooth(127, 152, Math.abs(x)));
  const { a, b, t, erosion, storm } = coast;
  const i = Math.round((x + 182) / 342 * (a.sand.length - 1));
  const deposit = mix(a.sand[i], b.sand[i], t);
  return soft * Math.max(-3, Math.min(5, (erosion - .066) * 30 + 12 * storm - 28 * deposit));
}

export function flank(x, coast) {
  for (let i = 1; i < ridge.length; i++) {
    const [x1, y1] = ridge[i], [x0, y0] = ridge[i - 1];
    if (x <= x1) {
      const t = (x - x0) / (x1 - x0);
      return mix(y0 + retreat(x0, coast), y1 + retreat(x1, coast), t);
    }
  }
  return 0;
}

// Test a finite disc against the same basalt outline as the visible island.
// Its shadow falls across the specular path on the viewer's side of the sea.
export function waterLight(width, height, world, motion, source, radius) {
  if (!world.memory.ridge || source[1] > SEA_LEVEL + .21) return 1;
  const island = ridgePose(width, height, world, motion);
  const x = (source[0] * width - island.x) / island.scale;
  const y = ((1 - source[1]) * height - island.y) / island.scale + island.lift;
  const r = radius * height / island.scale;
  const inside = smooth(-182 - r, -182 + r, x) * (1 - smooth(160 - r, 160 + r, x));
  return 1 - inside * smooth(-r, r, y - flank(x, world.coast));
}

function facet(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const point of points) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fill();
}

function oval(ctx, color, x, y, rx, ry, bearing = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, bearing, 0, TAU);
  ctx.fill();
}

// All surfaces are opaque, even against the sun. Atmospheric depth is a
// change of colour, so the solar disk never shows through the creature.
function palette(world) {
  const nightLight = 1 - world.daylight;
  const carriedLight = world.dream?.kind === 'return' ? world.dream.strength * nightLight : 0;
  const day = world.daylight * (1 - world.coverage * .16) + carriedLight * .22;
  const mist = Math.min(.88, .105 + world.fog * .88 + world.rain * .24
    + .15 * world.climate[3] + .12 * world.weatherStory.clearing + .24 * world.snowfall);
  const sky = world.skyTint;
  const light = world.moonlight;
  const growthState = islandGrowth(world);
  const burst = world.tale?.bloom ?? 0;
  if (burst) {
    growthState.bloom = mix(growthState.bloom, 1, burst);
    for (const key of ['bare', 'frost', 'copper', 'fruit']) growthState[key] *= 1 - burst;
  }
  const { copper, spring, wave, bare, returning } = growthState;
  const dry = copper * (1 - .26 * world.wetness);
  const autumn = dry * (1 - returning);
  const flush = spring * (1 - returning) * (.24 + wave * .76);
  const water = world.wetness;
  function tint(r, g, b, petals = 0) {
    const dusk = world.twilight * (1 - world.rain);
    const moon = light * (.32 + g / 94);
    const glow = petals * carriedLight;
    const red = mix(5 + moon * 6, r, day) + dusk * 18 + glow * 182;
    const green = mix(13 + moon * 10, g, day) + dusk * 7 + glow * 145;
    const blue = mix(19 + moon * 14, b, day) + dusk * 3 + glow * 77;
    return 'rgb(' + [red, green, blue].map((v, i) => Math.round(mix(v, sky[i] * 255, mist))) + ')';
  }
  return {
    shadow: tint(38, 63, 73), rock: tint(54, 79, 86), seam: tint(74, 97, 99),
    berry: tint(196, 103, 58),
    forest: tint(38 + dry * 19, 77 - 10 * water, 75 - dry * 14),
    mist: tint(67 + dry * 41, 100 + 10 * spring - 12 * water, 93 - dry * 18),
    crowns: tint(91 + dry * 58 + spring * 14, 119 + spring * 17, 96 - dry * 28),
    skin: tint(39, 77, 93), belly: tint(94, 135, 139), edge: tint(136, 172, 157),
    underleaf: tint(42 + 67 * autumn, 86 - 27 * autumn, 68 - 28 * autumn),
    leaf: tint(75 + 112 * autumn + 38 * spring, 128 - 66 * autumn + 20 * spring, 87 - 39 * autumn + 18 * bare),
    silver: tint(138 + 107 * autumn, 177 - (23 + 41 * copper) * autumn, 110 + 45 * bare - 59 * autumn, .15),
    pale: tint(211 + 23 * flush, mix(211 - 61 * flush, 233, burst), mix(189 - 45 * flush, 232, burst), .6),
    sunlit: tint(254, 246 - 39 * flush, 220 - 25 * flush, 1),
    heath: tint(88 + 90 * dry + 13 * spring, 118 - 36 * dry, 91 - 38 * dry),
    tips: tint(149 + 78 * dry + 36 * spring, 169 - 41 * dry + 17 * spring, 115 - 49 * dry + 46 * spring),
    ice: tint(194, 215, 218), foam: tint(156, 191, 193),
    carriedLight, growth: growthState,
  };
}

// Small stands of deciduous scrub break up the dark conifers. The same
// clumps stay rooted on each ledge as the wind, leaf colour and rime change.
let thickets;
function scrub([centre, spread]) {
  const layers = Array.from({ length: 4 }, () => new Path2D());
  for (let i = 0; i < 23; i++) {
    const seed = centre * 37 + i * 127;
    const x = centre + spread * (noise(seed) * 2 - 1);
    const y = flank(x) + 4 + noise(seed + 1) * 7;
    const r = 1.5 + 5.1 * noise(seed + 2);
    for (let j = 0; j < 7; j++) {
      const n = seed + j * 8;
      const px = x + r * (noise(n + 3) - .5) * 1.45;
      const py = y - r * (.24 + noise(n + 4) * .76);
      const path = layers[j < 3 ? 0 : j < 5 ? 1 : 2];
      path.moveTo(x - r * .47, y);
      path.lineTo(px - 1, py + .52);
      path.lineTo(px + 1.2, py - .9);
      path.lineTo(px + 1, py + 1.3);
      path.lineTo(x + r * .62, y - .6);
      if (py < y - .79 * r) {
        layers[3].moveTo(px - 1.5, py + .64);
        layers[3].lineTo(px + 2.2, py - 1.3);
        layers[3].lineTo(px + .4, py + 1.2);
      }
    }
  }
  return { centre, layers };
}

function heath(ctx, colors, wind, time, coast) {
  const { frost, copper, spring, wave } = colors.growth;
  thickets ??= [[-93, 20], [-58, 8], [-35, 13], [7, 18], [32, 8], [81, 21]].map(scrub);
  for (const { centre, layers } of thickets) {
    ctx.save();
    ctx.translate(0, retreat(centre, coast));
    ctx.fillStyle = colors.forest;
    ctx.fill(layers[0]);
    ctx.translate(wind * (.6 + Math.sin(time * 1.23 - centre * .052)) * .85, 0);
    ctx.fillStyle = colors.heath;
    ctx.fill(layers[1]);
    ctx.globalAlpha = .35 + .25 * wave + .32 * Math.max(copper, spring);
    ctx.fillStyle = colors.crowns;
    ctx.fill(layers[2]);
    ctx.fillStyle = colors.tips;
    ctx.fill(layers[3]);
    if (frost > .01) {
      ctx.globalAlpha = frost;
      ctx.fillStyle = colors.ice;
      ctx.fill(layers[3]);
    }
    ctx.restore();
  }
}

function timber(ctx, colors, wind, time, world) {
  const { coast, wetness, snowpack, solarView } = world;
  const profile = ridge.map(([x, y]) => [x, y + retreat(x, coast)]);
  // A narrow strip of distant conifers rises behind the basalt ledges.
  for (let row = 0; row < 2; row++) {
    const count = row ? 79 : 115;
    ctx.fillStyle = row ? colors.forest : colors.mist;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const n = 117 * i + row;
      const x = -150 + (i + noise(n)) / count * 276;
      const y = flank(x, coast) + 3;
      const h = (6 + noise(n + 3) ** 3 * 21) * (row ? .75 : 1.1);
      const r = h * (.12 + noise(n + 8) * .092);
      const bend = wind * h * (.043 + .038 * Math.sin(time * 1.23 - x * .052 + noise(n + 4)));
      ctx.moveTo(x - r, y);
      ctx.lineTo(x - r * .4, y - h * .43);
      ctx.lineTo(x - r * .68, y - h * .36);
      ctx.lineTo(x - r * .23 + .43 * bend, y - h * .68);
      ctx.lineTo(x - r * .43 + .43 * bend, y - h * .62);
      ctx.lineTo(x + (noise(n + 9) - .5) * r * .38 + bend, y - h);
      ctx.lineTo(x + r * .46 + .36 * bend, y - h * .55);
      ctx.lineTo(x + r * .24 + .36 * bend, y - h * .61);
      ctx.lineTo(x + r * .8, y - h * .26);
      ctx.lineTo(x + r * .41, y - h * .31);
      ctx.lineTo(x + r, y);
      ctx.closePath();
    }
    ctx.fill();
  }
  facet(ctx, colors.rock, [...profile, [151, 7], [-165, 8]]);
  facet(ctx, colors.mist, [...profile.slice(3, 15), [-7, -42], [-47, -35], [-80, -22], [-116, -19]]);
  facet(ctx, colors.shadow, [[-148, -2], [-82, -24], [-65, -21], [-23, -36],
    [14, -33], [56, -42], [29, -26], [13, -11], [-54, -2]]);
  facet(ctx, colors.forest, [[-75, -13], [-36, -17], [11, -37], [40, -40],
    [77, -31], [113, -15], [65, -22], [12, -17]]);
  heath(ctx, colors, wind, time, coast);
  ctx.save();
  ctx.globalAlpha = .64;
  for (let i = 0; i < 33; i++) {
    const x = -130 + 8 * i, y = flank(x, coast) * (.19 + .49 * noise(i * 71));
    const face = 5 + noise(i * 53) * 19;
    facet(ctx, i % 4 ? colors.rock : colors.seam,
      [[x - face, y * .7], [x, y], [x - face * .9, y * .41], [x - 1.75 * face, 3]]);
    facet(ctx, colors.shadow, [[x, y], [x + face * .37, y * .68], [x - face * .6, 4], [x - 1.75 * face, 3]]);
    for (let j = 0; j < 5; j++) {
      const dx = noise(i * 37 + j) * face;
      const px = x - dx, py = y + dx * .15;
      const height = Math.min(py - flank(px, coast) + 12, 4 + noise(i * 59 + j) * 9);
      facet(ctx, j === 2 ? colors.mist : colors.forest,
        [[px - 2.3, py + 1], [px, py - height], [px + 2.5, py + .6]]);
    }
    oval(ctx, i % 5 ? colors.forest : colors.crowns, x - 3, y, face * .36, 1.7, -.17);
  }
  ctx.restore();
  // Soft skylight fades into the spray at the foot of the cliff. Source
  // atop keeps the atmosphere inside this plate and the rock fully opaque.
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  const air = ctx.createLinearGradient(0, -72, 0, 3);
  air.addColorStop(0, colors.mist);
  air.addColorStop(1, colors.foam);
  ctx.globalAlpha = .105 + .17 * world.climate[3] + wetness * .07;
  ctx.fillStyle = air;
  ctx.fillRect(-190,-91,360,100);
  if (snowpack + wetness > .02) {
    const gleam = wetness * (.12 + .24 * world.daylight * (world.sunThrough ?? 1));
    for (let i = 0; i < 68; i++) {
      const x = -148 + noise(734 + i) * 272;
      const y = flank(x, coast);
      const pitch = flank(x + 4, coast) - y;
      const facing = smooth(-3, 2, solarView[0] * pitch);
      if (snowpack > .02) {
        ctx.globalAlpha = snowpack * (.35 + .52 * noise(875 + i));
        oval(ctx, colors.ice, x, y + 1.3, 3 + 7 * noise(21 + i), 1 + 2 * noise(98 + i), Math.atan(pitch / 4));
      }
      if (gleam > .01) {
        ctx.globalAlpha = gleam * facing * (.22 + .71 * noise(111 + i));
        oval(ctx, colors.foam, x, y * (.24 + .48 * noise(212 + i)), 1.2 + 3 * noise(177 + i), .72, -.62);
      }
    }
  }
  ctx.restore();
}

function eye(ctx, colors, open, stroke) {
  ctx.save();
  ctx.translate(169, 14);
  ctx.rotate(-.12);
  const shade = ctx.createRadialGradient(0, 0, 4, 0, 0, 22);
  shade.addColorStop(0, '#06151faf');
  shade.addColorStop(1, 'transparent');
  ctx.fillStyle = shade;
  ctx.fillRect(-22, -12, 44, 27);
  ctx.beginPath();
  ctx.moveTo(-12, 1.5);
  ctx.bezierCurveTo(-4, -open * 10, 7, -open * 7, 12, -.3);
  ctx.quadraticCurveTo(1, 1.2 + 9 * open, -12, 1.5);
  ctx.strokeStyle = '#091924c4';
  ctx.lineWidth = 1.9;
  ctx.stroke();
  ctx.clip();
  const iris = ctx.createRadialGradient(1, 1, 1, 1, 0, 9);
  iris.addColorStop(0, '#fff3b4');
  iris.addColorStop(.42, '#eabd6a');
  iris.addColorStop(.78, '#ac6d35');
  iris.addColorStop(1, '#2b3535');
  ctx.fillStyle = iris;
  ctx.fillRect(-13, -8, 26, 16);
  oval(ctx, '#081926', 2 + stroke, .25, 3.35, 4.45);
  oval(ctx, '#fffce7', -.6, -1.3, 1.55, 1.02);
  oval(ctx, '#b8dfec', 4, -.4, .48, .48);
  ctx.restore();
  // A fold of skin follows the eyelid. Pleats converge at the lip.
  ctx.strokeStyle = colors.belly;
  ctx.lineWidth = .81;
  ctx.beginPath();
  ctx.moveTo(138, 17);
  ctx.bezierCurveTo(154, 15, 161, 12 - 8 * open, 179, 12 - 3 * open);
  ctx.moveTo(150, 21);
  ctx.quadraticCurveTo(166, 17 + 13 * open, 188, 13);
  ctx.moveTo(190, 9);
  ctx.quadraticCurveTo(213, 5, 224, 22);
  ctx.stroke();
  ctx.strokeStyle = colors.skin;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    ctx.moveTo(218 - i * 2.3, 31 + i * 3.5);
    ctx.quadraticCurveTo(170, 41 + i * 3.6, 115 + i * 4, 36 + i * 2.8);
  }
  ctx.stroke();
}

function creature(ctx, colors, base, seconds) {
  const { stroke, awake } = base;
  // A forked fluke and a single continuous jaw join the body under the rock.
  ctx.fillStyle = colors.skin;
  ctx.beginPath();
  ctx.moveTo(-132, 20);
  ctx.bezierCurveTo(-206, 22, -202, 8, -257, 2 + stroke * 9);
  ctx.quadraticCurveTo(-234, 22, -213, 29);
  ctx.quadraticCurveTo(-244, 33, -264, 59);
  ctx.quadraticCurveTo(-198, 34, -134, 46);
  ctx.fill();
  const body = ctx.createLinearGradient(0, 0, 0, 62);
  body.addColorStop(0, colors.shadow);
  body.addColorStop(.45, colors.skin);
  body.addColorStop(1, colors.belly);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-173, 2);
  ctx.quadraticCurveTo(-55, -22, 111, -8);
  ctx.bezierCurveTo(132, 4, 221, -17, 228, 25);
  ctx.bezierCurveTo(199, 78, 51, 83, -96, 56);
  ctx.quadraticCurveTo(-211, 38, -173, 2);
  ctx.fill();
  ctx.fillStyle = colors.belly;
  ctx.beginPath();
  ctx.moveTo(227, 26);
  ctx.quadraticCurveTo(164, 45, 88, 28);
  ctx.bezierCurveTo(112, 71, 212, 60, 227, 26);
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = colors.shadow;
  ctx.stroke();
  for (let i = 0; i < 45; i++) {
    const x = -137 + noise(i * 101) * 273;
    oval(ctx, i % 4 ? colors.belly : colors.edge, x, 11 + noise(i * 23) * 15, 1.1 + i % 4 * .5, .8, -.39);
    if (colors.carriedLight > 0) {
      ctx.save();
      ctx.globalAlpha *= colors.carriedLight * (.56 + .44 * Math.sin(seconds + i));
      oval(ctx, '#b4f7fc', x, 11 + noise(i * 23) * 15, 1 + i % 4 * .4, .63, -.39);
      ctx.restore();
    }
  }
  const open = smooth(.4, .79, awake) * smooth(0, .14, Math.abs(Math.cos(seconds * .19)));
  eye(ctx, colors, open, stroke);
  ctx.save();
  ctx.translate(76, 20);
  ctx.rotate(-.41 * (1 - awake) + awake * (-.09 + stroke * .28));
  ctx.fillStyle = colors.rock;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-39, -12, -106, -9, -164, -45);
  ctx.bezierCurveTo(-146, -11, -111, 9, -51, 18);
  ctx.quadraticCurveTo(-20, 22, 0, 0);
  ctx.fill();
  ctx.strokeStyle = colors.edge;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(-7 - i * 7, 3 + i * 2.8);
    ctx.quadraticCurveTo(-96, i * 3.8, -157 + i * 6, -40 + i * 9);
    ctx.stroke();
  }
  ctx.restore();
}

let plate, hillside;
const left = -272, top = -132, width = 513, height = 210, detail = 1.6;

function layer(w, h) {
  const canvas = makeCanvas();
  canvas.width = Math.ceil(w * detail);
  canvas.height = Math.ceil(h * detail);
  return { canvas, ctx: canvas.getContext('2d') };
}

// Rain retained by the soil drains through a notch above the eastern shelf.
// Both drops end on a ledge or below the existing, moving waterline.
function cascade(ctx, colors, seconds, flow, motion) {
  const time = seconds * motion;
  ctx.save();
  ctx.lineCap = 'round';
  for (const [x, y, dx, depth] of [[51, -34, -4, 13], [46, -21, 1.7, 26]]) {
    ctx.globalAlpha = flow * .33;
    ctx.fillStyle = colors.foam;
    ctx.beginPath();
    ctx.moveTo(x - 1, y);
    ctx.quadraticCurveTo(x + dx, y + 3, x + dx - 1.6 * flow, y + depth);
    ctx.lineTo(x + dx + 2.2 * flow, y + depth);
    ctx.quadraticCurveTo(x + dx, y + 6, x + 1.9 * flow, y);
    ctx.fill();
    ctx.strokeStyle = colors.ice;
    for (let i = 0; i < 9; i++) {
      const t = time * (1.09 + .4 * noise(i * 179)) + i * .618;
      const q = t - Math.floor(t);
      const px = x + dx * (2 - q) * q + flow * (noise(53 * i) - .5) * 3 * q;
      const py = y + depth * (.28 * q + .72 * q * q);
      ctx.globalAlpha = flow * Math.sin(Math.PI * q) * .49;
      ctx.lineWidth = .48 + .57 * q;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + dx * .15 * (1 - q), py + .64 + 3 * q);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = flow * .46;
  oval(ctx, colors.foam, 46, -21, 4, 1.2);
  oval(ctx, colors.foam, 48, -1, 5 + motion * Math.sin(time * 6), 1.7);
  ctx.restore();
}

// On quiet warm nights, scattered fireflies lift from the gorse. Their
// different flash periods let a few lights drift into the branches together.
function fireflies(ctx, world, motion) {
  const { seconds, night, warmth, wind, humidity, rain, fog, moonlight } = world;
  const light = night * smooth(.50, .92, warmth) * (1 - smooth(.32, .65, wind))
    * smooth(.35, .64, humidity) * (1 - rain) * (1 - fog) * (1 - moonlight * .65);
  if (light < .025) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 37; i++) {
    const n = 731 * i;
    const a = seconds * (.67 + noise(n + 1) * .68) + TAU * noise(n);
    const pulse = .5 + .5 * Math.sin(1.64 * a);
    const glow = light * (.18 + motion * (pulse ** 3 - .18));
    if (glow < .017) continue;
    const x = -28 + (noise(n + 2) - .5) * 146 + motion * Math.sin(a) * 6;
    const y = flank(x) - 36 * noise(n + 3) ** 2 + motion * Math.sin(a * .63) * 5;
    ctx.globalAlpha = glow * .13;
    oval(ctx, '#becb57', x, y, 3.4, 3.4);
    ctx.globalAlpha = glow;
    oval(ctx, '#ffe897', x, y, .87, .78);
  }
  ctx.restore();
}

function paintIsland(base, world, motion) {
  const bloom = world.memory.bloom;
  const asleep = base.awake === 0;
  const flow = smooth(.07, .52, world.wetness + 1.7 * (world.coast?.rain ?? 0)) * (1 - world.cold) * (1 - base.awake);
  const stamp = asleep && !bloom && flow < .01 ? Math.floor(world.seconds * 6) * 4 : Math.floor(world.seconds * 24);
  plate ??= layer(width, height);
  const blooming = !!world.tale?.bloom;
  if (plate.blooming === blooming && plate.stamp === stamp && plate.asleep === asleep && plate.motion === motion) return plate.canvas;
  const { canvas, ctx } = plate;
  // A pine tip moves a fraction of a pixel while the blossoms flutter.
  // Keep the cliffs and their slower forest on a smaller reusable layer.
  hillside ??= layer(360, 110);
  const slow = Math.floor(world.seconds * 6);
  if (hillside.stamp !== slow || hillside.motion !== motion || plate.blooming !== blooming) {
    plate.blooming = blooming;
    const paint = hillside.ctx;
    hillside.colors = palette(world);
    paint.setTransform(detail, 0, 0, detail, 190 * detail, 100 * detail);
    paint.clearRect(-190, -100, 360, 110);
    timber(paint, hillside.colors, sampleWind(world, base.position, .72) * motion, world.seconds, world);
    hillside.stamp = slow;
    hillside.motion = motion;
  }
  const colors = hillside.colors;
  ctx.setTransform(detail, 0, 0, detail, -left * detail, -top * detail);
  ctx.clearRect(left, top, width + 1, height + 1);
  if (base.awake > 0) {
    ctx.save();
    ctx.translate(0, 27 * (1 - smooth(0, .4, base.awake)));
    creature(ctx, colors, base, world.seconds);
    ctx.restore();
  }
  ctx.drawImage(hillside.canvas, -190, -100, 360, 110);
  if (flow > .01) cascade(ctx, colors, world.seconds, flow, motion);
  if (bloom) drawBlossom(ctx, colors, world, motion, base.position);
  if (world.night > .01) fireflies(ctx, world, motion);
  plate.stamp = stamp;
  plate.asleep = asleep;
  plate.motion = motion;
  return canvas;
}

function falls(ctx, base, t, brightness) {
  const { lift } = base;
  const flow = smooth(3, 22, lift) * (1 - smooth(31, 46, lift) * .75);
  ctx.save();
  ctx.globalAlpha *= flow * Math.min(1, brightness);
  for (let i = 0; i < 73; i++) {
    const n = i * 843;
    const x = [-121, -81, -52, 35, 101][i % 5] + (noise(n) - .5) * 17;
    const y = flank(x) * .34;
    const q = ((noise(n + 4) + t * (.54 + noise(n + 10) * .51)) % 1 + 1) % 1;
    const length = (lift - y) * q * q;
    const dx = (noise(n + 7) - .72) * 9;
    ctx.strokeStyle = i % 4 ? '#b0deec85' : '#fff6de';
    ctx.lineWidth = .4 + noise(n + 9) * 2;
    ctx.beginPath();
    ctx.moveTo(x + dx * q, y + length);
    ctx.lineTo(x + dx * (q + .1), y + length + (lift - y) * q * .42);
    ctx.stroke();
    oval(ctx, '#c1e8efa0', x + dx + q * dx, lift - 4 * Math.sin(Math.PI * q), q * 2, .65);
  }
  ctx.restore();
}

// Reconstruct old tail strokes instead of attaching foam to the moving body.
// The ripple centres stay in the water and expand after the last fin is gone.
function wake(ctx, w, h, world, motion) {
  const { dream, daylight, moonlight } = world;
  const opacity = ctx.globalAlpha * (.28 + .69 * daylight + .08 * moonlight)
    * (1 - smooth(.89, 1, dream.progress)) * motion;
  if (opacity < .001) return;
  const horizon = (1 - SEA_LEVEL) * h;
  const life = 17;
  const beat = .86;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizon, w, h - horizon);
  ctx.clip();
  ctx.lineCap = 'round';
  const head = Math.floor(dream.age / beat);
  for (let i = head; i >= 0 && i * beat > dream.age - life; i--) {
    const age = dream.age - i * beat;
    const t = age / life;
    const past = ridgePose(w, h, world, motion, age);
    if (!past.awake) continue;
    const u = past.scale;
    const tail = past.x - (175 + 32 * past.stroke) * u;
    const spread = (44 + 139 * t) * u * (.86 + .26 * noise(i * 89));
    if (tail - spread > w || tail + spread < 0) continue;
    const swell = (.4 + .6 * past.stroke ** 2) * past.awake;
    const strength = opacity * smooth(0, .06, t) * (1 - t) ** 1.32 * swell;
    const drop = (5 + 65 * t) * u * (.92 + .16 * noise(i * 71));
    const x = tail - 33 * t * u;
    ctx.setLineDash([u * (12 + 16 * noise(i)), u * 5, u * 7, u * 4, u * 13, u * (5 + 11 * noise(i + 3))]);
    ctx.lineDashOffset = age * u * 2;
    // Perspective squeezes the far side of each spreading ring.
    for (const side of [-1, 1]) {
      const y = past.y + drop * (side === 1 ? 1 : -.54);
      const inset = side * drop * .48;
      ctx.lineWidth = Math.max(.64, u * (1.6 - .88 * t));
      ctx.strokeStyle = side < 0 ? '#a3d5d9' : '#b5e5ed';
      ctx.globalAlpha = strength * (side < 0 ? .23 : .39);
      ctx.beginPath();
      ctx.moveTo(x - spread, y - inset);
      ctx.quadraticCurveTo(x, y + inset, x + spread, y - inset);
      ctx.stroke();
      ctx.strokeStyle = '#082833';
      ctx.globalAlpha = strength * .18;
      ctx.lineWidth *= 2.3;
      ctx.beginPath();
      ctx.moveTo(x - spread, y - inset + u * 2);
      ctx.quadraticCurveTo(x, y + inset + u * 2, x + spread, y - inset + u * 2);
      ctx.stroke();
      ctx.fillStyle = '#e0f7ec';
      for (let j = 0; j < 9; j++) {
        const n = 91 * i + j * side;
        const q = noise(n) * 1.9 - .95;
        const ripple = Math.sin(age * 1.71 + n);
        const dx = x + q * spread + 3 * u * ripple;
        const dy = y - q * q * inset + u * (noise(n + 20) - .5) * 7;
        ctx.globalAlpha = strength * (.49 + .37 * ripple);
        ctx.fillRect(dx, dy, u * (2 + noise(n + 10) * 13), Math.max(.7, u * .83));
      }
    }
  }
  ctx.restore();
}

// The same few wave samples cut the silhouette and locate the foam. As the
// rock lifts clear of the sea, the contact points spread along the animal.
const ledges = [-166, -139, -96, -57, -7, 31, 76, 123, 150];
function waterline(base, w, h, world, motion) {
  const body = smooth(3, 18, base.lift);
  return ledges.map(px => {
    const x = px + body * (22 + px * .18);
    const wave = sampleSea(world, base.x + x * base.scale, base.y, w, h, motion);
    return { x, y: -2.6 * wave.height, wave };
  });
}

function surf(ctx, shore, base, world, motion) {
  const light = ctx.globalAlpha * (1 - .78 * world.fog) *
    (.065 + .76 * world.daylight + .2 * world.moonlight + .14 * base.awake * world.night);
  const windX = Math.cos(world.gust?.[0] ?? 0);
  const rock = 1 - smooth(2, 8, base.lift);
  for (let i = 0; i < shore.length; i++) {
    const { x, y, wave } = shore[i];
    const { crest, surge, wind } = wave;
    const exposure = smooth(75, 166, -x * windX);
    const wash = (.55 + .45 * exposure) * (.44 * crest + .32 * surge)
      + base.awake * motion * (.14 + .1 * base.stroke);
    if (light * wash < .004) continue;
    // A short cap at impact, then separated flecks carried out by the wash.
    const drift = windX * wind * surge * 8 - base.awake * motion * 8;
    for (let j = 0; j < 6; j++) {
      const n = i * 379 + j * 13;
      const run = noise(n + 1) ** 2;
      const dx = (noise(n + 2) - .5) * (14 + 17 * surge) + run * drift;
      const dy = run * (1 + 6 * surge + base.awake * 7) + noise(n + 3) - .45;
      ctx.globalAlpha = light * wash * (.45 + noise(n + 4) * .55) * (1 - .55 * run);
      oval(ctx, '#c5e5e6', x + dx, y + dy, 1 + noise(n + 5) * (3 + 4 * surge),
        .42 + .56 * crest * (1 - run), (noise(n + 6) - .5) * .18);
    }
    // Only the exposed basalt throws spray. As the crest subsides the
    // lingering surge carries the droplets downwind and back to the water.
    const spray = rock * exposure * motion * smooth(.32, .75, wind) * smooth(.22, .75, crest);
    if (light * spray < .015) continue;
    for (let j = 0; j < 9; j++) {
      const n = i * 257 + j * 73;
      const rise = (.25 + .75 * noise(n)) * 8 * spray;
      const dx = (noise(n + 1) - .5) * 12 + windX * surge * wind * rise;
      ctx.globalAlpha = light * spray * (.25 + .39 * noise(n + 2));
      oval(ctx, '#d2eceb', x + dx, y - rise, .43 + noise(n + 3) * .6, .6);
    }
  }
}

function reflect(ctx, canvas, base, shore, w, h, world, motion) {
  const stretch = .56, extent = base.lift - top;
  const strips = 36, delta = extent / strips;
  // Interpolate the swell through the flipped strips rather than resampling
  // the whole wave field for each sliver of the reflection.
  const middle = shore[Math.floor(shore.length / 2)];
  const depth = [middle.wave];
  const x = base.x + middle.x * base.scale;
  for (let i = 1; i <= 3; i++) {
    const y = base.y + extent * stretch * base.scale * i / 3;
    depth.push(sampleSea(world, x, y, w, h, motion));
  }
  const opacity = ctx.globalAlpha * (.43 - .21 * depth[0].energy) * (1 - .65 * world.fog);
  ctx.save();
  ctx.scale(1, -1);
  for (let i = 0; i < strips; i++) {
    const t = i / strips, s = i * delta;
    const k = Math.floor(3 * t), a = depth[k], b = depth[k + 1];
    const swell = mix(a.height, b.height, 3 * t - k);
    const crest = mix(a.crest, b.crest, 3 * t - k);
    const chop = noise(i * 67) - .5;
    const ripple = (1.4 + .18 * s) * (swell + chop * (a.energy + crest));
    ctx.globalAlpha = opacity * (1 - t) ** (1.12 + a.energy * 1.4) *
      (1 - .53 * crest) * (1 - Math.abs(chop) * a.energy);
    ctx.drawImage(canvas, 0, (extent - s - delta) * detail, canvas.width, delta * detail,
      left + ripple, -(s + delta) * stretch, width, delta * stretch * (1 - .32 * crest) + .1);
  }
  ctx.restore();
}

// Occasionally a leaf clears the last shelf. Its forward speed decays
// on contact and the same wave that breaks on the rock carries it away.
function driftingLeaf(ctx, base, w, h, world, motion) {
  const { growth, silver } = hillside.colors;
  const autumn = growth.copper * (1 - growth.bare) * (1 - growth.returning);
  if (autumn < .1 || motion <= .5 || base.awake || world.wind < .33) return;
  const slot = Math.floor(world.seconds / 31);
  const t = world.seconds - slot * 31 - 3 - 9 * noise(slot + 245);
  if (t < 0 || t > 17) return;
  const [sx, sy] = blossomTip(world, motion, base.position);
  const q = Math.min(1, t / 10);
  const afloat = Math.max(0, t - 10);
  const wind = sampleWind(world, base.position, .72);
  const x = mix(sx, 174, q) + 14 * (1 - Math.exp(-afloat * 1.4)) + 2 * afloat
    + Math.sin(q * Math.PI) * Math.sin(12 * q) * (5 + 6 * wind);
  const wave = sampleSea(world, base.x + x * base.scale, base.y, w, h, motion);
  const y = mix(sy, -2.6 * wave.height, q * q) + 4 * Math.sin(16 * q) * Math.sin(q * Math.PI);
  const bob = mix(Math.cos(37 * q), .25 * wave.slope, smooth(.89, 1, q));
  ctx.save();
  ctx.globalAlpha *= autumn * smooth(.33,.65,world.wind) * smooth(0,2,t) * (1 - smooth(12,17,t)) * .78;
  oval(ctx, silver, x, y, 1.8, .62 + .36 * Math.sin(28 * q), bob);
  if (afloat > 0 && afloat < 1.6) {
    ctx.globalAlpha *= .34 * (1 - afloat / 1.6);
    oval(ctx, silver, 174, y + .72, 1 + 6 * afloat, .55);
  }
  ctx.restore();
}

export function drawRidge(ctx, w, h, world, motion = 1) {
  if (!world.memory) return;
  const base = ridgePose(w, h, world, motion);
  const { x, y, lift, scale, awake, going, coming } = base;
  if (going || coming) wake(ctx, w, h, world, motion);
  if ((!going && !coming && !world.memory.ridge) || x - 272 * scale > w || x + 241 * scale < 0) return;
  const canvas = paintIsland(base, world, motion);
  const shore = waterline(base, w, h, world, motion);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const ebb = world.tale?.ebb ?? 0, opacity = ctx.globalAlpha;
  if (ebb < 1) {
    ctx.globalAlpha = opacity * (1 - ebb);
    reflect(ctx, canvas, base, shore, w, h, world, motion);
    ctx.globalAlpha = opacity;
  }
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(left, top - lift);
  ctx.lineTo(left, 0);
  for (const point of shore) ctx.lineTo(point.x, point.y);
  ctx.lineTo(left + width, 0);
  ctx.lineTo(left + width, top - lift);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(canvas, left, top - lift, width, height);
  if (awake > 0) {
    ctx.translate(0, -lift);
    falls(ctx, base, world.seconds, world.daylight + .18);
  }
  ctx.restore();
  if (world.tale?.ascent) world.tale.ascent(ctx, base);
  if (ebb < 1) {
    ctx.globalAlpha = opacity * (1 - ebb);
    surf(ctx, shore, base, world, motion);
    ctx.globalAlpha = opacity;
  }
  if (world.memory.bloom) driftingLeaf(ctx, base, w, h, world, motion);
  const vapor = (world.weatherStory.clearing * .62 + world.climate[3] + world.fog * .42)
    * (1 - awake) * (1 - world.wind * .55);
  if (vapor > .025) {
    const opacity = ctx.globalAlpha;
    for (let i = 0; i < 5; i++) {
      const phase = world.seconds * (.11 + .015 * i) + i * 4;
      ctx.save();
      ctx.translate(-144 + i * 67 + 39 * Math.sin(phase * .43) * motion, -6 - i * 4 + 6 * Math.cos(phase) * motion);
      ctx.scale(1, .13 + i * .024);
      const bank = ctx.createRadialGradient(0,0,0,0,0,113);
      bank.addColorStop(0, hillside.colors.foam);
      bank.addColorStop(1, 'transparent');
      ctx.globalAlpha = opacity * .26 * vapor;
      ctx.fillStyle = bank;
      ctx.fillRect(-113,-113,226,226);
      ctx.restore();
    }
  }
  ctx.restore();
}
