import { cabinLayout } from '../camp.js?v=reverie-24';
import { foregroundFrame, shoreGeometry } from '../geometry/shore.js?v=reverie-8';
import { entryGeometry } from '../geometry/cabin.js?v=reverie-8';
import { SEA_LEVEL, sampleWind, smooth } from '../../world/time.js?v=reverie-23';

const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const passage = (p, a, b, c, d) => smooth(a, b, p) * (1 - smooth(c, d, p));

function facet(ctx, ink, points) {
  ctx.fillStyle = ink;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

function light(ctx, x, y, radius, color, alpha, squash = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, squash);
  const beam = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  beam.addColorStop(0, color);
  beam.addColorStop(1, color + '00');
  ctx.fillStyle = beam;
  ctx.globalAlpha *= alpha;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();
}

// Keep the vanishing point fixed. During the middle passage the original
// cabin is still drawn, just far enough away to read as a single light.
export function coastTransform(width, height, world, motion) {
  if (world.dream?.kind !== 'departure' || motion < .5) return null;
  const dolly = world.dream.offshore;
  if (!dolly) return null;
  const scale = 1 - dolly * .972;
  return { scale, x: width * .263 * (1 - scale), y: height * (1 - SEA_LEVEL) * (1 - scale), alpha: 1 };
}

// This part of the island is normally below and left of the viewport.
// Continue its waterline around the visible headland as the camera pulls out.
export function drawFarShore(ctx, width, height, world) {
  const frame = foregroundFrame(width, height);
  ctx.save();
  ctx.translate(frame.x, frame.y);
  ctx.scale(frame.scale, frame.scale);
  const bank = [[-666, 995], [-544, 973], [-408, 906], [-235, 873], [-113, 831],
    [0, 820], [440, 866], [604, 958], [764, 999], [701, 1007], [529, 1019],
    [374, 1016], [244, 1042], [101, 1051], [1, 1046], [-233, 1030], [-358, 1015], [-512, 1018]];
  // Continue the camp's exact earth gradient through the old frame edge.
  const dark = ctx.createLinearGradient(0, 800, 0, 1000);
  function ground(rgb) {
    const tint = rgb.map((v, i) => mix(v + [9, 15, 19][i] * world.moonlight,
      world.skyTint[i] * 255, world.fog * .25));
    return 'rgb(' + tint.join(',') + ')';
  }
  dark.addColorStop(0, ground([11, 21, 25]));
  dark.addColorStop(.55, ground([7, 15, 20]));
  dark.addColorStop(1, ground([4, 11, 16]));
  light(ctx, 46, 1023, 700, '#08121f', .58, .12);
  facet(ctx, dark, bank);
  for (let i = 0; i < 18; i++) {
    const x = -94 - i * 23;
    const y = 842 + i * 8.7;
    const h = (1 - i / 20) * (131 + 115 * Math.cos(2.29 * i) ** 2);
    const tip = x - .056 * h;
    const r = h * .19;
    facet(ctx, i % 3 ? '#071015' : '#0e1a1e', [[x - r, y], [x - .51 * r, y - h * .38],
      [x - r * .71, y - h * .34], [tip, y - h], [x + r * .64, y - h * .32],
      [x + .35 * r, y - h * .39], [x + r, y]]);
  }
  for (let i = 0; i < 44; i++) {
    const x = (i * .618034 % 1 - .5) * 1110;
    const y = 1055 - Math.abs(x - 107) * .061 + (i * .311 % 1) * 47;
    ctx.fillStyle = i % 4 ? 'rgba(15,39,55,.41)' : 'rgba(156,202,230,.21)';
    ctx.fillRect(x + Math.sin(world.seconds + i) * 9, y, 14 + 8 * Math.sin(i), 1.3);
  }
  ctx.restore();
}

// The hinge is fixed on the left jamb. Its free edge recedes into the room.
function doorway(ctx, cabin, p) {
  const open = passage(p, 0, .033, .074, .126);
  if (open <= 0) return;
  const turn = open * 1.37;
  const edge = -6 + 16 * Math.cos(turn);
  const depth = Math.sin(turn) * 3;
  ctx.save();
  ctx.translate(cabin.x, cabin.y);
  ctx.scale(cabin.scale, cabin.scale);
  ctx.globalAlpha *= smooth(0, .12, open);
  const room = ctx.createLinearGradient(0, -30, 0, 0);
  room.addColorStop(0, '#572f26');
  room.addColorStop(.71, '#dfa362');
  room.addColorStop(1, '#ffe8aa');
  ctx.fillStyle = room;
  ctx.fillRect(-6, -30, 16, 30);
  facet(ctx, '#422c24', [[10, -30], [8.1, -27], [8.1, -3], [10, 0]]);
  facet(ctx, '#212020', [[-6, -30], [edge, -30 + depth], [edge, -depth], [-6, 0]]);
  ctx.fillStyle = '#f8c272';
  ctx.fillRect(edge - .9, -14, .8, 1.1);
  ctx.globalAlpha *= open;
  light(ctx, 3, -10, 32, '#ffba6f', .28);
  const spill = ctx.createLinearGradient(0, 0, 0, 28);
  spill.addColorStop(0, 'rgba(255,197,112,.46)');
  spill.addColorStop(1, 'rgba(255,168,66,0)');
  facet(ctx, spill, [[edge, 0], [10, 0], [26, 28], [-32, 28]]);
  ctx.restore();
}

// The gunwales cross in front of the double fold. Drawing the water image
// from the same vertices preserves roll and the position of the lit crease.
function folds(ctx, detailed) {
  const stern = [-56, -24], bow = [56, -29], peak = [3, -47];
  const keel = [-3, -1], aft = [-31, -1], fore = [30, -1], seam = [2, -12];
  facet(ctx, '#9c7a5e', [stern, [-19, -23], [28, -24], bow, fore, aft]);
  facet(ctx, '#705255', [stern, [-18, -23], [-29, -14]]);
  facet(ctx, '#614554', [[24, -23], bow, [29, -16]]);
  facet(ctx, '#f0c180', [[-35, -7], peak, [34, -5]]);
  const fold = ctx.createLinearGradient(-15, -35, 11, -8);
  fold.addColorStop(0, '#fffde3');
  fold.addColorStop(1, '#f4bd75');
  facet(ctx, fold, [[-32, -10], peak, seam]);
  facet(ctx, '#bc8470', [peak, [29, -13], seam]);
  facet(ctx, '#f9cd93', [peak, [6, -12], seam]);
  const paper = ctx.createLinearGradient(0, -21, 0, 0);
  paper.addColorStop(0, '#fff8dd');
  paper.addColorStop(1, '#a5c1ca');
  facet(ctx, paper, [stern, seam, bow, fore, aft]);
  facet(ctx, '#d0ac8c', [stern, seam, keel]);
  facet(ctx, '#f3dcc2', [stern, keel, aft]);
  facet(ctx, '#faf4d9', [seam, bow, keel]);
  facet(ctx, '#c9b6aa', [keel, [37, -17], fore]);
  facet(ctx, '#fff7ca', [stern, [2, -13.5], bow, [2, -11.5]]);
  if (!detailed) return;
  ctx.lineWidth = .55;
  ctx.strokeStyle = '#fff8d6';
  ctx.beginPath();
  ctx.moveTo(-24, -18);
  ctx.lineTo(...peak);
  ctx.lineTo(23, -22);
  ctx.stroke();
  // A small brass impression of the homepage's wave and star.
  ctx.strokeStyle = '#946547';
  ctx.lineWidth = .72;
  ctx.beginPath();
  ctx.moveTo(-31, -11);
  ctx.bezierCurveTo(-29, -10, -29, -5, -27, -5);
  ctx.bezierCurveTo(-25, -5, -25, -10, -24, -10);
  ctx.bezierCurveTo(-22, -10, -22, -5, -21, -5);
  ctx.quadraticCurveTo(-19, -5, -18, -10);
  ctx.stroke();
  facet(ctx, '#896447', [[-18, -13], [-17.4, -11.6], [-16, -11], [-17.4, -10.4],
    [-18, -9], [-18.6, -10.4], [-20, -11], [-18.6, -11.6]]);
}

// Follow the two broad wave trains from ocean.js. Sample elevation and slope
// separately so the keel rises through a crest just as the bow levels out.
function surface(world, x, y, width, height) {
  const depth = y / height + SEA_LEVEL - 1;
  const wx = (x - width * .5) / height * 2.5 / (depth + .090);
  const wy = .56 / (depth + .034);
  const [a, b, c, d] = world.waves;
  const [heading, swell] = world.gust;
  const wind = sampleWind(world, x / width, y / height);
  const dx = Math.cos(heading) * .26, dy = 1 + Math.sin(heading) * .17;
  const norm = Math.hypot(dx, dy);
  const main = (wx * dx + wy * dy) / norm * 2.5 + 1.1;
  const cross = (wx * (.1 - .8 * dx / norm) + wy) * 1.61 + .8;
  const rise = .72 * (b * Math.sin(main) - a * Math.cos(main))
    + .28 * (d * Math.sin(cross) - c * Math.cos(cross));
  const slope = .74 * (b * Math.cos(main) + a * Math.sin(main))
    - .26 * (d * Math.cos(cross) + c * Math.sin(cross));
  return { rise: -rise * (.018 + .015 * swell + .012 * wind),
    roll: -slope * (.056 + .04 * wind) * Math.cos(heading), wind };
}

function skiff(ctx, x, y, size, angle, age, floating, wind) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 112, size / 112);
  ctx.rotate(angle);
  if (floating > 0) {
    ctx.save();
    ctx.globalAlpha *= floating;
    light(ctx, 0, 3, 132, '#4aa6c2', .14, .22);
    light(ctx, 0, 0, 59, '#040d23', .78, .11);
    light(ctx, 8, 6, 22, '#ffb550', .33, .65);
    // Each sliver sees the paper from a different wave slope.
    const bands = size > 60 ? 11 : 5;
    for (let i = 0; i < bands; i++) {
      ctx.save();
      const t = i / bands;
      const slope = (Math.sin(i * 2.3 - age * 2.5) + .48 * Math.cos(i - age * .87)) * (.78 + wind);
      ctx.globalAlpha *= (.43 - .36 * t) * (.87 + .12 * slope);
      ctx.beginPath();
      ctx.rect(-74, -1 + t * 36, 148, (36 - 17 * t) / bands);
      ctx.clip();
      ctx.translate(slope * (1 + t * 9), -2 + slope * t * 3);
      ctx.scale(1, -.86);
      folds(ctx, false);
      ctx.restore();
    }
    // Fading arcs break up into scattered caps on the windward side.
    const opacity = ctx.globalAlpha;
    for (let i = 0; i < 38; i++) {
      const u = (age * .32 + i * .618034) % 1;
      const side = i % 2 ? 1 : -1;
      const start = i * 2.4 + age * .09;
      ctx.strokeStyle = i % 4 ? '#9aeaff' : '#ffd887';
      ctx.lineWidth = .39 + .42 * (1 - u);
      ctx.globalAlpha = opacity * Math.sin(Math.PI * u) * (.54 - .36 * u);
      ctx.beginPath();
      ctx.ellipse(-4 + side * wind * u * 12, .3 + Math.sin(i) * u * 3,
        26 + u * (106 + 38 * wind), 1 + u * 14, -.024 * side, start, start + .27 + .34 * (i % 3));
      ctx.stroke();
    }
    for (let i = 0; i < 27; i++) {
      const wave = Math.sin(age * 1.6 - i * 1.5);
      ctx.fillStyle = i % 3 ? '#c6e9ec' : '#ffdfa5';
      ctx.globalAlpha = opacity * (.29 + .25 * wave);
      ctx.fillRect(-37 + i * 2.69 + 1.4 * wave, .6 * wave - .6, 1.7 + wave, .65);
    }
    ctx.restore();
  }
  light(ctx, 1, -22, 97, '#ffba66', .13);
  folds(ctx, size > 52);
  light(ctx, 8, -18, 29, '#ffb54b', .47);
  light(ctx, 8, -18, 8 + 3 * Math.sin(age * 1.7), '#fffaaf', .8);
  ctx.restore();
}

// The hull leaves a path of foam that changes into stardust at sea.
function spray(ctx, x, y, size, p, age, motion) {
  if (p <= .14 || p >= .896 || motion < .5) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  const strength = passage(p, .14, .18, .835, .896);
  const course = 1 - smooth(.58, .77, p) * 2;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 182; i++) {
    const t = (age * (.088 + .037 * Math.sin(i)) + i * .618034) % 1;
    const lift = (i * .7548777 % 1) ** 3;
    const dx = -(.23 + 3.2 * t) * course + t * Math.sin(i * 2.731) * .28;
    const dy = t * (.12 * Math.sin(i) - lift * t) + .057 * Math.sin(t * 9 + i) * t;
    const r = .0028 + .008 * (i * .233 % 1) ** 4;
    ctx.globalAlpha = strength * Math.sin(Math.PI * t) * .86;
    ctx.fillStyle = i % 3 ? '#91d6ff' : '#ffc879';
    ctx.fillRect(dx, dy, r, r);
  }
  ctx.restore();
}

// Nine lights leave the boat and settle on its silhouette in the sky.
const stars = [[-55, -24], [-29, 0], [-1, 1], [29, -1], [55, -29], [22, -18],
  [4, -47], [-22, -18], [-55, -24], [2, -12], [55, -29]];

function constellation(ctx, width, height, world, memory, boat) {
  const visibility = memory * world.night * (1 - world.coverage) * (1 - world.fog);
  if (visibility < .01) return;
  const size = Math.min(width, height);
  const phase = world.seconds * .009;
  const p = boat ? world.dream.progress : 1;
  const cx = width * (.46 + .16 * Math.sin(phase)), cy = height * (.34 + .14 * Math.cos(phase));
  const turn = -.14 + .23 * Math.cos(phase), scale = size * .0013;
  const c = Math.cos(turn) * scale, s = Math.sin(turn) * scale;
  ctx.save();
  ctx.transform(c, s, -s, c, cx, cy);
  ctx.strokeStyle = '#9ad1ed';
  ctx.lineWidth = 650 / size;
  ctx.globalAlpha *= visibility * smooth(.676, .72, p) * (.13 + .31 * (1 - smooth(.74, .83, p)));
  ctx.beginPath();
  for (const [x, y] of stars) ctx.lineTo(x, y);
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 10; i++) {
    if (i === 8) continue;
    const [a, b] = stars[i];
    const birth = .456 + i * .014;
    const t = smooth(birth, birth + .094, p);
    if (t <= 0) continue;
    const endX = cx + c * a - s * b, endY = cy + c * b + s * a;
    let x = endX, y = endY;
    if (t < 1) {
      for (let j = 7; j >= 0; j--) {
        const u = Math.max(0, t - .004 * j);
        x = mix(boat.x, endX, u) + Math.sin(u * Math.PI) * Math.sin(i * 1.68 + u * 3) * size * .087;
        y = mix(boat.y, endY, u);
        ctx.globalAlpha = (8 - j) * .053 * visibility * Math.sin(u * Math.PI);
        ctx.fillStyle = '#ffca82';
        ctx.fillRect(x - .6, y - .6, 1.2, 1.2);
      }
    }
    ctx.globalAlpha = visibility * smooth(0, .09, t) * (.72 + .26 * Math.cos(world.seconds * 1.52 + i));
    light(ctx, x, y, 5 + 5 * scale, t < .8 ? '#ffbc63' : '#acf2ff', .42);
    ctx.fillStyle = i % 3 ? '#bee2ff' : '#ffe3a9';
    ctx.beginPath();
    ctx.arc(x, y, Math.max(.8, scale) * (i === 6 ? 1.65 : 1.05), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function keepsake(ctx, cabin, memory, p, landing, age) {
  const flight = passage(p, .893, .91, .936, .968);
  const alpha = Math.max(memory, flight);
  if (alpha <= .001) return;
  const [stepX, stepY] = entryGeometry.lower.top[0];
  const t = smooth(.902, .949, p);
  const x = mix(landing.x, cabin.x + (stepX + 10) * cabin.scale, t);
  const y = mix(landing.y, cabin.y + (stepY + 1) * cabin.scale, t) - Math.sin(t * Math.PI) * cabin.scale * 91;
  const size = cabin.scale * (1 + flight * (1 - t) * .78);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.globalAlpha *= alpha;
  if (t >= 1) {
    ctx.fillStyle = 'rgba(8,15,22,.7)';
    ctx.beginPath();
    ctx.ellipse(0, .18, 4.2, .62, 0, 0, TAU);
    ctx.fill();
  }
  light(ctx, 0, -2, 10 + 7 * flight, '#ffd9a7', .16 + flight * .48);
  ctx.rotate((1 - t) * TAU + .13);
  for (let i = 0; i < 9; i++) {
    const theta = (i - 4) * .29;
    const length = 4.42 - .85 * Math.abs(theta);
    ctx.fillStyle = i % 2 ? '#d78c68' : '#ffddb0';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * Math.sin(theta - .25), -length * Math.cos(theta - .25),
      length * Math.sin(theta), -length * Math.cos(theta));
    ctx.lineTo(length * Math.sin(theta + .18), -length * Math.cos(theta + .18));
    ctx.fill();
  }
  light(ctx, .2, -2, 2.6, '#fff3cf', .6 + .18 * Math.sin(age * 1.45));
  ctx.restore();
}

export function drawDeparture(ctx, width, height, world, motion) {
  const voyage = world.dream?.kind === 'departure' ? world.dream : null;
  const memory = world.memory?.shell ?? 0;
  if (!voyage && !memory) return;
  const cabin = cabinLayout(width, height);
  const unit = Math.min(width, height);
  const shore = shoreGeometry(width, height);
  const shoreScale = shore.frame.scale;
  const landingX = 603 * shoreScale;
  const landing = { x: landingX, y: shore.groundAt(landingX) - 16 * Math.max(.72, shoreScale) };
  if (!voyage) {
    constellation(ctx, width, height, world, memory * (1 - (world.dream?.strength ?? 0)));
    keepsake(ctx, cabin, memory, 1, landing, world.seconds);
    return;
  }
  const { progress: p, age } = voyage;
  doorway(ctx, cabin, p);
  const offshore = passage(p, .14, .27, .74, .902);
  const close = passage(p, .25, .429, .68, .83);
  const fly = smooth(.04, .14, p);
  const floating = smooth(.14, .153, p) * (1 - smooth(.886, .902, p));
  const widthAtDoor = 12 * cabin.scale;
  const small = Math.max(19, widthAtDoor * 1.3);
  const widthAtSea = Math.min(.225 * width, .18 * unit + 16);
  const scale = mix(mix(widthAtDoor, small, fly), widthAtSea, close);
  const x = mix(mix(cabin.x + 3 * cabin.scale, landing.x, fly),
    width * (.559 + .044 * Math.sin(age * .085) * close * motion), offshore);
  const lift = Math.sin(fly * Math.PI) * 138 * shoreScale;
  // Move the waterline down the frame as the boat fills the foreground,
  // keeping the keel and the reflected folds below the vanishing point.
  const waterline = height * (1 - SEA_LEVEL + .037 + .054 * close);
  const baseline = mix(mix(cabin.y - 4 * cabin.scale, landing.y, fly) - lift, waterline, offshore);
  const wave = floating > 0 ? surface(world, x, baseline, width, height) : null;
  const opacity = passage(p, .027, .05, .895, .913);
  const y = baseline + (wave?.rise ?? 0) * floating * scale * motion;
  const angle = motion * ((wave?.roll ?? 0) * floating + .27 * Math.sin(fly * TAU) * Math.sin(age * .85));
  if (opacity > .001) {
    ctx.save();
    ctx.globalAlpha *= opacity;
    spray(ctx, x, y, scale, p, age, motion);
    skiff(ctx, x, y, scale, angle, age, floating, wave?.wind ?? 0);
    ctx.restore();
  }
  const coast = coastTransform(width, height, world, motion);
  if (coast) {
    const lampX = coast.x + (cabin.x - 24 * cabin.scale) * coast.scale;
    const lampY = coast.y + (cabin.y - 20 * cabin.scale) * coast.scale;
    const warmth = (1 - smooth(.035, .64, coast.scale)) * (.88 + .12 * Math.sin(age * .78));
    light(ctx, lampX, lampY, 16, '#ffac59', warmth * .36);
    light(ctx, lampX, lampY, 3.2, '#fff3c3', warmth);
  }
  constellation(ctx, width, height, world, smooth(.45, .52, p),
    motion > .5 ? { x: x + .07 * scale, y: y - .16 * scale } : null);
  keepsake(ctx, cabin, memory, p, landing, world.seconds);
}
