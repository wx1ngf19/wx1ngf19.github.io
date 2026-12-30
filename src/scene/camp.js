import { cabinGeometry as house, cabinShadowVertices, entryGeometry } from './geometry/cabin.js?v=reverie-8';
import { shoreComposition, foregroundFrame, treeSway } from './geometry/shore.js?v=reverie-8';
import { groundLights, lightAt, projectShadow, shadowHull } from './lighting.js?v=reverie-26';
import { drawWetGround, drawWetRoof } from './shore-effects.js?v=reverie-23';
import { cabinLife, drawCabinWindows, drawNest } from './cabin-life.js?v=reverie-2';
import { drawTidalSecrets } from './tidal-secrets.js?v=reverie-8';
import { drawAfternoonGround, drawAfternoonFlight } from './dreams/afternoon.js?v=reverie-1';
import { drawStrand } from './strand.js?v=reverie-5';
import { sampleWind, smooth } from '../world/time.js?v=reverie-27';
import { drawDebris } from './dreams/flotsam.js';

const TAU = Math.PI * 2;

const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));

// Light falling from the active sky onto surfaces open to it. Walls in
// shadow see only the diffuse component, wet needles and slate catch the rim.
function skyLight(world) {
  const { dream, daylight, moonlight, twilight, coverage, seconds } = world;
  const tint = {
    rift: [145, 178, 255], ocean: [135, 165, 255], turn: [136, 211, 232],
    snow: [155, 215, 255], embers: [255, 171, 104], mirror: [244, 155, 112],
    migration: [138, 195, 244], departure: [152, 184, 239],
  }[dream?.kind];
  const light = (twilight || 0) * .46 + (daylight || 0) * .26 + (moonlight || 0) * .18;
  const clear = (1 - (coverage || 0) * .87) * (1 - (world.fog || 0));
  if (world.anomaly?.kind === 'perihelion') {
    const { light: visible, flare, size } = world.anomaly;
    return { color: blend([255, 107, 26], [255, 235, 168], flare),
      amount: clear * light * (1 - visible) + visible * size * (.83 + .31 * flare) };
  }
  if (world.anomaly?.kind === 'roche') {
    const { stress, light: visibility, gaze } = world.anomaly;
    const heat = stress * visibility;
    return { color: blend([171, 217, 242], [255, 83, 28], heat),
      amount: .75 * light * clear + .68 * heat + .27 * gaze[1] };
  }
  const intensity = tint ? dream.strength * (.52 + .07 * Math.cos(seconds * .42)) : 0;
  const color = tint ? blend([255, 212, 151], tint, dream.strength)
    : blend([171, 217, 242], [255, 206, 135], clamp((twilight || 0) + (daylight || 0) * .64));
  const flash = world.lightning || 0;
  return { color: blend(color, [184, 208, 245], flash),
    amount: clamp((light * clear + intensity) * .75 + flash * .55) };
}

function rgb(values) {
  return `rgb(${values.map(value => Math.round(clamp(value, 0, 255))).join(', ')})`;
}

function blend(a, b, amount) {
  return a.map((value, index) => value + (b[index] - value) * amount);
}

function material(night, day, world, haze = 1, heated = null) {
  let color = blend(night, day, world.daylight);
  const moonlight = (world.moonlight ?? 0) * (1 - world.daylight);
  color = color.map((value, index) => value + [9, 15, 19][index] * moonlight);
  if (heated) color = blend(color, heated, world.fire * (1 - world.daylight * .72));
  return rgb(blend(color, world.skyTint, clamp(world.fog * haze * .5 + world.daylight * .025)));
}

function conditions(world) {
  const daylight = clamp(world.daylight ?? 0);
  const night = clamp(world.night ?? 1 - daylight);
  let skyTint = world.skyTint;
  if (!Array.isArray(skyTint) || skyTint.length < 3 || !skyTint.slice(0, 3).every(Number.isFinite)) {
    skyTint = blend([20, 39, 48], [167, 185, 178], daylight * (1 - night * .08));
  } else {
    skyTint = skyTint.slice(0, 3);
    if (Math.max(...skyTint) <= 1) skyTint = skyTint.map(value => value * 255);
  }
  return {
    daylight,
    night,
    fog: clamp(world.fog ?? 0),
    wind: clamp(world.wind ?? 1, 0, 3),
    fire: clamp(world.fire ?? 1),
    houseLight: clamp(world.houseLight ?? night),
    wetness: clamp(world.wetness ?? 0),
    rain: clamp(world.rain ?? 0),
    moonlight: clamp(world.moonlight ?? 0),
    seaGlow: clamp(world.seaGlow ?? 0),
    twilight: clamp(world.twilight ?? 0),
    coverage: clamp(world.coverage ?? 0),
    seconds: world.seconds ?? 0,
    phase: world.phase ?? 0,
    tide: clamp(world.tide ?? .5),
    waves: world.waves,
    solarView: world.solarView,
    weatherStory: world.weatherStory,
    cloudForm: world.cloudForm,
    cloudOffset: world.cloudOffset,
    detail: world.detail,
    coast: world.coast,
    dream: world.dream,
    skyLight: skyLight(world),
    gust: world.gust,
    season: world.season ?? 0,
    scale: 1,
    motion: 0,
    cold: world.cold ?? 0,
    snowpack: world.snowpack ?? 0,
    lightning: world.lightning ?? 0,
    sunThrough: world.sunThrough ?? 1,
    spring: smooth(.10,.24,world.season ?? 0) * (1 - smooth(.30,.47,world.season ?? 0)),
    autumn: smooth(.53,.72,world.season ?? 0) * (1 - smooth(.80,.96,world.season ?? 0)),
    dew: clamp(world.dew ?? 0),
    frost: clamp(world.frost ?? 0),
    skyTint,
  };
}

function polygon(ctx, points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function glow(ctx, x, y, radius, stops, stretch = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, stretch);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  stops.forEach(([position, color]) => gradient.addColorStop(position, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();
}

function windHere(world, x, depth = 1) {
  return sampleWind(world, x * world.windScale, depth);
}

function windDirection(world) {
  return Math.cos(world.gust?.[0] ?? 0);
}

function pine(ctx, x, base, height, phase, time, world, distant = false) {
  const sway = treeSway(height, phase, time, world.wind, windDirection(world));
  const tone = distant ? material([12, 24, 29], [65, 91, 78], world, 1.3) : material([5, 14, 19], [35, 64, 49], world, .6);
  const shade = material([2,9,15], [21,43,40], world);
  const snow = material([31,46,55], [204,219,221], world);
  const needles = material([10,22,26], [66 + 37 * world.spring, 97 + 26 * world.spring, 69], world);
  const trunk = distant ? material([17, 29, 32], [81, 87, 64], world, 1.3) : material([10, 20, 24], [78, 76, 52], world, .6);
  const branchLight = material([36, 39, 30], [74, 105, 62], world, .6, [80, 68, 39]);
  const { color, amount } = world.skyLight;
  const rim = rgb(color);
  const strength = amount * (distant ? .35 : .74) * (.82 + .18 * Math.cos(phase + time * .23));
  polygon(ctx, [[x - height * .012, base], [x + sway, base - height], [x + height * .012, base]], trunk);
  for (let row = 0; row < 11; row += 1) {
    const down = .09 + row * .073;
    const spread = height * (.025 + down * .22);
    const y = base - height * (1 - down);
    const tip = x + sway * (1 - down) ** 2;
    const uneven = Math.sin(row * 12.7 + phase) * .13;
    const flutter = Math.sin(time * 1.7 + row * .9 + phase) * height * .0018 * world.wind;
    const right = tip + spread * (1.05 - uneven);
    const left = tip - spread * (1 + uneven);
    const crown = y - height * .065;
    const end = y + height * .061 - flutter;
    const ly = y + height * .069 + flutter;
    const edge = Math.sin(row * 8.73 + phase * 4);
    const h = height * (.013 + .005 * edge);
    // Arched sprays overlap irregularly. Each pale face narrows into
    // its own needles, with a darker pocket underneath the tier.
    ctx.beginPath();
    ctx.moveTo(tip, crown);
    ctx.quadraticCurveTo(tip - .32 * spread, y + h * edge, left, ly);
    ctx.lineTo(left + .32 * spread, ly - .7 * h);
    ctx.lineTo(tip - .75 * spread, ly + h);
    ctx.quadraticCurveTo(tip, y + h * (1 + edge), tip + .91 * spread, end + height * .023);
    ctx.lineTo(right - .29 * spread, end - h * .56);
    ctx.lineTo(right, end);
    ctx.quadraticCurveTo(tip + .28 * spread, y - edge * h, tip, crown);
    ctx.fillStyle = tone;
    ctx.fill();
    const alpha = ctx.globalAlpha;
    ctx.globalAlpha = alpha * (.21 + .09 * edge);
    polygon(ctx, [[left, ly], [tip - .19 * spread, y + h * .4], [tip + .78 * spread, end + h],
      [tip + .24 * spread, end - h], [tip - .31 * spread, ly - h * .8]], shade);
    const side = (world.solarView?.[0] ?? 1) > 0 ? 1 : -1;
    const sideX = side > 0 ? right : left, sideY = side > 0 ? end : ly;
    const light = .12 + strength * .47 + world.spring * .13;
    ctx.globalAlpha = alpha * light * (.7 + .24 * edge);
    polygon(ctx, [[sideX,sideY], [tip + side * spread * .38, y - h * .31],
      [tip + side * spread * .22, y + h], [sideX - side * spread * .38, sideY - h * .6]],
      world.lightning > .08 ? rim : needles);
    if ((!distant || world.snowpack > .04) && spread * world.scale > 4) {
      ctx.beginPath();
      const count = world.detail < .45 || spread * world.scale < 14 ? 4 : 7;
      for (let i = 0; i < count; ++i) {
        const bias = Math.sin(i * 7.23 + phase + row * 23);
        const amount = .26 + .56 * i / (count - 1) + bias * .096;
        const dx = (i % 2 ? left : right) - tip;
        const px = tip + amount * dx;
        const py = y - h * 1.6 + ((i % 2 ? ly : end) - y + 1.6 * h) * amount;
        ctx.moveTo(px + dx * .12, py + h * .6);
        ctx.quadraticCurveTo(px, py - h * (1.3 + .7 * bias), px - dx * .21, py - h);
        ctx.lineTo(px, py + h * .55);
      }
      ctx.globalAlpha = alpha * (.17 + world.spring * .14 + .09 * edge);
      ctx.fillStyle = branchLight;
      ctx.fill();
      if (world.snowpack > .04) {
        ctx.globalAlpha = alpha * world.snowpack * (.41 + .15 * edge);
        ctx.fillStyle = snow;
        ctx.fill();
      }
    }
    ctx.globalAlpha = alpha;
  }
}

function composeCabin() {
  const { width, height, groundAt } = shoreComposition;
  const cabinWidth = Math.min(210, Math.max(98, width * .145), height * .44, width * .31);
  const scale = cabinWidth / 100;
  const x = width * .105;
  // The receding foundation follows the same perspective as the roof and walls.
  let y = height * .916;
  for (const [px, py] of house.foundation) y = Math.max(y, groundAt(x + px * scale) - py * scale + 12);
  return { width: cabinWidth, scale, x, y };
}

const cabinComposition = composeCabin();
let lastCabinLayout;
export function cabinLayout(width, height) {
  if (lastCabinLayout?.viewportWidth === width && lastCabinLayout?.viewportHeight === height) return lastCabinLayout;
  const frame = foregroundFrame(width, height);
  lastCabinLayout = {
    viewportWidth: width, viewportHeight: height,
    width: cabinComposition.width * frame.scale,
    scale: cabinComposition.scale * frame.scale,
    x: frame.x + cabinComposition.x * frame.scale,
    y: frame.y + cabinComposition.y * frame.scale,
  };
  return lastCabinLayout;
}

// Grass grows in sheltered pockets. Each tuft follows the same gust front as
// the pines, with the heavier seed heads trailing the tips of the blades.
const tufts = [
  [275, 30, 8], [295, 9, 12], [309, 13, 7], [326, 61, 6],
  [386, 34, 7], [403, 40, 10], [415, 37, 6], [460, 81, 9],
  [479, 22, 8], [492, 10, 15], [510, 12, 8], [552, 56, 12],
  [573, 46, 7], [619, 17, 14], [633, 14, 10], [681, 12, 6],
];

function drawGrasses(ctx, terrain, world, time) {
  const green = material([11, 24, 24], [74 + 51 * world.autumn, 96 + 26 * world.spring, 60], world, .5);
  const straw = material([24, 34, 32], [168, 158, 102], world, .65);
  const shade = material([5, 14, 17], [38, 54, 43], world, .4);
  const alpha = ctx.globalAlpha;
  for (const [x, inset, h] of tufts) {
    const y = terrain.groundAt(x) + inset;
    const wind = windHere(world, x) * windDirection(world);
    const phase = time * 1.63 - x * .027;
    ctx.globalAlpha = alpha * .53;
    for (let layer = 0; layer < 2; layer++) {
      ctx.fillStyle = layer ? green : shade;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const spread = Math.sin(i * 5.16 + x + layer * 1.3);
        const height = h * (.68 + Math.cos(x + i * 1.85 + layer) * .29);
        const sway = wind * (.38 + .24 * Math.sin(phase + spread));
        const dx = (spread * .73 + sway) * height;
        const px = x + spread * h * .78, py = y + layer + spread * 1.65;
        ctx.moveTo(px - .85, py);
        ctx.quadraticCurveTo(px + dx * .26 - 1, py - height * .72, px + dx, py - height);
        ctx.quadraticCurveTo(px + dx * .26 + .35, py - height * .7, px + .6, py);
      }
      ctx.fill();
    }
    if (h < 12) continue;
    ctx.globalAlpha = alpha * .59;
    ctx.strokeStyle = straw;
    ctx.fillStyle = straw;
    ctx.lineWidth = .54;
    for (let i = 0; i < 3; i++) {
      const lean = (i - 1) * .52 + wind * (.25 + .27 * Math.sin(phase - .57 + i * .31));
      const length = h * (1.15 + .21 * Math.cos(x + i * 4.1));
      const px = x + 4 * (i - 1), tip = px + lean * length, top = y - length;
      ctx.beginPath();
      ctx.moveTo(px, y);
      ctx.quadraticCurveTo(px + (tip - px) * .14, y - length * .68, tip, top);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(tip, top, .77, 2.34, Math.atan(lean * 2.5), 0, TAU);
      ctx.fill();
    }
  }
  ctx.globalAlpha = alpha;
}

function shore(ctx, terrain, x, y, size, flicker, world, time) {
  const { width, height, points, groundAt } = terrain;
  const earth = ctx.createLinearGradient(0, height * .80, 0, height);
  earth.addColorStop(0, material([11, 21, 25], [83 + 31 * world.autumn, 99 + 14 * world.spring, 73], world, .5));
  earth.addColorStop(.55, material([7, 15, 20], [59 + 21 * world.autumn, 71 + 12 * world.spring, 59], world, .35));
  earth.addColorStop(1, material([4, 11, 16], [41, 55, 48], world, .25));
  polygon(ctx, [...points, [0, height]], earth);

  ctx.save();
  ctx.clip();
  const bounce = world.skyLight;
  if (bounce.amount > .006) {
    ctx.save();
    ctx.globalAlpha *= bounce.amount * (.48 + .32 * world.wetness);
    const light = bounce.color.map(Math.round).join(',');
    glow(ctx, x + 148 + 22 * Math.sin(time * .18), y - 71, 304,
      [[0, `rgba(${light},.37)`], [.46, `rgba(${light},.17)`], [1, `rgba(${light},0)`]], .38);
    ctx.restore();
  }
  ctx.save();
  ctx.globalAlpha *= world.fire;
  glow(ctx, x, y + size * .2, size * 5.5, [[0, `rgba(214, 130, 58, ${.18 * flicker})`], [.45, 'rgba(161, 98, 45, .045)'], [1, 'rgba(161, 98, 45, 0)']], .38);
  ctx.restore();

  drawWetGround(ctx, terrain, world, time);
  if (world.dream?.kind === 'afternoon') drawAfternoonGround(ctx, cabinComposition, world.dream);
  // Low-contrast grass breaks up the clearing without a detached platform shape.
  ctx.strokeStyle = material([17, 28, 27], [88, 105, 69], world, .35);
  ctx.lineWidth = .7;
  ctx.globalAlpha *= .32;
  ctx.beginPath();
  for (let index = 0; index < 147; index += 1) {
    const gx = ((index * .61803398875) % 1) * width * .52;
    const edge = groundAt(gx) + 9;
    const gy = edge + ((index * .41421356237) % 1) * Math.max(0, height - edge - 3);
    const bend = windHere(world, gx) * windDirection(world) * (1.3 + Math.sin(time * 1.24 - gx * .018));
    ctx.moveTo(gx - 2, gy); ctx.lineTo(gx + bend, gy - 2.5);
    ctx.moveTo(gx, gy); ctx.lineTo(gx + 3 + bend, gy - 1.5);
  }
  ctx.stroke();
  ctx.restore();
  drawGrasses(ctx, terrain, world, time);
}

function drawGroundShadows(ctx, terrain, layout, lights, time, world, viewportWidth) {
  const casters = terrain.trees.map(tree => {
    const sway = treeSway(tree.height, tree.phase, time, windHere(world, tree.x, tree.distant ? .88 : .92), windDirection(world));
    return { x: tree.x, y: tree.base,
      vertices: [[0, 0], [-.18, .17], [-.11, .45], [-.055, .73], [0, 1],
        [.055, .73], [.11, .45], [.18, .17]].map(([x, h]) =>
        [tree.x + x * tree.height + sway * h * h, tree.base, h * tree.height]) };
  });
  casters.push({ x: layout.x, y: layout.y,
    vertices: cabinShadowVertices.map(([x, y, h]) =>
      [layout.x + x * layout.scale, layout.y + y * layout.scale, h * layout.scale]) });
  const fire = terrain.fire;
  casters.push({ x: fire.x, y: fire.y, fire: true,
    vertices: [[-1.2, .25, 0], [1.2, .25, 0], [.7, -.1, .3], [-.7, -.1, .3]]
      .map(([x, y, h]) => [fire.x + x * fire.size, fire.y + y * fire.size, h * fire.size]) });
  ctx.save();
  polygon(ctx, [...terrain.points, [0, terrain.height]]);
  ctx.clip();
  const opacity = ctx.globalAlpha;
  for (const caster of casters) for (const light of lights) {
    if (caster.fire && light.kind === 'fire') continue;
    const falloff = light.kind === 'fire'
      ? clamp(1 - Math.hypot(caster.x - light.x, caster.y - light.y) / light.radius) ** 2 : 1;
    if (light.alpha * falloff < .002) continue;
    const source = lightAt(light, caster.x, viewportWidth);
    const points = shadowHull(caster.vertices.map(vertex => projectShadow(vertex, source)));
    const tip = points.reduce((furthest, p) => Math.hypot(p[0] - caster.x, p[1] - caster.y)
      > Math.hypot(furthest[0] - caster.x, furthest[1] - caster.y) ? p : furthest, [caster.x, caster.y + 1]);
    const gradient = ctx.createLinearGradient(caster.x, caster.y, ...tip);
    gradient.addColorStop(0, 'rgba(2, 11, 16, .85)');
    gradient.addColorStop(.78, 'rgba(2, 11, 16, .40)');
    gradient.addColorStop(1, 'rgba(2, 11, 16, 0)');
    // A broad sky softens the shadow away from its contact. Shear two
    // faint copies about the foot, keeping the root in the same place.
    const alpha = opacity * light.alpha * falloff;
    const length = Math.hypot(tip[0] - caster.x, tip[1] - caster.y);
    const soft = length > 44 && alpha > .02 && !caster.fire && light.kind !== 'fire';
    ctx.globalAlpha = alpha * (soft ? .36 : 1);
    polygon(ctx, points, gradient);
    if (soft) {
      const spread = Math.min(.065, 12 / length);
      ctx.globalAlpha = alpha * .23;
      for (const sign of [-spread, spread]) {
        polygon(ctx, points.map(([x,y]) => [x - sign * (y - caster.y), y + sign * (x - caster.x)]), gradient);
      }
    }
  }
  ctx.restore();
}

function entryStone(ctx, stone, world) {
  polygon(ctx, stone.front, material([24, 36, 34], [112, 122, 103], world, .3));
  polygon(ctx, stone.side, material([17, 30, 30], [78, 94, 83], world, .3));
  polygon(ctx, stone.top, material([29, 39, 35], [124, 132, 113], world, .3));
}

function cabin(ctx, { scale, x, y }, world, time) {
  const life = cabinLife(world);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // A thin plume is backlit against the needles. Heat lingers after
  // dawn and the higher curls carry the earlier gust downwind.
  const draft = (.55 * world.houseLight + .45 * world.cold) * (1 - .72 * world.rain);
  if (draft > .025) {
    const mouth = house.chimneyCap;
    const cx = (mouth[0][0] + mouth[2][0]) * .5, cy = (mouth[0][1] + mouth[2][1]) * .5;
    const breeze = windHere(world, x + scale * cx, .93);
    for (let i = 0; i < 10; i++) {
      const phase = time * .107 + i * .1;
      const q = phase - Math.floor(phase);
      const flow = 57 * breeze * q * q + q * 5 * Math.sin(time * .83 - q * 6);
      const opacity = .115 * draft * (1 - q) * smooth(0, .16, q);
      glow(ctx, cx + flow, cy - q * (43 - 9 * breeze),
        2 + q * 11, [[0, `rgba(174,184,187,${opacity})`], [1, 'rgba(174,184,187,0)']], 1.53);
    }
  }

  if (life.front > .01) {
    // A warm patch on the grass, interrupted by the window mullion.
    ctx.save();
    ctx.globalAlpha *= life.front * .29;
    const light = ctx.createLinearGradient(0, 4, 0, 22);
    light.addColorStop(0, '#ffb44c');
    light.addColorStop(.46, '#f9ab497a');
    light.addColorStop(1, '#bd6f2100');
    const offset = life.lamp * 1.7;
    for (const left of [-37, -24]) {
      polygon(ctx, [[left, 4], [left + 11, 4], [left + 8 + offset, 22], [left - 5 + offset, 22]], light);
    }
    ctx.restore();
  }

  // Contact follows the foundation's actual edges, rather than a detached oval.
  polygon(ctx, [[-49, 3], [18, 3], [51, -9], [51, -4], [19, 8], [-49, 8]],
    material([5, 13, 16], [46, 59, 43], world, .3));
  entryStone(ctx, entryGeometry.lower, world);
  ctx.strokeStyle = 'rgba(2, 9, 12, .26)';
  ctx.lineWidth = .65;
  ctx.beginPath(); ctx.moveTo(...entryGeometry.lower.contact[0]); ctx.lineTo(...entryGeometry.lower.contact[1]); ctx.stroke();
  glow(ctx, -3, 5, 48, [[0, `rgba(244, 180, 91, ${.14 * life.entry})`], [.45, `rgba(216, 143, 62, ${.055 * life.entry})`], [1, 'rgba(216, 143, 62, 0)']], .23);
  polygon(ctx, house.foundationTop, material([29, 39, 35], [123, 131, 112], world, .4));
  polygon(ctx, house.foundationFront, material([21, 32, 31], [112, 122, 103], world, .4));
  polygon(ctx, house.foundationSide, material([15, 28, 28], [78, 94, 83], world, .4));
  ctx.strokeStyle = 'rgba(2, 9, 12, .34)';
  ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.moveTo(-47, 5); ctx.lineTo(18, 5); ctx.lineTo(49, -6.76); ctx.stroke();
  ctx.strokeStyle = material([13, 24, 25], [63, 79, 69], world, .4);
  ctx.lineWidth = .65;
  ctx.beginPath();
  for (const joint of [-33, -19, 14]) { ctx.moveTo(joint, 0); ctx.lineTo(joint, 5); }
  for (const joint of [31, 43]) {
    const top = -1 - (joint - 18) * 11.76 / 31;
    ctx.moveTo(joint, top); ctx.lineTo(joint, top + 6);
  }
  ctx.stroke();

  // A gable, one timber facade and a shaded side wall establish modest volume.
  // Opaque underpainting prevents antialiased shared edges from exposing the sky.
  polygon(ctx, house.bodySilhouette, material([18, 29, 28], [88, 91, 69], world, .4));
  polygon(ctx, house.facade, material([23, 32, 30], [108, 101, 75], world, .4));
  polygon(ctx, house.side, material([15, 27, 27], [72, 83, 68], world, .4));
  polygon(ctx, house.gable, material([27, 35, 31], [123, 111, 78], world, .4));
  const shelter = ctx.createLinearGradient(0, -42, 0, -8);
  shelter.addColorStop(0, 'rgba(4,10,18,.32)');
  shelter.addColorStop(1, 'rgba(4,10,18,0)');
  polygon(ctx, house.facade, shelter);
  polygon(ctx, house.side, shelter);
  ctx.strokeStyle = material([11, 24, 25], [71, 79, 61], world, .4);
  ctx.lineWidth = .46;
  for (let row = 0; row < 5; row += 1) {
    const by = -34 + row * 7;
    ctx.beginPath(); ctx.moveTo(-43, by); ctx.lineTo(17, by);
    ctx.lineTo(46, by - 11); ctx.stroke();
  }
  ctx.strokeStyle = material([31, 42, 35], [151, 137, 94], world, .4);
  ctx.lineWidth = 1.08;
  ctx.beginPath(); ctx.moveTo(-43, -37); ctx.lineTo(-43, 0);
  ctx.moveTo(17, -37); ctx.lineTo(17, -.5); ctx.stroke();

  // Roof planes share their ridge and cover the gable's complete sloping edges.
  polygon(ctx, house.roofSilhouette, material([13, 26, 30], [58, 77, 75], world, .4));
  polygon(ctx, house.roofLeft, material([18, 30, 33], [87, 102, 96], world, .4));
  polygon(ctx, house.roofRight, material([13, 26, 30], [58, 77, 75], world, .4));
  ctx.save();
  ctx.clip();
  const { color, amount } = world.skyLight;
  const reflected = color.map(Math.round).join(',');
  const slate = ctx.createLinearGradient(0, -79, 0, -35);
  slate.addColorStop(0, `rgba(${reflected},${amount * .71})`);
  slate.addColorStop(.81, `rgba(${reflected},${amount * .10})`);
  slate.addColorStop(1, 'rgba(0,10,16,.18)');
  ctx.fillStyle = slate;
  ctx.fillRect(-16, -80, 70, 50);
  ctx.lineWidth = .38;
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    const x = -14 + 35 * t, y = -68 + 31 * t;
    ctx.strokeStyle = 'rgba(2,8,16,.17)';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 29, y - 11); ctx.stroke();
    ctx.strokeStyle = `rgba(${reflected},${.035 + amount * .14})`;
    ctx.beginPath(); ctx.moveTo(x, y + .4); ctx.lineTo(x + 29, y - 10.6); ctx.stroke();
  }
  ctx.restore();
  polygon(ctx, house.roofFrontEdge, material([20, 33, 34], [99, 114, 102], world, .4));
  polygon(ctx, house.roofSideEdge, material([7, 22, 26], [39, 60, 58], world, .4));
  ctx.strokeStyle = material([35, 48, 47], [137, 154, 137], world, .4);
  ctx.lineWidth = .8;
  ctx.beginPath(); ctx.moveTo(...house.ridge[0]); ctx.lineTo(...house.ridge[1]); ctx.stroke();
  drawWetRoof(ctx, house, world);
  // The shaft is cut by the same roof plane; flashing covers its intersection.
  polygon(ctx, house.flashing, material([11, 25, 29], [56, 76, 74], world, .4));
  polygon(ctx, house.chimneySilhouette, material([22, 34, 32], [105, 119, 102], world, .4));
  polygon(ctx, house.chimneyFront, material([27, 38, 36], [119, 127, 108], world, .4));
  polygon(ctx, house.chimneySide, material([17, 31, 31], [76, 96, 88], world, .4));
  polygon(ctx, house.chimneyCapEdge, material([24, 36, 34], [101, 116, 99], world, .4));
  polygon(ctx, house.chimneyCap, material([35, 46, 41], [152, 156, 132], world, .4));

  const frame = material([24, 35, 31], [96, 85, 57], world, .35);
  polygon(ctx, [[-37, -32], [-11, -32], [-11, -8], [-37, -8]], frame);
  drawCabinWindows(ctx, world, life, frame);
  drawNest(ctx, world, world.motion);
  ctx.strokeStyle = frame; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-24, -30); ctx.lineTo(-24, -10);
  ctx.moveTo(-35, -20); ctx.lineTo(-13, -20); ctx.stroke();
  glow(ctx, -24, -20, 29, [[0, `rgba(246, 184, 86, ${.10 * life.front})`], [.35, `rgba(238, 156, 62, ${.035 * life.front})`], [1, 'rgba(238, 156, 62, 0)']]);

  polygon(ctx, [[-6, -30], [10, -30], [10, 0], [-6, 0]], material([12, 25, 26], [72, 77, 56], world, .35));
  ctx.strokeStyle = material([27, 37, 30], [111, 107, 73], world, .35);
  ctx.lineWidth = .9;
  ctx.beginPath(); ctx.moveTo(-2, -28); ctx.lineTo(-2, -.5);
  ctx.moveTo(6, -28); ctx.lineTo(6, -.5); ctx.stroke();
  ctx.fillStyle = material([42, 48, 36], [166, 152, 101], world, .35);
  ctx.beginPath(); ctx.arc(6.2, -13, .9, 0, TAU); ctx.fill();
  entryStone(ctx, entryGeometry.upper, world);
  // Every artificial-light contribution follows the shared world's houseLight.
  ctx.fillStyle = `rgba(251, 192, 104, ${.48 * life.entry})`;
  ctx.fillRect(-5.5, -.3, 15, .9);
  const spill = ctx.createLinearGradient(0, 0, 0, 21);
  spill.addColorStop(0, `rgba(242, 179, 88, ${.15 * life.entry})`);
  spill.addColorStop(1, 'rgba(226, 146, 60, 0)');
  polygon(ctx, [[-5, 1], [9, 1], [20, 21], [-14, 21]], spill);
  ctx.strokeStyle = material([12, 24, 23], [65, 86, 47], world, .3);
  ctx.lineWidth = .8;
  for (const [gx, gy] of [[-45, 7], [-36, 7], [24, 4], [37, -.6], [48, -4]]) {
    ctx.beginPath(); ctx.moveTo(gx - 2, gy); ctx.lineTo(gx - 2.5, gy - 3);
    ctx.moveTo(gx, gy + .3); ctx.lineTo(gx + .4, gy - 4);
    ctx.moveTo(gx + 1.3, gy); ctx.lineTo(gx + 2.6, gy - 2.5); ctx.stroke();
  }
  ctx.restore();
}

function fire(ctx, x, y, size, time, flicker, world) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);

  // The flattened ash bed and contact shadow anchor every stone to the ledge.
  ctx.fillStyle = 'rgba(2, 6, 8, .32)';
  ctx.beginPath(); ctx.ellipse(.04, .25, 1.22, .39, .04, 0, TAU); ctx.fill();
  ctx.fillStyle = material([11, 17, 17], [61, 65, 49], world, .3);
  ctx.beginPath(); ctx.ellipse(0, .10, 1.05, .30, .04, 0, TAU); ctx.fill();

  const direction = windDirection(world);
  const wind = (direction * .18 + Math.sin(time * .63) * .07 + Math.sin(time * 1.07 + .7) * .025) * world.wind;
  // Smoke and sparks are fixed populations animated exclusively by scene time.
  for (let index = 0; index < 5; index += 1) {
    const cycle = time * .062 + index / 5;
    const phase = cycle - Math.floor(cycle);
    const sx = phase * (.4 * direction * world.wind + wind * 4) + Math.sin(phase * 5.5 + time * .31) * phase * .28 * world.wind;
    const sy = -1.08 - phase * 3.2;
    const alpha = Math.sin(phase * Math.PI) * .035 * world.fire;
    glow(ctx, sx, sy, .28 + phase * .63, [[0, `rgba(163, 164, 145, ${alpha})`], [1, 'rgba(163, 164, 145, 0)']], .65 + phase * .6);
  }

  function stone(dx, dy, rx, ry, front) {
    const floats = world.dream?.kind === 'gravity' && dx > .51;
    if (floats) {
      const age = world.dream.age;
      const first = dx > .9;
      const rise = smooth(first ? 2 : 8, first ? 15 : 27, age);
      const fall = Math.min(1, Math.max(0, (age - 51.4) / (first ? 2.53 : 2.17)));
      const lift = rise * (1 - fall * fall);
      const height = (first ? 4.9 : 2.7) + .39 * Math.sin(age * .68 + dx * 8);
      ctx.save();
      ctx.translate(dx + lift * (dx + .36 * Math.sin(age * .57)), dy - height * lift);
      ctx.rotate(lift * (.42 * Math.sin(age * .7) + (first ? .9 : -1.1)));
      ctx.translate(-dx, -dy);
    }
    const gradient = ctx.createLinearGradient(dx, dy - ry, dx, dy + ry);
    gradient.addColorStop(0, front ? material([35, 45, 40], [137, 139, 119], world, .4, [113, 96, 70]) : material([28, 41, 37], [115, 125, 104], world, .4, [77, 78, 62]));
    gradient.addColorStop(1, material([16, 29, 27], [65, 80, 66], world, .3, [25, 39, 32]));
    polygon(ctx, [[dx - rx, dy], [dx - rx * .55, dy - ry], [dx + rx * .38, dy - ry * .9], [dx + rx, dy + ry * .1], [dx + rx * .5, dy + ry], [dx - rx * .55, dy + ry * .8]], gradient);
    if (world.wetness + world.lightning > .02) {
      const glint = (.08 + .42 * world.skyLight.amount) * world.wetness + .29 * world.lightning;
      glow(ctx, dx - .09 * rx, dy - .58 * ry, .68 * rx,
        [[0, `rgba(214,229,225,${glint})`], [1, 'rgba(214,229,225,0)']], .28);
    }
    if (floats) ctx.restore();
  }
  [[-.76, -.05, .29, .14], [-.35, -.24, .29, .14], [.18, -.26, .27, .13], [.70, -.12, .29, .17], [.92, .17, .25, .15]].forEach(([dx, dy, rx, ry]) => stone(dx, dy, rx, ry, false));
  glow(ctx, 0, .08, .9, [[0, `rgba(255, 142, 43, ${.28 * world.fire})`], [.6, `rgba(220, 82, 24, ${.08 * world.fire})`], [1, 'rgba(220, 82, 24, 0)']], .32);

  ctx.lineCap = 'round';
  ctx.strokeStyle = material([25, 31, 27], [93, 77, 54], world, .3, [100, 66, 41]); ctx.lineWidth = .20;
  ctx.beginPath(); ctx.moveTo(-.58, .02); ctx.lineTo(.47, .32); ctx.stroke();
  ctx.strokeStyle = material([36, 37, 28], [124, 100, 64], world, .3, [144, 91, 51]); ctx.lineWidth = .17;
  ctx.beginPath(); ctx.moveTo(-.54, .27); ctx.lineTo(.53, -.08); ctx.stroke();
  ctx.strokeStyle = `rgba(232, 133, 52, ${.65 * world.fire})`; ctx.lineWidth = .035;
  ctx.beginPath(); ctx.moveTo(-.41, .02); ctx.lineTo(.39, .25); ctx.moveTo(-.39, .21); ctx.lineTo(.43, -.03); ctx.stroke();
  for (let index = 0; index < 6; index += 1) {
    ctx.fillStyle = `rgba(255, ${138 + index * 10}, 59, ${(.5 + Math.sin(time * 3 + index) * .15) * world.fire})`;
    ctx.beginPath(); ctx.arc(Math.sin(index * 12.3) * .35, .06 + Math.cos(index * 7.4) * .10, .035 + index % 2 * .013, 0, TAU); ctx.fill();
  }

  // Each tongue rises from a fixed coal. The tip carries the older,
  // wind-bent part of the flame, while the root is sheltered by the stone.
  if (world.fire > .002) {
    ctx.save();
    ctx.globalAlpha *= world.fire;
    ctx.scale(1, .23 + .77 * Math.sqrt(world.fire));
    const gust = .18 * Math.sin(time * 2.1) + .095 * Math.sin(time * 3.8);
    const lean = wind * 1.45 + gust * (.38 + world.wind);
    glow(ctx, lean * .62, -.47, 1.72, [[0, 'rgba(255,169,59,.46)'],
      [.38, 'rgba(255,99,31,.21)'], [1, 'rgba(255,102,27,0)']], .88);
    const flame = ctx.createLinearGradient(0, .08, 0, -1.6);
    flame.addColorStop(0, '#ff942e');
    flame.addColorStop(.26, '#ffbc51');
    flame.addColorStop(.59, '#ff7823');
    flame.addColorStop(1, 'rgba(255,121,42,.16)');
    const heat = ctx.createLinearGradient(0, .11, 0, -.91);
    heat.addColorStop(0, '#fff9d5');
    heat.addColorStop(.38, '#ffe188');
    heat.addColorStop(1, 'rgba(255,193,63,.03)');
    for (let i = 0; i < 7; i++) {
      const beat = time * (4.5 + .41 * i) + i * 2.41;
      const root = [.30, -.32, -.13, .09, -.19, .16, -.03][i];
      const reach = [.82, .69, 1.37, 1.06, .61, .48, .9][i] * flicker
        * (1 + .19 * Math.sin(beat) + .11 * Math.cos(beat * 1.47));
      const waist = .13 * Math.sin(beat - .68) + lean * .46;
      const tip = (lean + .19 * Math.sin(beat - 1.94)) * reach;
      const breadth = i < 4 ? .23 : .14;
      ctx.fillStyle = i < 4 ? flame : heat;
      ctx.beginPath();
      ctx.moveTo(root - breadth * .70, .10);
      ctx.bezierCurveTo(root - breadth * 1.6, -.24 * reach, root + waist - .04, -.48 * reach,
        root + tip, -reach);
      ctx.bezierCurveTo(root + waist + breadth * .43, -.60 * reach,
        root + breadth * 1.43, -.17 * reach, root + breadth * .58, .11);
      ctx.fill();
    }
    glow(ctx, 0, .04, 1.12, [[0, '#fffdd1de'], [.31, '#ffb63394'], [1, '#f4721300']], .33);
    ctx.restore();
  }

  [[-.65, .37, .29, .15], [-.08, .47, .34, .18], [.52, .39, .29, .17]].forEach(([dx, dy, rx, ry]) => stone(dx, dy, rx, ry, true));
  for (let index = 0; index < 12; index += 1) {
    const cycle = time * (.105 + index * .003) + index * .273;
    const phase = cycle - Math.floor(cycle);
    const ex = Math.sin(phase * 6 + index * 2.9) * (.16 + phase * .43) + phase * (.7 * direction + wind * 3);
    const ey = -.55 - phase * (2.5 + index % 4 * .3);
    const alpha = Math.sin(phase * Math.PI) * .60 * world.fire;
    ctx.fillStyle = `rgba(246, ${151 + index % 4 * 17}, 78, ${alpha})`;
    ctx.beginPath(); ctx.ellipse(ex, ey, .022 + index % 3 * .005, .033 + index % 2 * .010, -.3, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

/** CSS pixels and scene time in seconds; optional world values default to night. */
export function drawCamp(context, { width, height, time = 0, world = {}, motion = 1, coast }) {
  if (!context || width <= 0 || height <= 0) return;
  const ctx = context;
  const frame = foregroundFrame(width, height);
  const terrain = shoreComposition;
  const { x, y, size } = terrain.fire;
  const layout = cabinComposition;
  const flicker = .94 + Math.sin(time * 5.4) * .055 + Math.sin(time * 8.7) * .035;
  const weather = conditions(world);
  weather.motion = motion;
  weather.scale = frame.scale;
  weather.aspect = width / height;
  weather.windScale = frame.scale / width;
  ctx.save();
  ctx.translate(frame.x, frame.y);
  ctx.scale(frame.scale, frame.scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.save();
  ctx.globalAlpha *= weather.fire;
  glow(ctx, x, y - size * .4, size * 6.8, [[0, `rgba(231, 133, 54, ${.13 * flicker})`], [.35, 'rgba(186, 101, 37, .028)'], [1, 'rgba(186, 101, 37, 0)']]);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha *= 1 - (world.anomaly?.ebb ?? world.anomaly?.tide ?? world.tale?.ebb ?? 0);
  if (ctx.globalAlpha > .001) drawTidalSecrets(ctx, terrain, weather, { width, height, frame, coast, motion });
  ctx.restore();
  shore(ctx, terrain, x, y, size, flicker, weather, time);
  world.tale?.ground?.(ctx, terrain, layout, world);
  drawStrand(ctx, terrain, world, motion);
  // Celestial positions remain relative to the actual visible sky after fitting.
  drawGroundShadows(ctx, terrain, layout, groundLights({ ...world, fire: weather.fire }, terrain.fire, flicker), time, weather, width / frame.scale);
  for (const tree of terrain.trees) {
    ctx.fillStyle = `rgba(2, 11, 14, ${tree.distant ? .12 : .20})`;
    ctx.beginPath(); ctx.ellipse(tree.x, tree.base + .7, tree.height * .035, tree.height * .009, 0, 0, TAU); ctx.fill();
    pine(ctx, tree.x, tree.base, tree.height, tree.phase, time,
      { ...weather, wind: windHere(weather, tree.x, tree.distant ? .88 : .92) }, tree.distant);
  }
  const clearing = (world.weatherStory?.clearing ?? 0) * (1 - .76 * weather.wind);
  if (clearing > .02) {
    const tint = weather.skyTint.map(Math.round).join(',');
    for (let i = 0; i < 6; ++i) {
      const phase = time * .047 + i / 6;
      const q = phase - Math.floor(phase);
      const opacity = Math.sin(q * Math.PI) * clearing * .25;
      glow(ctx, -55 + i * 55 + q * weather.wind * 94, 837 - q * (58 + 22 * Math.sin(i)),
        96 + q * 64, [[0, `rgba(${tint},${opacity})`], [1, `rgba(${tint},0)`]], .22 + .25 * q);
    }
  }
  cabin(ctx, layout, weather, time);
  if (weather.dream?.kind === 'afternoon') drawAfternoonFlight(ctx, layout, weather.dream);
  fire(ctx, x, y, size, time, flicker, { ...weather, wind: windHere(weather, x) });
  if (world.memory?.flotsam || world.anomaly?.kind === 'gravity') drawDebris(ctx, terrain, world, motion);
  ctx.restore();
}

// A compact side view of the same headland, for receding copies. Use the
// original timber frame, roof, stones and trees at each level of the fold.
export function drawCape(ctx) {
  const scene = conditions({ daylight: .033, fog: .06, night: 1, houseLight: 1,
    wind: .29, fire: 1, rain: 0, seconds: 0, twilight: .34, coverage: .23 });
  ctx.save();
  ctx.translate(560, 495);
  const ground = [[-560,4],[-480,-27],[-428,-47],[-322,-78],[-215,-94],
    [-104,-90],[-40,-77],[114,-73],[224,-74],[319,-56],[411,-30],[522,4]];
  polygon(ctx, ground, '#081215');
  for (const tree of shoreComposition.trees) {
    const x = tree.x * 1.38 - 358;
    pine(ctx, x, -43 - 19 * Math.cos(x*.007), tree.height, tree.phase, 0, scene, tree.distant);
  }
  cabin(ctx, { ...cabinComposition, x: 38, y: -62 }, scene, 0);
  fire(ctx, 243, -59, 32, 0, 1, scene);
  ctx.restore();
}
