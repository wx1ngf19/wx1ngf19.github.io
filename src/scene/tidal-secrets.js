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

// Each profile runs from the submerged left foot over the crest to the right.
const outcrops = [
  { at: .315, radius: 20, height: 15, setback: 13, phase: 1.4,
    section: [[-1, 0], [-.89, .38], [-.48, .96], [-.16, 1], [.57, .74], [.86, .47], [1, 0]] },
  { at: .349, radius: 15, height: 11.5, setback: 14, phase: 3.1,
    section: [[-1, 0], [-.81, .49], [-.26, .82], [.32, 1], [.68, .9], [.91, .42], [1, 0]] },
  { at: .373, radius: 11, height: 8.5, setback: 56, phase: 5.2,
    section: [[-1, 0], [-.9, .63], [-.55, 1], [.04, .92], [.46, .6], [.85, .41], [1, 0]] },
];

export function tidalRockLayout(terrain, tide) {
  return outcrops.map(rock => {
    const x = terrain.width * rock.at;
    // On a piecewise linear bank the closest point is an endpoint or a vertex.
    // Allow room for both the foot and the broken wash spreading beyond it.
    const margin = rock.radius * 1.5;
    let edge = Math.min(terrain.groundAt(x - margin), terrain.groundAt(x + margin));
    for (const [px, py] of terrain.points) {
      if (Math.abs(x - px) < margin) edge = Math.min(edge, py);
    }
    const base = edge - rock.setback;
    return { ...rock, x, base, water: base - .9 - clamp(tide ?? .5) * 54 };
  });
}

function wash(ctx, left, right, water, depth, world, angle) {
  const x = (left + right) / 2, r = (right - left) / 2;
  const alpha = ctx.globalAlpha;
  const light = .12 + .84 * world.daylight + .23 * world.moonlight;
  ctx.save();
  ctx.fillStyle = '#031b23';
  // The dark contact dissolves into short fragments of reflected rock.
  for (let i = 0; i < 6; i++) {
    const q = i / 6, drift = Math.sin(angle + 7.8 * q);
    const span = r * (1 - q * .63 + .1 * drift);
    const y = water + q * depth * .61;
    ctx.globalAlpha = alpha * .49 * (1 - q) ** 1.6;
    ctx.beginPath();
    ctx.ellipse(x + q * drift * r * .48, y, span, .64 + depth * .04, .016 * drift, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = '#c1e5df';
  for (let i = 0; i < 3; i++) {
    const q = ((angle / TAU + i / 3) % 1 + 1) % 1;
    const y = water + q * r * .29;
    ctx.globalAlpha = alpha * light * Math.sin(q * Math.PI) * (.48 - q * .31);
    ctx.lineWidth = .54 + .3 * (1 - q);
    const sign = i === 1 ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(x - sign * r * (1 + .46 * q), y - .9);
    ctx.quadraticCurveTo(x - sign * r, y + .4, x - sign * r * (.26 + .24 * q), y + .6);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTidalSecrets(ctx, terrain, world, time) {
  if (world.tide > .32) return;
  const [s, c, u, v] = world.waves ?? [Math.sin(time * .55), Math.cos(time * .55),
    Math.sin(time * .935), Math.cos(time * .935)];
  for (const rock of tidalRockLayout(terrain, world.tide)) {
    const { x, base, radius: r, height: h, phase, section } = rock;
    // Use the two running wave phases of the sea shader even through a held sky.
    const swell = Math.sin(phase) * c - Math.cos(phase) * s;
    const chop = Math.sin(phase * 2) * v - Math.cos(phase * 2) * u;
    const water = Math.min(base - .7, rock.water - (swell + chop * .44) * (.37 + clamp(world.wind) * .83));
    const depth = water - (base - h);
    if (depth <= 0) continue;
    const corners = section.map(([dx, dy]) => [x + r * dx, base - h * dy]);
    // Intersect both slopes with the water. Foam follows the exposed section
    // instead of leaving a full-width ring as the last tip goes under.
    const ends = [];
    for (let i = 1; i < corners.length; i++) {
      const [a, b] = corners[i - 1], [p, q] = corners[i];
      if ((b > water) !== (q > water)) ends.push(a + (p - a) * (water - b) / (q - b));
    }
    if (ends.length !== 2) continue;
    const [left, right] = ends;
    ctx.save();
    ctx.globalAlpha *= clamp(depth / 1.55);
    wash(ctx, left, right, water, depth, world, phase + time * 1.31);
    ctx.beginPath();
    ctx.rect(x - r, base - h, r * 2, depth);
    ctx.clip();
    const side = world.solarView?.[0] ?? 0;
    const seam = [x + r * .11 * Math.cos(phase), base - h * .57];
    const slope = [x - r * .34, base];
    polygon(ctx, corners, tone([6, 16, 21], [43, 60, 63], world));
    ctx.clip();
    polygon(ctx, [corners[0], corners[1], corners[2], seam, slope],
      tone([9, 22, 28], blend([90, 98, 93], [50, 70, 74], .5 + side * .5), world));
    polygon(ctx, [seam, corners[4], corners[5], corners[6], slope],
      tone([10, 21, 28], blend([48, 65, 67], [94, 102, 95], .5 + side * .5), world));
    polygon(ctx, [corners[1], corners[2], corners[3], corners[4], seam],
      tone([14, 29, 37], blend([105, 118, 114], world.skyLight?.color ?? world.skyTint,
        (world.skyLight?.amount ?? 0) * .65), world));
    // A wet band remains above the moving waterline.
    const wet = ctx.createLinearGradient(x, water - h * .42, x, water);
    wet.addColorStop(0, '#07212a00');
    wet.addColorStop(.8, '#04171f98');
    wet.addColorStop(1, '#03141adb');
    ctx.fillStyle = wet;
    ctx.fillRect(x - r, water - h * .42, r * 2, h * .42);
    const revealed = clamp((depth / h - .5) / .28);
    if (revealed > .01) {
      const stars = [[-.37, -.64], [-.12, -.77], [.08, -.53], [.36, -.65], [.50, -.45]];
      ctx.globalAlpha *= revealed * (.32 + world.daylight * .28 + world.moonlight * .10);
      ctx.strokeStyle = tone([38, 53, 53], [162, 164, 135], world);
      ctx.lineWidth = .55;
      ctx.beginPath();
      for (const [sx, sy] of stars) ctx.lineTo(x + sx * r, base + sy * h);
      ctx.stroke();
      ctx.fillStyle = tone([45, 60, 58], [180, 178, 146], world);
      for (const [sx, sy] of stars) {
        ctx.beginPath();
        ctx.ellipse(x + sx * r, base + sy * h, .62, .32, -.24, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
