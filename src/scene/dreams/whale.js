// The head glides almost level. A delayed stroke travels down the tapering
// spine and rolls the two flukes out of the plane of the sky.
const TAU = Math.PI * 2;
let freckles;

// A fixed pattern of pale markings stays attached to the animal. A passing
// pool of light brings out different parts of it during the crossing.
function skinMarks() {
  if (freckles) return freckles;
  freckles = new Path2D();
  let state = 96701;
  function random() {
    state = Math.imul(1664525, state) + 1013904223 | 0;
    return (state >>> 0) / 4294967296;
  }
  for (let i = 0; i < 76; i++) {
    const x = -447 + random() * 608;
    const y = -71 + 78 * random() + Math.sin(x * .017) * 12;
    for (let j = 0; j < 10; j++) {
      const px = x + (random() - .5) * 49;
      const py = y + (random() - .5) * 15;
      const radius = .30 + random() ** 5 * 1.85;
      freckles.moveTo(px + radius, py);
      freckles.arc(px, py, radius, 0, TAU);
    }
  }
  return freckles;
}

function wash(ctx, x, y, radiusX, radiusY, tint) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radiusX, radiusY);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  glow.addColorStop(0, tint);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

function drawBody(ctx, beat, age) {
  const spine = 20 * Math.sin(beat - .9);
  const wrist = -42 + 72 * Math.sin(beat - 1.85);
  const tips = wrist + 44 * Math.sin(beat - 2.75);
  const roll = 98 + 30 * Math.sin(beat * .42);
  const body = new Path2D();
  body.moveTo(-453, -27);
  body.bezierCurveTo(-442, -57, -330, -58, -274, -78);
  body.bezierCurveTo(-228, -95, -163, -96, -97, -86);
  body.bezierCurveTo(-21, -76, 39, -67, 87, -63 + spine * .36);
  body.bezierCurveTo(124, -60 + spine * .55, 123, -83 + spine * .65, 151, -78 + spine * .65);
  body.quadraticCurveTo(135, -61 + spine * .7, 174, -49 + spine);
  body.bezierCurveTo(241, -26 + spine, 292, wrist - 11, 333, wrist - 15);
  body.bezierCurveTo(370, wrist - 19, 404, tips - roll, 481, tips - roll);
  body.bezierCurveTo(449, tips - roll * .70, 453, wrist - 15, 400, wrist - 2);
  body.quadraticCurveTo(390, wrist, 384, wrist + 6);
  body.bezierCurveTo(425, wrist + 4, 432, tips + roll * .67, 471, tips + roll * .88);
  body.bezierCurveTo(405, tips + roll * .89, 387, wrist + 35, 335, wrist + 18);
  body.bezierCurveTo(280, wrist + 5, 222, spine + 19, 156, spine * .60 + 34);
  body.bezierCurveTo(41, 62, -84, 122, -232, 91);
  body.bezierCurveTo(-323, 72, -390, 45, -439, 3);
  body.quadraticCurveTo(-465, -16, -453, -27);
  body.closePath();

  const skin = ctx.createLinearGradient(0, -100, 0, 105);
  skin.addColorStop(0, 'rgba(136,216,231,.44)');
  skin.addColorStop(.26, 'rgba(38,88,137,.48)');
  skin.addColorStop(.53, 'rgba(21,61,107,.53)');
  skin.addColorStop(.72, 'rgba(57,122,157,.4)');
  skin.addColorStop(.91, 'rgba(193,219,216,.44)');
  skin.addColorStop(1, 'rgba(255,235,194,.58)');
  ctx.fillStyle = skin;
  ctx.fill(body);
  ctx.save();
  ctx.clip(body);
  wash(ctx, 387, wrist, 199, 165, 'rgba(50,111,158,.53)');
  wash(ctx, 458, tips - roll, 120, 90, 'rgba(181,245,237,.66)');
  wash(ctx, 458, tips + roll, 133, 88, 'rgba(255,216,183,.50)');
  wash(ctx, -328, -68, 224, 78, 'rgba(141,228,236,.32)');

  // Pleats on the lower jaw open gradually, then vanish under the shoulder.
  const throat = ctx.createLinearGradient(-386, 72, -28, -31);
  throat.addColorStop(0, 'rgba(255,242,202,.48)');
  throat.addColorStop(.5, 'rgba(188,232,231,.35)');
  throat.addColorStop(1, 'rgba(166,220,238,0)');
  ctx.fillStyle = throat;
  ctx.beginPath();
  ctx.moveTo(-456, -21);
  ctx.bezierCurveTo(-378, 15, -287, 1, -228, 5);
  ctx.bezierCurveTo(-176, 8, -81, 34, 106, 14);
  ctx.lineTo(50, 133);
  ctx.lineTo(-460, 125);
  ctx.fill();
  const folds = ctx.createLinearGradient(-444, 0, -34, 0);
  folds.addColorStop(0, 'rgba(42,86,128,.30)');
  folds.addColorStop(.52, 'rgba(34,84,129,.22)');
  folds.addColorStop(1, 'rgba(34,84,129,0)');
  for (let i = 0; i < 11; i++) {
    const f = i / 11;
    ctx.beginPath();
    ctx.moveTo(-454 + 160 * f, -17 + 23 * f);
    ctx.bezierCurveTo(-345 + 90 * f, 89 - 73 * f, -207, 119 - 72 * f, -1, 76 - 58 * f);
    ctx.strokeStyle = folds;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  const light = -165 + Math.sin(age * .25) * 225;
  const glimmer = ctx.createRadialGradient(light, -31, 15, light, -31, 260);
  glimmer.addColorStop(0, 'rgba(245,255,242,.80)');
  glimmer.addColorStop(1, 'rgba(190,232,246,.23)');
  ctx.fillStyle = glimmer;
  ctx.fill(skinMarks());
  // Tapering caustics run along the spine and split as the back bends.
  for (let i = 0; i < 13; i++) {
    const bend = Math.sin(age * .26 + i * 2.35);
    const x = -409 + 55 * i + bend * 24;
    const y = -57 + 24 * bend + 15 * Math.sin(i * 3.38) + Math.max(0, x / 315) * (wrist + 55);
    const length = 96 + 45 * Math.sin(i * 4.2);
    const slope = Math.min(1, Math.max(0, x / 155)) * (wrist + 38) * .43;
    ctx.fillStyle = 'rgba(193,244,246,.12)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 89, y - 28, x + length, y + 20 + slope, x + length * 2, y + slope);
    ctx.bezierCurveTo(x + length, y + 29 + slope, x + 75, y - 19, x, y);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(213,249,251,.33)';
  ctx.lineWidth = 1.05;
  ctx.stroke(body);
  ctx.beginPath();
  ctx.moveTo(-452, -23);
  ctx.bezierCurveTo(-377, 7, -266, -22, -226, 0);
  ctx.strokeStyle = 'rgba(14,53,90,.45)';
  ctx.lineWidth = 2.3;
  ctx.stroke();
  ctx.fillStyle = 'rgba(5,34,55,.79)';
  ctx.beginPath();
  ctx.ellipse(-217, -5, 4.4, 2.9, .21, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(252,250,217,.95)';
  ctx.beginPath();
  ctx.arc(-218, -6, 1.2, 0, TAU);
  ctx.fill();
}

function drawFlipper(ctx, beat, near) {
  ctx.save();
  ctx.translate(near ? -156 : -198, near ? 16 : 49);
  ctx.rotate(near ? .12 * Math.sin(beat * .5) : .44 + .15 * Math.sin(beat * .5 - .6));
  if (!near) ctx.scale(.70, .63);
  const fin = new Path2D();
  fin.moveTo(-7, -8);
  fin.bezierCurveTo(78, -9, 51, 62, 163, 123);
  fin.bezierCurveTo(203, 145, 266, 166, 298, 191);
  fin.bezierCurveTo(265, 202, 202, 186, 153, 165);
  fin.quadraticCurveTo(124, 153, 117, 142);
  fin.quadraticCurveTo(93, 136, 83, 117);
  fin.quadraticCurveTo(62, 112, 48, 88);
  fin.quadraticCurveTo(29, 84, 21, 62);
  fin.bezierCurveTo(-5, 49, -22, 9, -7, -8);
  const sheen = ctx.createLinearGradient(145, 81, 66, 161);
  sheen.addColorStop(0, 'rgba(42,97,146,.72)');
  sheen.addColorStop(.36, 'rgba(129,209,218,.69)');
  sheen.addColorStop(.56, 'rgba(233,204,231,.61)');
  sheen.addColorStop(.74, 'rgba(255,235,188,.72)');
  sheen.addColorStop(1, 'rgba(196,247,237,.83)');
  ctx.fillStyle = sheen;
  ctx.fill(fin);
  const edge = ctx.createLinearGradient(0, 0, 50, 76);
  edge.addColorStop(0, 'rgba(236,255,243,0)');
  edge.addColorStop(1, 'rgba(236,255,243,.55)');
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.35;
  ctx.stroke(fin);
  ctx.clip(fin);
  wash(ctx, -12, 2, 90, 86, 'rgba(39,83,135,.82)');
  wash(ctx, 163 + 79 * Math.sin(beat * .57), 147, 82, 53, 'rgba(255,249,217,.52)');
  ctx.beginPath();
  ctx.moveTo(20, 51);
  ctx.bezierCurveTo(65, 134, 210, 193, 288, 190);
  ctx.bezierCurveTo(197, 181, 89, 137, 20, 51);
  ctx.fillStyle = 'rgba(240,255,241,.34)';
  ctx.fill();
  ctx.restore();
}

export function whalePose(width, height, dream) {
  const { progress, seed, age } = dream;
  const direction = seed > .5 ? 1 : -1;
  const span = Math.min(width * 1.09, height * 1.19);
  const beat = age * .40 + seed * TAU;
  const x = width * .5 + direction * (progress - .5) * (width + span * 1.06);
  const y = height * (.41 - .085 * Math.sin(progress * Math.PI)) + Math.sin(beat - .15) * span * .012;
  return { x, y, span, direction, beat };
}

export function drawWhale(ctx, width, height, world, dream) {
  if (dream.strength < .001) return;
  const { progress, strength, age } = dream;
  const { x, y, span, direction, beat } = whalePose(width, height, dream);
  ctx.save();
  ctx.globalAlpha *= strength;
  wash(ctx, x + width * (.5 - world.sun[0]) * .07, height * .878,
    span * .58, height * .081, 'rgba(9,27,65,.31)');
  ctx.translate(x, y);
  ctx.scale(-direction * span / 960, span / 960);
  ctx.rotate(.10 * Math.cos(progress * Math.PI) + .05 * Math.sin(beat - .9));
  paintWhale(ctx, beat, age);
  ctx.restore();
}

export function paintWhale(ctx, beat, age) {
  wash(ctx, 2, -14, 537, 173, 'rgba(157,229,247,.22)');
  drawFlipper(ctx, beat, false);
  drawBody(ctx, beat, age);
  drawFlipper(ctx, beat, true);
}
