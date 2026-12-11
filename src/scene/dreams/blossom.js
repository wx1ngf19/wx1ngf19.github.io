import { sampleWind } from '../../world/time.js?v=reverie-23';

const TAU = 2 * Math.PI;
const rootY = -51;
const sprays = [
  // Branch tips, crown width and depth, inclination. Keep skylight in the forks.
  [-55, -82, 9, 4, -.22], [-41, -95, 9, 5, -.32], [-32, -99, 8, 4, -.22],
  [-12, -104, 12, 6, -.15], [1, -103, 7, 4, .12], [9, -93, 11, 5, -.12],
  [-49, -87, 7, 4, .04], [-38, -81, 10, 5, -.12], [-25, -94, 10, 6, -.34],
  [-5, -90, 12, 6, .06], [17, -83, 9, 4, .15], [4, -81, 10, 5, -.3],
  [-14, -78, 7, 4, -.31], [-18, -101, 8, 5, .03],
];

// Every fork starts on its parent. Width tapers along the grain of each limb.
const limbs = [
  [[-31, -51, 3.6], [-26, -62, 2.7], [-28, -70, 2.3], [-20, -83, 1.8], [-21, -92, 1.3], [-12, -104, .25]],
  [[-28, -70, 1.9], [-38, -75, 1.15], [-48, -75, .83], [-55, -82, .22]],
  [[-48, -75, .81], [-47, -81, .56], [-49, -87, .16]],
  [[-38, -75, .86], [-38, -81, .2]],
  [[-24, -77, 1.33], [-32, -85, 1.1], [-38, -88, .65], [-41, -95, .21]],
  [[-32, -85, .81], [-30, -93, .58], [-32, -99, .25]],
  [[-21, -92, .91], [-25, -94, .3]],
  [[-17, -97, .67], [-18, -101, .15]],
  [[-18, -96, .98], [-6, -98, .61], [1, -103, .21]],
  [[-20, -83, 1.6], [-8, -86, 1.2], [1, -91, .67], [9, -93, .2]],
  [[-8, -86, .83], [-5, -90, .22]],
  [[-26, -62, 1.9], [-17, -71, 1.34], [-6, -72, 1.05], [6, -77, .65], [17, -83, .2]],
  [[-17, -71, .95], [-14, -78, .23]],
  [[6, -77, .67], [4, -81, .19]],
];

function breeze(world, motion, position) {
  const t = world.seconds;
  const wind = motion * sampleWind(world, position, .72);
  const bend = wind * (2.5 + 2.35 * Math.sin(t * 1.23) + 1.5 * Math.sin(t * 2.04 + .7));
  return (x, y) => {
    const flex = Math.max(0, (rootY - y) / 54);
    const flutter = wind * flex * Math.sin(t * 2.35 - x * .098 + y * .077);
    return [x + flex * flex * bend + .84 * flutter,
      y + flex * bend * .13 + flutter * (x + 28) * .044];
  };
}

export function blossomTip(world, motion, position) {
  return breeze(world, motion, position)(...sprays[3]);
}

// Build the fine silhouettes once. Each spray has shadow, silver leaves,
// clusters of flowers and a few loose petals catching the rim light.
function foliage([, , width, height], index) {
  let state = 25997 + index * 5323;
  const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  const paths = Array.from({ length: 5 }, () => new Path2D());
  for (let i = 0; i < 23; i++) {
    const a = i * 2.4, radius = Math.sqrt(random());
    const x = Math.cos(a) * width * radius, y = Math.sin(a) * height * radius;
    const layer = y > height * .33 ? 0 : i % 2 + 1;
    const leaf = paths[layer];
    const span = 1.4 + 2 * random();
    leaf.moveTo(x - span, y + 1);
    leaf.quadraticCurveTo(x - 1, y - 1.6, x + span, y - 1.6);
    leaf.quadraticCurveTo(x + .65, y + 1.7, x - span, y + 1);
    if (layer === 0 || random() < .22) continue;
    for (let j = 0; j < 5; j++) {
      const px = x + random() * 4.8 - 2.4, py = y - random() * 3.65;
      const r = .53 + random() * .95;
      const path = paths[py < y - 2.4 ? 4 : 3];
      path.moveTo(px, py);
      path.ellipse(px, py, r, .48 + random() * .52, random() - .73, 0, TAU);
    }
  }
  return paths;
}

let leaves;
export function drawBlossom(ctx, colors, world, motion, position) {
  const { seconds, memory } = world;
  const point = breeze(world, motion, position);
  const wind = sampleWind(world, position, .72) * motion;
  const sun = world.solarView[0];
  ctx.save();
  ctx.globalAlpha *= memory.bloom;
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha = alpha * .46;
  ctx.fillStyle = colors.forest;
  ctx.beginPath();
  ctx.ellipse(-31 - sun * 6, -50, 12, 2, -.15, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colors.shadow;
  ctx.beginPath();
  ctx.moveTo(-40, -50);
  ctx.quadraticCurveTo(-34, -52, -29, -59);
  ctx.lineTo(-27, -56);
  ctx.quadraticCurveTo(-28, -51, -22, -50);
  ctx.lineTo(-32, -51);
  ctx.lineTo(-36, -48);
  ctx.fill();
  for (const limb of limbs) {
    const joints = limb.map(([x, y]) => point(x, y));
    for (let i = 1; i < joints.length; i++) {
      const [x, y] = joints[i - 1], [u, v] = joints[i];
      const length = Math.hypot(u - x, v - y);
      const a = limb[i - 1][2], b = limb[i][2];
      const dx = (y - v) / length, dy = (u - x) / length;
      ctx.beginPath();
      ctx.moveTo(x - a * dx, y - a * dy);
      ctx.lineTo(u - b * dx, v - b * dy);
      ctx.lineTo(u + b * dx, v + b * dy);
      ctx.lineTo(x + a * dx, y + a * dy);
      ctx.arc(x, y, a, Math.atan2(dy, dx), Math.atan2(dy, dx) + Math.PI);
      ctx.fill();
    }
  }
  // A glancing edge of light and low brush break up the foot of the trunk.
  ctx.strokeStyle = colors.seam;
  ctx.lineWidth = .86;
  ctx.beginPath();
  ctx.moveTo(-32 + sun * 3, -51);
  for (const [x, y, r] of limbs[0].slice(1, 4)) {
    const [px, py] = point(x, y);
    ctx.lineTo(px + sun * r * .77, py);
  }
  ctx.stroke();
  for (let i = 0; i < 18; i++) {
    const x = -47 + i * 1.8;
    const y = -48 - .13 * (x + 36) + 1.3 * Math.sin(i * 2.6);
    const height = 1.1 + Math.cos(i * 3.8) ** 2 * 4;
    ctx.fillStyle = i % 4 ? colors.forest : colors.crowns;
    ctx.beginPath();
    ctx.moveTo(x - 1.9, y);
    ctx.lineTo(x + .5, y - height);
    ctx.lineTo(x + 1.6, y + .4);
    ctx.fill();
  }
  if (colors.carriedLight > 0) {
    const halo = ctx.createRadialGradient(-18, -89, 4, -18, -89, 42);
    halo.addColorStop(0, '#ffefbc66');
    halo.addColorStop(1, '#ffefbc00');
    ctx.globalAlpha = alpha * colors.carriedLight;
    ctx.fillStyle = halo;
    ctx.fillRect(-60, -131, 84, 84);
    ctx.globalAlpha = alpha;
  }
  leaves ??= sprays.map(foliage);
  const hues = [colors.forest, colors.crowns, colors.silver, colors.pale, colors.sunlit];
  for (let i = 0; i < sprays.length; i++) {
    const [x, y, , , angle] = sprays[i];
    const sway = wind * Math.sin(seconds * 2.8 + i * .9 - x * .086);
    ctx.save();
    ctx.translate(...point(x, y));
    ctx.rotate(angle + .105 * sway);
    for (let j = 0; j < hues.length; j++) {
      if (j === 2) ctx.translate(sway * .84, sway * .38);
      if (j === 4) ctx.translate(sun * .97, .25 * sway);
      ctx.fillStyle = hues[j];
      ctx.fill(leaves[i][j]);
    }
    ctx.restore();
  }
  // The gust carries a few petals past the darker needles below.
  if (motion > .5) {
    ctx.fillStyle = colors.sunlit;
    for (let i = 0; i < 8; i++) {
      const q = ((seconds / (6.5 + i * .45) + i * .381) % 1 + 1) % 1;
      const [x, y] = point(...sprays[i + 3]);
      const twirl = Math.sin(seconds * 3.1 + i);
      ctx.globalAlpha = alpha * Math.sin(q * Math.PI) * (.32 + wind * .63);
      ctx.beginPath();
      ctx.ellipse(x + q * (14 + wind * 58) + 3 * twirl, y + q * q * 46 + 1.4 * Math.sin(i + q * 12),
        .8 + .5 * twirl, .46, twirl, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}
