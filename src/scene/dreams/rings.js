import { DAY_SECONDS, SEA_LEVEL, smooth } from '../../world/time.js?v=reverie-23';

const TAU = Math.PI * 2;

// A bright season every third of a year. The line of nodes precesses
// independently, so successive seasons frame the headland differently.
export function ringState(world, veil = 0) {
  const days = world.seconds / DAY_SECONDS;
  const season = smooth(.57, .96, Math.cos(TAU * (days - 3) / 9));
  const air = (1 - smooth(.44, .88, world.coverage)) * (1 - smooth(.13, .60, world.fog));
  const strength = season * air * (1 - veil) * (1 - world.eclipse.obscuration)
    * (1 - (world.dream?.strength ?? 0));
  const altitude = world.altitude;
  const light = smooth(-.61, -.28, altitude) * (1 - smooth(-.11, .29, altitude));
  const evening = world.phase > .5;
  const node = Math.sin(TAU * days / 43);
  const midnight = Math.min(world.phase, 1 - world.phase);
  const shadow = (evening ? -1 : 1) * Math.max(0, .95 + altitude * 1.85) * smooth(0, .055, midnight);
  const transit = evening ? (.32 - altitude) / .32 : -1;
  return {
    uniform: [light * strength, node, shadow, .55 + .092 * Math.cos(TAU * days / 27)],
    transit, shade: strength * smooth(0, .13, transit) * (1 - smooth(.87, 1, transit)),
  };
}

// Stars live on the canvas above WebGL. Match the projected lanes below
// so a star can shine through a gap and dim behind the next ridge of ice.
export function ringTransmission(px, py, width, height, rings) {
  const [light, node, , peak] = rings.uniform;
  if (light < .001) return 1;
  const x = (px - width * .5) / Math.min(height, .44 * height + .43 * width) + .16 + .24 * node;
  const spine = peak - x * x * (.42 + .13 * x * x) - x * node * .14;
  const h = 1 - py / height - SEA_LEVEL;
  const r = (h - spine) * (1 + 1.45 * x * x) / .185 + .5;
  if (r < 0 || r > .95) return 1;
  const density = .34 * smooth(0, .30, r) * (1 - smooth(.30, .34, r))
    + .85 * smooth(.345, .375, r) * (1 - smooth(.61, .635, r))
    + .48 * smooth(.68, .70, r) * (1 - smooth(.91, .94, r));
  return 1 - light * smooth(0, .14, h) * density;
}

// The same moving bands fall over open water and the distant and nearby
// silhouettes. Above sea level only shade opaque scenery, never the sky.
export function drawRingShadow(ctx, width, height, rings) {
  if (rings.shade < .002) return;
  const edge = 1.64 * rings.transit - .10;
  const slope = .42 * width / height;
  const span = .41 * width / (1 + slope * slope);
  const horizon = Math.round(height * (1 - SEA_LEVEL));
  const x = (1 - edge) * width;
  const shadow = ctx.createLinearGradient(x, horizon, x + span, horizon - span * slope);
  for (const [t, a] of [[0, 0], [.11, .09], [.23, .12], [.27, .04], [.33, .28],
    [.58, .36], [.66, .24], [.70, .055], [.74, .045], [.80, .24], [.92, .15], [1, 0]]) {
    shadow.addColorStop(t, 'rgba(11,24,52,' + a * rings.shade + ')');
  }
  ctx.save();
  ctx.fillStyle = shadow;
  ctx.fillRect(0, horizon, width, height - horizon);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillRect(0, 0, width, horizon);
  ctx.restore();
}

export const ringSource = `
uniform vec4 uRings;

// A foreshortened annulus. Radius is constant along each ice lane,
// while the apparent width of the ring plane contracts at the horizon.
vec3 homeRings(vec3 skyColor, vec2 p, float aspect) {
  float x = p.x / min(1.0, 0.44 + 0.43 * aspect) + 0.16 + 0.24 * uRings.y;
  float h = p.y - ${SEA_LEVEL};
  float spine = uRings.w - square(x) * (0.42 + 0.13 * square(x)) - x * uRings.y * 0.14;
  float width = 0.185 / (1.0 + 1.45 * square(x));
  float r = (h - spine) / width + 0.5;
  if (r < -0.40 || r > 1.4) return skyColor;

  // Several scales of radial structure, softly filtered below a pixel.
  float pixel = (1.0 + abs(x)) / (uResolution.y * width);
  float grain = noise(vec2(13.0 * r, 5.7)) - 0.5;
  float ripple = (noise(vec2(57.0 * r, 39.1)) - 0.5) * (1.0 - smoothstep(0.012, 0.033, pixel));
  float thread = (noise(vec2(147.0 * r, 12.3)) - 0.5) * (1.0 - smoothstep(0.004, 0.012, pixel));
  float dust = 0.48 * smoothstep(-0.16, 0.32, r) * (1.0 - smoothstep(0.31, 0.34, r));
  float ice = smoothstep(0.345, 0.371, r) * (1.0 - smoothstep(0.619, 0.635, r));
  float rim = smoothstep(0.68, 0.70, r) * (1.0 - smoothstep(0.92, 0.935, r));
  float density = dust + ice * (0.72 + 0.28 * smoothstep(0.37, 0.61, r)) + rim * 0.63;
  density *= 0.83 + grain * 0.39 + ripple * 0.44 + thread * 0.48;
  density *= 0.30 + 0.70 * smoothstep(0.002, 0.011 + pixel, abs(r - 0.83));
  density += (0.38 * exp(-square((r - 0.615) / (0.006 + pixel))) +
              0.26 * exp(-square((r - 0.982) / (0.004 + pixel)))) * min(1.0, 0.014 / pixel);

  // The planet eclipses a moving section of the rings. Only a copper
  // penumbra remains between the sunlit ice and the blue night side.
  float limb = length(vec2(x - uRings.z, (r - 0.55) * 0.36 + 0.10)) - 0.42;
  float lit = smoothstep(-0.08, 0.09, limb);
  float grazing = exp(-square(limb / 0.077));
  float warmth = smoothstep(-0.45, 0.86, -x * clamp(uRings.z * 5.0, -1.0, 1.0) + 0.45 - r * 0.38);
  vec3 tint = mix(vec3(0.47, 0.63, 0.89), vec3(1.0, 0.73, 0.46), warmth);
  tint = mix(tint, vec3(1.0, 0.94, 0.85), ice * 0.46 + grain * 0.17);
  vec3 emission = tint * (lit * 0.47 + 0.028) + vec3(0.42, 0.11, 0.044) * grazing;
  float haze = 0.082 * exp(-square((r - 0.55) / 0.41));
  float alpha = uRings.x * smoothstep(0.0, 0.14, h);
  return skyColor * (1.0 - density * alpha * 0.22) + emission * (density + haze) * alpha;
}
`;
