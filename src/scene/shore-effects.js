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
  const wetness = world.wetness ?? 0;
  const dew = (world.dew ?? 0) * (1 - wetness * .75);
  if (wetness < .015 && dew < .015) return;
  const { width, height } = terrain;
  ctx.save();
  polygon(ctx, [...terrain.points, [0, height]]);
  ctx.clip();
  ctx.fillStyle = `rgba(7, 23, 26, ${wetness * .12})`;
  ctx.fillRect(0, height * .8, width * .54, height * .2);
  const visibility = wetness ** 1.45;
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
export function drawWetRoof(ctx, roof, world, time) {
  const wetness = world.wetness ?? 0;
  const dew = (world.dew ?? 0) * (1 - wetness * .6);
  const frost = world.frost ?? 0;
  const residual = clamp(world.weatherStory?.drip ?? 0);
  if (wetness < .025 && dew < .025 && frost < .025 && residual < .025) return;
  ctx.save();
  ctx.globalAlpha = wetness;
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
  const strength = Math.max(clamp((wetness - .20) * 1.25) * (.35 + world.rain * .65),
    residual * (.25 + wetness * .75));
  ctx.globalAlpha = 1;
  if (strength > .015) for (let index = 0; index < 3; index += 1) {
    const point = index === 0 ? roof.roofLeft[0] : index === 1 ? roof.roofRight[2]
      : blend(roof.roofRight[3], roof.roofRight[2], .58);
    const cycle = 9.3 + index * 4.7;
    const phase = ((time + index * 4.1) % cycle + cycle) % cycle;
    if (phase > .7) continue;
    const fall = phase / .7;
    const ground = index ? 5 - (point[0] - 18) * 11.76 / 31 : 5;
    const y = point[1] + 1 + fall * fall * Math.max(8, ground - point[1] - 1);
    ctx.strokeStyle = `rgba(182, 216, 214, ${strength * (.15 + world.daylight * .34 + world.moonlight * .25) * (1 - fall)})`;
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
