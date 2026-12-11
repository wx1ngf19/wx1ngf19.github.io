import { SEA_LEVEL, sampleWind, smooth } from '../../world/time.js?v=reverie-23';
import { blossomTip, drawBlossom } from './blossom.js?v=reverie-1';

const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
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
function pose(w, h, world, motion, lag = 0) {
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
  const base = pose(w, h, world, motion);
  const [x, y] = blossomTip(world, motion, base.position);
  return [base.x + x * base.scale, base.y + (y - base.lift) * base.scale];
}

function flank(x) {
  for (let i = 1; i < ridge.length; i++) {
    const [x1, y1] = ridge[i], [x0, y0] = ridge[i - 1];
    if (x <= x1) return mix(y0, y1, (x - x0) / (x1 - x0));
  }
  return 0;
}

// Test a finite disc against the same basalt outline as the visible island.
// Its shadow falls across the specular path on the viewer's side of the sea.
export function waterLight(width, height, world, motion, source, radius) {
  if (!world.memory.ridge || source[1] > SEA_LEVEL + .21) return 1;
  const island = pose(width, height, world, motion);
  const x = (source[0] * width - island.x) / island.scale;
  const y = ((1 - source[1]) * height - island.y) / island.scale + island.lift;
  const r = radius * height / island.scale;
  const inside = smooth(-182 - r, -182 + r, x) * (1 - smooth(160 - r, 160 + r, x));
  return 1 - inside * smooth(-r, r, y - flank(x));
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
  const mist = Math.min(.85, .085 + world.fog * .88 + world.rain * .24);
  const sky = world.skyTint;
  const light = world.moonlight;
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
    shadow: tint(30, 57, 69), rock: tint(52, 79, 85), seam: tint(84, 107, 106),
    forest: tint(38, 77, 75), mist: tint(67, 100, 93), crowns: tint(91, 119, 96),
    skin: tint(39, 77, 93), belly: tint(94, 135, 139), edge: tint(136, 172, 157),
    silver: tint(138, 163, 137, .15), pale: tint(210, 210, 189, .6),
    sunlit: tint(254, 246, 220, 1), carriedLight,
  };
}

function timber(ctx, colors, wind, time) {
  // A narrow strip of distant conifers rises behind the basalt ledges.
  for (let row = 0; row < 2; row++) {
    const count = row ? 79 : 115;
    ctx.fillStyle = row ? colors.forest : colors.mist;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const n = 117 * i + row;
      const x = -150 + (i + noise(n)) / count * 276;
      const y = flank(x) + 3;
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
  facet(ctx, colors.rock, [...ridge, [151, 7], [-165, 8]]);
  facet(ctx, colors.mist, [...ridge.slice(3, 15), [-7, -42], [-47, -35], [-80, -22], [-116, -19]]);
  facet(ctx, colors.shadow, [[-148, -2], [-82, -24], [-65, -21], [-23, -36],
    [14, -33], [56, -42], [29, -26], [13, -11], [-54, -2]]);
  facet(ctx, colors.forest, [[-75, -13], [-36, -17], [11, -37], [40, -40],
    [77, -31], [113, -15], [65, -22], [12, -17]]);
  for (let i = 0; i < 33; i++) {
    const x = -130 + 8 * i, y = flank(x) * (.19 + .49 * noise(i * 71));
    const face = 5 + noise(i * 53) * 19;
    facet(ctx, i % 4 ? colors.rock : colors.seam,
      [[x - face, y * .7], [x, y], [x - face * .9, y * .41], [x - 1.75 * face, 3]]);
    facet(ctx, colors.shadow, [[x, y], [x + face * .37, y * .68], [x - face * .6, 4], [x - 1.75 * face, 3]]);
    for (let j = 0; j < 5; j++) {
      const dx = noise(i * 37 + j) * face;
      const px = x - dx, py = y + dx * .15;
      const height = Math.min(py - flank(px) + 12, 4 + noise(i * 59 + j) * 9);
      facet(ctx, j === 2 ? colors.mist : colors.forest,
        [[px - 2.3, py + 1], [px, py - height], [px + 2.5, py + .6]]);
    }
    oval(ctx, i % 5 ? colors.forest : colors.crowns, x - 3, y, face * .36, 1.7, -.17);
  }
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
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * detail);
  canvas.height = Math.ceil(h * detail);
  return { canvas, ctx: canvas.getContext('2d') };
}

function paintIsland(base, world, motion) {
  const bloom = world.memory.bloom;
  const asleep = base.awake === 0;
  const stamp = asleep && !bloom ? Math.floor(world.seconds * 6) * 4 : Math.floor(world.seconds * 24);
  plate ??= layer(width, height);
  if (plate.stamp === stamp && plate.asleep === asleep && plate.motion === motion) return plate.canvas;
  const { canvas, ctx } = plate;
  // A pine tip moves a fraction of a pixel while the blossoms flutter.
  // Keep the cliffs and their slower forest on a smaller reusable layer.
  hillside ??= layer(360, 110);
  const slow = Math.floor(world.seconds * 6);
  if (hillside.stamp !== slow || hillside.motion !== motion) {
    const paint = hillside.ctx;
    hillside.colors = palette(world);
    paint.setTransform(detail, 0, 0, detail, 190 * detail, 100 * detail);
    paint.clearRect(-190, -100, 360, 110);
    timber(paint, hillside.colors, sampleWind(world, base.position, .72) * motion, world.seconds);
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
  if (bloom) drawBlossom(ctx, colors, world, motion, base.position);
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
    const past = pose(w, h, world, motion, age);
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

export function drawRidge(ctx, w, h, world, motion = 1) {
  if (!world.memory) return;
  const base = pose(w, h, world, motion);
  const { x, y, lift, scale, awake, going, coming } = base;
  if (going || coming) wake(ctx, w, h, world, motion);
  if ((!going && !coming && !world.memory.ridge) || x - 272 * scale > w || x + 241 * scale < 0) return;
  const canvas = paintIsland(base, world, motion);
  const time = world.seconds;
  const opacity = ctx.globalAlpha;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top - lift, width, lift - top);
  ctx.clip();
  ctx.drawImage(canvas, left, top - lift, width, height);
  if (awake > 0) {
    ctx.translate(0, -lift);
    falls(ctx, base, time, world.daylight + .18);
  }
  ctx.restore();
  // Sample the silhouette from the very same frame for its broken reflection.
  const reflection = opacity * (.44 - .2 * world.wind - .18 * world.fog);
  const stretch = .56;
  // Include the highest blossoms even as the island rises. Flip each strip
  // about the water plane, then break up the image with passing waves.
  const extent = lift - top;
  const strips = 36;
  const delta = extent / strips;
  ctx.save();
  ctx.scale(1, -1);
  for (let i = 0; i < strips; i++) {
    const s = i * delta;
    const ripple = (1.6 + .16 * s) * Math.sin(i * 3.7 + time * 1.31) * motion * (.38 + world.wind);
    ctx.globalAlpha = reflection * (1 - i / strips) ** (1.04 + world.wind * 1.2);
    ctx.drawImage(canvas, 0, (lift - top - s - delta) * detail, canvas.width, delta * detail,
      left + ripple, -(s + delta) * stretch, width, delta * stretch + .1);
  }
  ctx.restore();
  const light = .1 + world.daylight * .78 + world.moonlight * .13 + awake * world.night * .16;
  ctx.lineWidth = .84;
  ctx.strokeStyle = '#c3f3f6';
  for (let i = 0; i < 48; i++) {
    const q = ((noise(i * 751) + time * .115) % 1 + 1) % 1;
    const u = noise(i * 31);
    const px = mix(-169, 147, u) + awake * (u - .5) * 135 - 33 * q * awake;
    const py = q * q * (5 + awake * 21) + noise(i + 465) * 2;
    ctx.globalAlpha = opacity * light * (.37 + awake * .49) * Math.sin(q * Math.PI);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px - 7, py + 1, px - 11 - 21 * q, py);
    ctx.stroke();
  }
  ctx.restore();
}
