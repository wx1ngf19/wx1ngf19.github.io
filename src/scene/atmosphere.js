import { sampleWind, smooth } from '../world/time.js?v=reverie-27';
import { TAP_INTERVAL, roofTap } from '../world/rainfront.js?v=reverie-5';
import { cabinLayout } from './camp.js?v=reverie-31';
import { cabinGeometry } from './geometry/cabin.js?v=reverie-8';

// NOAA describes arcs, folded ray curtains and diffuse pulsating patches:
// https://www.swpc.noaa.gov/phenomena/aurora
// Oxygen supplies green/red light; nitrogen supplies blue/purple fringes:
// https://spaceplace.nasa.gov/aurora/en/
// These are restrained artistic emissions, drawn behind the lower clouds.
export const atmosphereSource = `
vec3 auroralLight(vec2 p) {
  // A night's identity is shared by every visitor and only changes in daylight.
  vec2 seed = uBandDetail.xy;
  float identity = hash(floor(seed * 3.0) + vec2(23.0, 71.0));
  float form = floor(identity * 4.0);
  float palette = hash(floor(seed * 5.0) + vec2(89.0, 13.0));
  float aspect = uResolution.x / uResolution.y;
  float x = p.x / aspect;
  // Sine/cosine clock components remain continuous across their wraparound.
  vec2 flow = uSkyFlow.zw;
  float drift = flow.x * 0.70 + flow.y * 0.45;
  float breathing = 0.78 + 0.22 * sin(seed.y + flow.x * 1.4 + flow.y);
  float expansion = smoothstep(0.025, 0.65, uPhenomena.x);
  vec3 oxygen = mix(vec3(0.075, 0.55, 0.24), vec3(0.055, 0.43, 0.47), palette);
  vec3 nitrogen = mix(vec3(0.22, 0.055, 0.42), vec3(0.40, 0.045, 0.22), palette);
  vec3 upperRed = vec3(0.40, 0.045, 0.070);
  float redStrength = mix(0.10, 0.76, smoothstep(0.38, 0.96, palette));
  vec3 light = vec3(0.0);

  for (int layer = 0; layer < 2; layer++) {
    float depth = float(layer);
    float phase = seed.x * 0.071 + depth * 2.3;
    float center = (hash(seed + depth + 41.0) - 0.5) * 0.48;
    float sx = x - center + depth * 0.12 + flow.y * 0.018;
    float slope = (hash(seed + depth + 9.0) - 0.5) * 0.20;
    float base = 0.43 + depth * 0.095 + sx * slope;
    float span = exp(-square(sx * (1.65 + depth * 0.55)));
    float strength = mix(0.78, 0.34, depth) * breathing;
    float height = (0.16 + hash(seed + depth + 57.0) * 0.15) * (0.58 + expansion * 0.42);

    if (form < 0.5) {
      // Quiet, long parallel arcs: curved bright edges and a faint upper veil.
      base += square(sx) * (0.24 + identity * 0.70);
      base += sin(sx * 5.0 + phase + drift) * 0.022;
    } else if (form < 1.5) {
      // Active folded curtains; large folds and fine rays move independently.
      base += sin(sx * 7.0 + phase + drift) * (0.025 + expansion * 0.039);
      base += sin(sx * 18.0 - phase + flow.y * 0.9) * (0.009 + expansion * 0.013);
    } else if (form < 2.5) {
      // An overhead view makes field-aligned rays converge toward a zenith.
      base += square(sx) * 0.18 + sin(sx * 4.0 + phase) * 0.018;
      height *= 1.5;
    } else {
      // Detached, slowly pulsating patches have no hard horizon-wide stripe.
      vec2 q = vec2(sx * 3.2, (p.y - 0.64 - depth * 0.07) * 6.0);
      float patches = noise(q * 1.6 + seed + flow * 0.17);
      patches += noise(q * 3.3 - seed + flow.yx * 0.23) * 0.32;
      float veil = smoothstep(0.40, 0.86, patches);
      veil *= exp(-square(sx * 2.7) - square((p.y - 0.64 - depth * 0.07) * 5.4));
      float pulse = 0.62 + 0.38 * sin(phase + flow.x * 2.4 + flow.y * 1.1);
      vec3 glow = mix(oxygen, nitrogen * 0.85, smoothstep(0.60, 0.88, p.y) * 0.75);
      glow += upperRed * smoothstep(0.63, 0.88, p.y) * redStrength;
      light += glow * veil * pulse * strength * 0.86;
      continue;
    }

    float y = p.y - base;
    float rayX = sx;
    float rayFrequency = 78.0 + identity * 37.0;
    float warpFrequency = 12.0;
    if (form > 1.5) {
      // Rounded positive depths keep both perspective and its slope continuous.
      // Unequal, softly grouped rays suggest a corona rather than a rigid grille.
      float perspective = sqrt(square(1.10 - p.y) + 0.034);
      float spread = sqrt(square(1.06 - p.y) + 0.018);
      rayX = sx / perspective;
      span *= exp(-square(sx / spread) * 0.65);
      rayFrequency = 38.0 + identity * 18.0;
      warpFrequency = 4.5 + depth * 0.8;
    }
    float warp = noise(vec2(rayX * warpFrequency + seed.x, seed.y + flow.x * 0.85));
    float rays = square(0.5 + 0.5 * sin(rayX * rayFrequency + warp * 7.0 + drift * 2.0));
    rays = mix(0.62 + rays * 0.38, 0.14 + rays * 0.86, smoothstep(0.2, 1.1, form));
    if (form > 1.5) rays *= 0.18 + smoothstep(0.12, 0.80, warp) * 0.82;
    float veil = smoothstep(-0.010, 0.023, y) * exp(-max(y, 0.0) / height);
    veil *= 1.0 - smoothstep(0.90, 1.05, p.y);
    float edge = exp(-square((y - 0.010) / 0.014));
    float lowerFringe = exp(-square((y + 0.003) / 0.009));
    float upperGlow = exp(-square((y - height * 0.85) / (height * 0.72)));
    vec3 glow = oxygen * (veil * rays * 0.76 + edge * 0.26);
    glow += nitrogen * lowerFringe * rays * (0.30 + palette * 0.35);
    glow += upperRed * upperGlow * rays * redStrength * 0.38;
    light += glow * span * strength;
  }
  return light * uPhenomena.x;
}

vec3 atmosphericLight(vec2 p) {
  vec3 color = vec3(0.0);
  if (uPhenomena.x > 0.001) {
    color += auroralLight(p);
  }
  if (uPhenomena.y > 0.001) {
    // High ice catches the last sunlight in broken, wind-sheared folds.
    vec2 q = vec2(p.x * 3.8, p.y * 11.0 + p.x * 1.75) + uCloudOffset;
    float body = noise(q + uSkyFlow.zw * 0.33);
    q.y += body * 0.81 + 0.19 * noise(q * 3.0);
    float lace = noise(q * vec2(2.0, 6.0)) * 0.68 + noise(q * vec2(4.0, 17.0)) * 0.32;
    float veil = exp(-square((p.y - 0.39 - sin(p.x * 2.0) * 0.055) * 8.4));
    float glow = smoothstep(0.35, 0.90, body) * (0.18 + smoothstep(0.22, 0.85, lace));
    color += mix(vec3(0.08, 0.25, 0.47), vec3(0.62, 0.81, 0.94), lace)
      * glow * veil * uPhenomena.y * 0.53;
  }
  return color;
}

`;

const rainSeeds = Array.from({ length: 192 }, (_, index) => ({
  x: ((index * .61803398875) % 1),
  y: ((index * .41421356237) % 1),
  speed: .80 + (index * .754877666 % 1) * .42,
}));
const mod = (x, n) => ((x % n) + n) % n;

function drawRoofRain(ctx, width, height, world, motion, slant) {
  const { x, y, scale } = cabinLayout(width, height);
  const [ridge, back, , eave] = cabinGeometry.roofRight;
  const slot = Math.floor(world.seconds / TAP_INTERVAL);
  for (let index = slot - 1; index <= slot + 1; index++) {
    const tap = roofTap(index, world.rain);
    if (!tap) continue;
    const age = world.seconds - tap.time;
    if (age < -.12 || age > .25) continue;
    const px = ridge[0] + (back[0] - ridge[0]) * tap.distance + (eave[0] - ridge[0]) * tap.slope;
    const py = ridge[1] + (back[1] - ridge[1]) * tap.distance + (eave[1] - ridge[1]) * tap.slope;
    const hitX = x + px * scale, hitY = y + py * scale;
    const brightness = .50 + world.daylight * .34 + (world.moonlight ?? 0) * .13;
    ctx.globalAlpha = brightness * tap.strength * motion * (1 - smooth(.08, .25, age));
    ctx.beginPath();
    if (age < 0) {
      const fall = age * height * .65;
      ctx.moveTo(hitX + slant * fall, hitY + fall);
      ctx.lineTo(hitX + slant * (fall - 6), hitY + fall - 6);
    } else {
      const t = age / .25;
      const spread = Math.max(2, 3.6 * scale) * t;
      const rise = spread * 2.5 * (1 - t);
      ctx.moveTo(hitX - spread, hitY - rise);
      ctx.lineTo(hitX - spread * .57, hitY - rise * .53);
      ctx.moveTo(hitX + spread, hitY - rise * 1.55);
      ctx.lineTo(hitX + spread * .62, hitY - rise * .74);
      ctx.moveTo(hitX - 1.4, hitY + .5);
      ctx.lineTo(hitX + 1.4, hitY - .5);
    }
    ctx.stroke();
  }
}

function flurries(ctx, width, height, world, motion) {
  const weight = smooth(.001, .36, world.snowfall) * (1 - (world.anomaly?.strength ?? 0));
  if (weight < .005 || world.dream?.kind === 'snow') return;
  const seconds = world.seconds * Math.max(.25, motion);
  const wind = sampleWind(world, .5, .8);
  const count = Math.floor(58 + 134 * world.detail);
  ctx.save();
  ctx.fillStyle = '#dde9ec';
  for (let layer = 0; layer < 3; ++layer) {
    const size = .45 + layer * .43;
    ctx.globalAlpha = weight * (.22 + .35 * world.daylight + .16 * world.moonlight) * (.62 + .19 * layer);
    ctx.beginPath();
    for (let i = layer; i < count; i += 3) {
      const flake = rainSeeds[i];
      const phase = flake.y + seconds * .079 * size * flake.speed;
      const h = mod(phase, 1);
      const y = (1.06 * h - .03) * height;
      const x = mod(width * (flake.x + Math.floor(phase) * .37) + 155 * h
        + (8 + wind * 24) * Math.sin(phase * 8 + i) + 34 * wind * h, width + 16) - 8;
      ctx.moveTo(x + size, y);
      ctx.arc(x, y, size, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  ctx.restore();
}

export function drawRain(ctx, width, height, world, motion = 1) {
  if (world.snowfall > .001) flurries(ctx, width, height, world, motion);
  if (world.rain < .0001) return;
  const wind = sampleWind(world, .5) * Math.cos(world.gust?.[0] ?? 0);
  const slant = .05 + wind * .54;
  const wet = smooth(.009, .11, world.rain);
  const density = .22 + .78 * Math.sqrt(world.rain);
  const speed = Math.max(.25, motion);
  const light = .12 + world.daylight * .19 + (world.moonlight ?? 0) * .07 + (world.lightning ?? 0) * .11;
  ctx.save();
  ctx.strokeStyle = 'rgb(196, 220, 229)';
  ctx.lineWidth = .95;
  if (!world.dream?.offshore) drawRoofRain(ctx, width, height, world, motion, slant);
  // Let a few impacts precede the passing sheets. More distant drops have
  // lower angular speeds and shorter streaks. A gust bends the path without
  // rescaling elapsed time, so it can't suddenly teleport the rain.
  for (let layer = 0; layer < 3 && wet > .001; layer++) {
    const depth = .41 + .31 * layer;
    const count = Math.round((96 - layer * 32) * density * (.38 + .62 * (world.detail ?? 1)));
    ctx.lineWidth = .43 + .24 * layer;
    ctx.globalAlpha = light * wet * (.44 + .56 * density) * (.54 + .38 * depth) * (.4 + .6 * speed);
    ctx.beginPath();
    for (let index = 0; index < count; index++) {
      const drop = rainSeeds[index + (layer === 0 ? 0 : layer === 1 ? 96 : 160)];
      const phase = drop.y + world.seconds * speed * depth * drop.speed;
      const y = (mod(phase, 1) * 1.12 - .06) * height;
      const tilt = slant * (.9 + drop.y * .2);
      const x = mod((drop.x + Math.floor(phase) * .381966) * (width + 32) + y * tilt, width + 32) - 16;
      const length = Math.max(3, height * .018 * speed * depth * drop.speed);
      ctx.moveTo(x, y);
      ctx.lineTo(x - tilt * length, y - length);
    }
    ctx.stroke();
  }
  ctx.restore();
}
