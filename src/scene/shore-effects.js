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

/** Rain leaves small hollows reflective after the rain itself has moved on. */
export function drawWetGround(ctx, terrain, world, time) {
  if (world.wetness < .015) return;
  const { width, height } = terrain;
  ctx.save();
  polygon(ctx, [...terrain.points, [0, height]]);
  ctx.clip();
  ctx.fillStyle = `rgba(7, 23, 26, ${world.wetness * .12})`;
  ctx.fillRect(0, height * .8, width * .54, height * .2);
  const visibility = world.wetness ** 1.45;
  for (const [fraction, depth, radius, phase] of [[.193, .975, 24, .4], [.308, .977, 16, 2.1], [.405, .989, 22, 4.7]]) {
    const x = width * fraction, y = height * depth;
    const ry = 1.6 + radius * .065;
    ctx.globalAlpha = visibility;
    ctx.fillStyle = tone([10, 27, 34], [91, 117, 116], world);
    ctx.beginPath();
    ctx.ellipse(x, y, radius, ry, -.025, 0, TAU); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = `rgba(195, 220, 218, ${.045 + world.daylight * .16 + world.moonlight * .22})`;
    ctx.lineWidth = .7;
    for (let line = 0; line < 3; line += 1) {
      const drift = Math.sin(time * (.47 + line * .08) + phase + line * 1.2) * 2;
      ctx.beginPath();
      ctx.moveTo(x - radius * (.6 - line * .12) + drift, y - ry * .4 + line * ry * .4);
      ctx.lineTo(x + radius * (.35 + line * .13) + drift, y - ry * .4 + line * ry * .4);
      ctx.stroke();
    }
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
  ctx.restore();
}

/** Roof sheen follows the planes; occasional residual drops fall from the eaves. */
export function drawWetRoof(ctx, roof, world, time) {
  if (world.wetness < .025) return;
  ctx.save();
  ctx.globalAlpha = world.wetness;
  polygon(ctx, roof.roofSilhouette, 'rgba(5, 22, 29, .15)');
  for (const [plane, side] of [[roof.roofLeft, -1], [roof.roofRight, 1]]) {
    ctx.save(); polygon(ctx, plane); ctx.clip();
    ctx.strokeStyle = `rgba(180, 210, 207, ${.035 + world.daylight * .10 + world.moonlight * .12})`;
    ctx.lineWidth = .42;
    for (let index = 0; index < 5; index += 1) {
      const distance = .12 + index * .17;
      const ridge = blend(roof.ridge[0], roof.ridge[1], distance);
      const eave = blend(plane[side < 0 ? 0 : 3], plane[side < 0 ? 3 : 2], distance);
      ctx.beginPath();
      ctx.moveTo(...blend(ridge, eave, .22));
      ctx.lineTo(...blend(ridge, eave, .71));
      ctx.stroke();
    }
    ctx.restore();
  }
  const strength = clamp((world.wetness - .20) * 1.25) * (.35 + world.rain * .65);
  if (strength > .015) for (let index = 0; index < 2; index += 1) {
    const point = index ? roof.roofRight[2] : roof.roofLeft[0];
    const cycle = 9.3 + index * 4.7;
    const phase = ((time + index * 4.1) % cycle + cycle) % cycle;
    if (phase > .7) continue;
    const fall = phase / .7;
    const ground = index ? -6.76 : 5;
    const y = point[1] + 1 + fall * fall * Math.max(8, ground - point[1] - 1);
    ctx.strokeStyle = `rgba(182, 216, 214, ${strength * (.15 + world.daylight * .34 + world.moonlight * .25) * (1 - fall)})`;
    ctx.lineWidth = .48;
    ctx.beginPath(); ctx.moveTo(point[0] + index * .7, y); ctx.lineTo(point[0] + index * .7, Math.min(ground, y + .9 + fall * 1.3)); ctx.stroke();
  }
  ctx.restore();
}
