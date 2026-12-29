import { cloudAt, fbm, smooth } from '../world/time.js?v=reverie-27';
import { makeCanvas } from './canvas.js';
import { eaveDrop } from '../world/rainfront.js?v=reverie-5';

const TAU = Math.PI * 2;
const clamp = value => Math.max(0, Math.min(1, value));
const blend = (a, b, amount) => a.map((value, index) => value + (b[index] - value) * amount);

function tone(night, day, world) {
  const lit = blend(night, day, world.daylight)
    .map((value, index) => value + [9, 15, 19][index] * world.moonlight * (1 - world.daylight));
  const haze = world.fog * .25;
  return `rgb(${blend(lit, world.skyTint, haze).map(Math.round).join(',')})`;
}

function polygon(ctx, points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

// A fixed, shallow relief shared by all weather. Snow collects behind
// humps and thins on the exposed lip. Bake it once, only in winter.
let drift;
function snowDrift(terrain) {
  const layer = makeCanvas();
  layer.width = 194;
  layer.height = 50;
  const ctx = layer.getContext('2d');
  const image = ctx.createImageData(layer.width, layer.height);
  for (let x = 0; x < layer.width; x++) {
    const crest = (terrain.groundAt(4 * x) - 800) / 4;
    for (let y = Math.floor(crest); y < layer.height; y++) {
      const i = 4 * (x + y * layer.width);
      const q = fbm(.069 * x, .25 * y - .14 * crest);
      const patch = smooth(.24, .64, q + .13 * Math.exp((crest-y) * .4));
      image.data.set([219, 230, 232, Math.round(255 * patch)], i);
    }
  }
  ctx.putImageData(image, 0, 0);
  return layer;
}

/** Rain leaves small hollows reflective after the rain itself has moved on. */
export function drawWetGround(ctx, terrain, world, time) {
  const wetness = world.wetness ?? 0;
  const snow = world.snowpack ?? 0;
  const dew = (world.dew ?? 0) * (1 - wetness * .75);
  if (wetness < .015 && dew < .015 && snow < .015) return;
  const { width, height } = terrain;
  ctx.save();
  polygon(ctx, [...terrain.points, [0, height]]);
  ctx.clip();
  ctx.fillStyle = `rgba(7, 23, 26, ${wetness * .12})`;
  ctx.fillRect(0, height * .8, width * .54, height * .2);
  if (snow > .015) {
    const ice = tone([38, 54, 65], [188, 207, 212], world);
    const cover = ctx.createLinearGradient(0, 815, 0, height);
    cover.addColorStop(0, ice);
    cover.addColorStop(1, tone([25, 37, 48], [145, 166, 173], world));
    ctx.globalAlpha = .48 * snow;
    ctx.fillStyle = cover;
    ctx.fillRect(0, 800, 775, 200);
    drift ??= snowDrift(terrain);
    ctx.globalAlpha = snow * (.04 + world.daylight * .39 + world.moonlight * .07);
    ctx.drawImage(drift, 0, 800, 776, 200);
  }
  const visibility = wetness ** 1.23 * (1 - snow) * .58;
  if (visibility > .008) for (const [fraction, depth, size, phase] of [[.191, .969, 31, .4], [.32, .987, 19, 2.1], [.404, .978, 26, 4.7]]) {
    const x = width * fraction, y = height * depth;
    const radius = size * (.44 + .56 * wetness);
    const ry = 1.15 + radius * .113;
    ctx.globalAlpha = visibility;
    // Sample the same moving bank as the sky. The little hollows break up
    // as they shrink, so the shoreline never reads as a row of ellipses.
    const mirror = ctx.createLinearGradient(x - radius, y, x + radius, y);
    for (let j = 0; j < 5; ++j) {
      const at = j * .25;
      const cloud = world.cloudForm ? cloudAt((x + (at - .5) * 2 * radius) * world.windScale,
        .32 + .09 * Math.sin(phase) + .004 * Math.sin(time + j), world.aspect, world) : world.coverage;
      const sky = blend([54, 91, 110], world.skyTint, .27 + .54 * cloud);
      mirror.addColorStop(at, tone([13, 28, 36], blend(sky, [227,148,85], world.twilight * .66), world));
    }
    ctx.fillStyle = mirror;
    ctx.beginPath();
    for (let i = 0; i < 32; i++) {
      const a = i * TAU / 32;
      const r = .87 + .13 * Math.sin(5 * a + phase) + .16 * Math.cos(9 * a + phase * 3);
      const dx = Math.cos(a) * r * radius;
      ctx.lineTo(x + dx, y + Math.sin(a) * r * ry - dx * .035);
    }
    ctx.closePath();
    ctx.save();
    ctx.clip();
    ctx.globalAlpha *= .68;
    ctx.fillRect(x - radius * 1.3, y - ry * 1.4, radius * 2.6, ry * 2.8);
    ctx.globalAlpha = visibility;
    ctx.fillStyle = `rgba(195, 220, 218, ${.045 + world.daylight * .21 + world.moonlight * .22 + world.lightning * .42})`;
    for (let line = 0; line < 3; line += 1) {
      const drift = Math.sin(time * (.47 + line * .08) + phase + line * 1.2) * 2;
      ctx.beginPath();
      ctx.ellipse(x + (line - 1) * radius * .31 + drift, y + drift * .71, radius * .32, .52, -.04, 0, TAU);
      ctx.fill();
    }
    ctx.lineWidth = .6;
    const fire = terrain.fire;
    const fireReflection = world.fire * clamp(1 - Math.hypot(x - fire.x, y - fire.y) / (fire.size * 6)) ** 2;
    if (fireReflection > .01) {
      ctx.strokeStyle = `rgba(244, 164, 88, ${fireReflection * .40})`;
      ctx.beginPath(); ctx.moveTo(x - radius * .25, y + Math.sin(time * 3.1 + phase) * .35);
      ctx.lineTo(x + radius * .35, y + .2); ctx.stroke();
    }
    if (world.rain > .04) {
      const pulse = ((time * .54 + phase) % 1 + 1) % 1;
      ctx.strokeStyle = `rgba(184, 212, 211, ${(1 - pulse) * world.rain * .27})`;
      ctx.beginPath(); ctx.ellipse(x + Math.sin(phase) * radius * .35, y, 1 + pulse * radius * .65, .3 + pulse * ry, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }
  // Morning moisture catches light only on a few upward grass tips.
  // The clearings remain one solid piece of land; this never follows the coast.
  if (dew > .015) {
    const lit = dew * (.025 + world.daylight * .19 + world.moonlight * .05);
    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(188, 218, 207, ${lit})`;
    for (let index = 0; index < 28; index += 1) {
      const x = width * (.022 + ((index * .61803398875) % 1) * .40);
      const edge = terrain.groundAt(x) + 13;
      const y = edge + ((index * .41421356237) % 1) * Math.max(0, height - edge - 5);
      ctx.beginPath(); ctx.ellipse(x, y, .65 + index % 3 * .16, .35, -.3, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

/** Roof sheen follows the planes; occasional residual drops fall from the eaves. */
export function drawWetRoof(ctx, roof, world) {
  const wetness = world.wetness ?? 0;
  const dew = (world.dew ?? 0) * (1 - wetness * .6);
  const frost = world.frost ?? 0;
  const residual = clamp(world.weatherStory?.drip ?? 0);
  if (wetness < .025 && dew < .025 && frost < .025 && residual < .025 && world.snowpack < .015) return;
  ctx.save();
  if (world.snowpack > .015) {
    ctx.globalAlpha = .86 * world.snowpack;
    const snow = ctx.createLinearGradient(0, -75, 3, -35);
    snow.addColorStop(0, tone([48,62,74], [226,232,230], world));
    snow.addColorStop(1, tone([21,38,47], [153,177,183], world));
    polygon(ctx, roof.roofSilhouette, snow);
  }
  ctx.globalAlpha = wetness;
  polygon(ctx, roof.roofSilhouette, 'rgba(5, 22, 29, .15)');
  for (const [plane, side] of [[roof.roofLeft, -1], [roof.roofRight, 1]]) {
    ctx.save(); polygon(ctx, plane); ctx.clip();
    const sheen = ctx.createLinearGradient(0, -78, side * 19, -42);
    const amount = .05 + .14 * world.daylight + .12 * world.moonlight + .45 * world.lightning;
    sheen.addColorStop(0, 'rgba(173,205,217,0)');
    sheen.addColorStop(.39, `rgba(173,205,217,${amount})`);
    sheen.addColorStop(1, 'rgba(173,205,217,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(-50,-81,104,49);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  for (let index = 0; index < 3; index += 1) {
    const drop = eaveDrop(world, index, world.seconds);
    if (!drop || drop.fall > 1) continue;
    const { fall, weight } = drop;
    const point = index === 0 ? roof.roofLeft[0] : index === 1 ? roof.roofRight[2]
      : blend(roof.roofRight[3], roof.roofRight[2], .58);
    const ground = index ? 5 - (point[0] - 18) * 11.76 / 31 : 5;
    const y = point[1] + 1 + fall * fall * Math.max(8, ground - point[1] - 1);
    ctx.strokeStyle = `rgba(182, 216, 214, ${weight * world.motion * (.15 + world.daylight * .34 + world.moonlight * .25) * (1 - fall * fall)})`;
    ctx.lineWidth = .48;
    ctx.beginPath(); ctx.moveTo(point[0] + Math.min(index, 1) * .7, y); ctx.lineTo(point[0] + Math.min(index, 1) * .7, Math.min(ground, y + .9 + fall * 1.3)); ctx.stroke();
  }
  // A few exposed patches frost over during cold, damp dawns. The flecks sit
  // inside each roof plane and melt continuously with the shared world clock.
  ctx.globalAlpha = 1;
  const glint = .035 + world.daylight * .34 + world.moonlight * .13;
  for (const [plane, side] of [[roof.roofLeft, -1], [roof.roofRight, 1]]) {
    ctx.save(); polygon(ctx, plane); ctx.clip();
    for (let index = 0; index < 18; index += 1) {
      const distance = .05 + ((index * .61803398875) % 1) * .90;
      const slope = .21 + ((index * .41421356237) % 1) * .73;
      const ridge = blend(roof.ridge[0], roof.ridge[1], distance);
      const eave = blend(plane[side < 0 ? 0 : 3], plane[side < 0 ? 3 : 2], distance);
      const point = blend(ridge, eave, slope);
      if (frost > .025) {
        ctx.strokeStyle = `rgba(203, 222, 216, ${frost * glint * (.5 + index % 3 * .15)})`;
        ctx.lineWidth = .48 + index % 3 * .13;
        const spread = .65 + index % 4 * .43;
        ctx.beginPath();
        ctx.moveTo(point[0] - spread, point[1] + spread * .38);
        ctx.lineTo(point[0] + spread, point[1] - spread * .38);
        ctx.moveTo(point[0] - .3, point[1] - spread * .46);
        ctx.lineTo(point[0] + .3, point[1] + spread * .46);
        ctx.stroke();
      }
      if (dew > .025 && index % 3 === 0) {
        ctx.fillStyle = `rgba(189, 217, 208, ${dew * glint * .53})`;
        ctx.beginPath(); ctx.ellipse(point[0], point[1], .48, .22, -.35, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }
  ctx.restore();
}
