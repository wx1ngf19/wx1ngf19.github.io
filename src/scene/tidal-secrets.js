const TAU = Math.PI * 2;
const clamp = value => Math.max(0, Math.min(1, value));
const blend = (a, b, amount) => a.map((value, index) => value + (b[index] - value) * amount);

function tone(night, day, world) {
  let lit = blend(night, day, world.daylight);
  lit = lit.map((value, index) => value + [5, 9, 11][index] * world.moonlight * (1 - world.daylight));
  const haze = world.fog * .25;
  return `rgb(${blend(lit, world.skyTint, haze).map(Math.round).join(',')})`;
}

function polygon(ctx, points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

/** Fixed near-shore bedrock; the rising water clips its thickness from below. */
export function tidalRockLayout(terrain, tide) {
  return [[.300, 20, 14, 1.4], [.337, 15, 10.5, 3.1], [.357, 11, 8, 5.2]].map(([fraction, radius, height, phase]) => {
    const x = terrain.width * fraction;
    const base = terrain.groundAt(x) - 5;
    const water = base - .9 - clamp(tide ?? .5) * 85
      + Math.sin((phase + (tide ?? .5)) * 2) * .18;
    return { x, base, radius, height, phase, water };
  });
}

/** Draw before the opaque shore so the real terrain always covers the inner foot. */
export function drawTidalSecrets(ctx, terrain, world, time) {
  const rocks = tidalRockLayout(terrain, world.tide);
  for (const rock of rocks) {
    const { x, base, radius: r, height: h, phase } = rock;
    const top = base - h;
    // Even the lowest tide and a receding wave leave the foot under water.
    const water = Math.min(base - .7, rock.water + Math.sin(time * .37 + phase) * .38 * world.wind);
    if (water <= top - 1) continue;
    const corners = [[x - r, base - h * .57], [x - r * .52, top],
      [x + r * .40, top + h * .07], [x + r, base - h * .49],
      [x + r * .51, base - h * .08], [x - r * .60, base]];
    ctx.save();
    ctx.beginPath(); ctx.rect(x - r - 2, top - 2, r * 2 + 4, Math.max(0, water - top + 2)); ctx.clip();
    // Facets share their vertices, with a low wet side and a receding upper face.
    polygon(ctx, corners, tone([12, 27, 31], [61, 81, 75], world));
    ctx.clip();
    polygon(ctx, [corners[0], corners[1], corners[2], corners[3],
      [x + r * .32, base - h * .33], [x - r * .52, base - h * .29]],
    tone([22, 37, 39], [107, 118, 98], world));
    polygon(ctx, [corners[3], corners[4], corners[5],
      [x - r * .52, base - h * .29], [x + r * .32, base - h * .33]],
    tone([9, 22, 28], [49, 69, 65], world));
    // Old, nonluminous incisions become legible only when the top is fully exposed.
    const revealed = clamp((water - top - h * .50) / (h * .28));
    if (revealed > .01) {
      const stars = [[-.37, -.64], [-.12, -.77], [.08, -.53], [.36, -.65], [.50, -.45]];
      ctx.globalAlpha *= revealed * (.32 + world.daylight * .28 + world.moonlight * .10);
      ctx.strokeStyle = tone([38, 53, 53], [162, 164, 135], world);
      ctx.lineWidth = .55;
      ctx.beginPath();
      stars.forEach(([sx, sy], index) => index ? ctx.lineTo(x + sx * r, base + sy * h) : ctx.moveTo(x + sx * r, base + sy * h));
      ctx.stroke();
      ctx.fillStyle = tone([45, 60, 58], [180, 178, 146], world);
      for (const [sx, sy] of stars) { ctx.beginPath(); ctx.ellipse(x + sx * r, base + sy * h, .62, .32, -.24, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    // The submerged cut edge is dark and local to each stone, never a coast contour.
    ctx.strokeStyle = `rgba(3,18,23,${.42 + world.daylight * .08})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(x - r, water - .20); ctx.lineTo(x + r, water - .20); ctx.stroke();
    ctx.restore();
  }
}
