import { SEA_LEVEL } from '../../world/time.js?v=reverie-27';

// In the open sky, on the voyage and inside the tide, the same stellar dust
// is seen through three different projections.
export const firmamentSource = `
float pinpricks(vec2 p, float scale) {
  vec2 cell = floor(p * scale);
  vec2 uv = fract(p * scale) - 0.14 - 0.72 * vec2(hash(cell), hash(cell + 83.0));
  float energy = hash(cell.yx + 34.0);
  float radiance = smoothstep(0.79, 1.0, energy);
  float core = 0.065 + 0.055 * radiance;
  return (1.0 - smoothstep(0.0, core, length(uv))) * radiance;
}

#ifdef EFFECT_visions
vec3 stardust(vec2 p, vec2 lineOfSight) {
  float t = uDream.w * 0.0037;
  p += vec2(0.27, -0.05) * t;
  vec2 source = vec2(17.3, t) + uStorySeed * vec2(33.0, -17.0);
  float dust = fbm(p * vec2(4.0, 7.3) + source);
  float knots = fbm(p * 23.0 + vec2(9.4, 7.0) + dust * 1.9);
  float grains = noise(p * 212.0 + knots * 3.8);
  float lane = p.y + 0.075 * sin(p.x * 9.0 + t) + (dust - 0.5) * 0.24;
  float wisps = exp(-abs(lane) * 11.5) * pow(max(0.0, knots + 0.5 * dust - 0.19), 2.0);
  float cloud = smoothstep(0.22, 0.88, 0.47 * dust + 0.38 * knots + 0.15 * grains);
  vec3 deep = vec3(0.009, 0.018, 0.067) + vec3(0.038, 0.071, 0.18) * cloud;
  vec3 blush = mix(vec3(0.73, 0.24, 0.35), vec3(0.38, 0.34, 0.87), smoothstep(-0.35, 0.04, p.x));
  vec3 ice = mix(vec3(0.16, 0.60, 0.99), vec3(0.13, 0.90, 0.82), uStorySeed);
  vec3 tint = mix(blush, ice, smoothstep(0.39, 0.72, dust));
  vec3 sky = deep + tint * (wisps * 2.1 + cloud * 0.21);
  sky += vec3(1.0, 0.86, 0.66) * wisps * cloud * cloud * 1.41;
  sky *= 1.0 - 0.81 * exp(-square((lane + (knots - 0.5) * 0.08) * 58.0)) * dust;
  // The gas can shear, but distant points remain round through the opening.
  vec2 stars = lineOfSight + vec2(0.22, -0.06) * t + source.x;
  sky += vec3(0.75, 0.90, 1.0) * pinpricks(stars + 0.01 * uPointer, 86.0) * (0.54 + 1.7 * wisps);
  sky += vec3(1.0, 0.85, 0.72) * pinpricks(stars + 0.023 * uPointer + 11.0, 36.0) * 1.17;
  return sky;
}

// Open a wind-blown fold behind both cloud decks, retaining the sunlight
// on the near side. Two lips of unequal curvature catch the scattered light.
vec3 liftedBlue(vec3 sky, vec2 p, float aspect) {
  float t = uDream.w * 0.077;
  float x = p.x / aspect * (uStorySeed > 0.5 ? 1.0 : -1.0);
  float open = uFable.x;
  float arc = 0.645 + 0.099 * sin(4.3 * x + 0.40 * sin(t)) + 0.030 * cos(8.0 * x + t);
  float v = p.y - arc;
  float halfWidth = 0.23 * open * pow(max(0.0, 1.0 - square((x - 0.033 * cos(t)) / 0.57)), 1.6);
  float fold = sin(x * 21.0 - t * 1.7) * 0.14 + 0.072 * cos(x * 36.0 + t);
  float edge = abs(v - 0.21 * halfWidth) - halfWidth * (0.86 + fold);
  float strand = noise(vec2(x * 31.0 - t, edge * 84.0 + t));
  edge += (strand - 0.5) * 0.012 * open;
  float haze = exp(-abs(edge) * 18.0);
  float glint = exp(-abs(edge) * 185.0);
  vec3 rim = mix(vec3(0.96, 0.66, 0.42), vec3(0.35, 0.78, 1.0), smoothstep(-0.49, 0.15, x));
  if (edge < 0.04) {
    vec3 deep = stardust(vec2(p.x * 0.82, v + 0.026 * cos(x * 7.0)), p);
    deep += vec3(0.04, 0.12, 0.20) * haze;
    sky = mix(sky, deep, (1.0 - smoothstep(-0.029, 0.031, edge)) * smoothstep(0.0, 0.29, open));
  }
  float threads = exp(-abs(edge - 0.013 - 0.015 * strand) * 70.0);
  return sky + (rim * (0.35 * glint + 0.23 * haze) + vec3(0.16, 0.14, 0.22) *
    threads * strand) * open;
}

// The horizon becomes the inner shore of a sphere. As curvature tends
// towards zero its lower arc approaches the original waterline.
vec3 innerSea(vec2 p, float aspect) {
  float bend = max(0.009, uFable.y);
  float base = min(0.356, aspect * 0.418);
  float radius = base / bend;
  vec2 origin = vec2(0.0, ${SEA_LEVEL} + radius + (0.535 - ${SEA_LEVEL} - base) * bend);
  vec2 v = p - origin;
  float d = length(v);
  float depth = d - radius;
  vec2 n = rotation(uFable.w) * v / max(0.0001, d);
  float t = uDream.w * 0.052;
  float gleam = 0.59 + 0.38 * sin(4.0 * n.x + 5.0 * n.y + t);
  float rim = exp(-abs(depth) * 18.0);
  vec3 tint = mix(vec3(0.32, 0.75, 0.92), vec3(1.0, 0.58, 0.27), gleam);
  vec3 color;
  if (depth < 0.0) {
    vec2 field = rotation(uFable.w * 0.27 - 0.68) * (p - vec2(0.0, 0.535));
    color = stardust(field * 1.61 + vec2(-0.16, 0.016), field) * 0.85;
    color += tint * rim * 0.42 + vec3(0.06, 0.14, 0.24) * (0.42 + rim);
  } else {
    float s = log(1.0 + depth * 24.0);
    float patch = fbm(n * 7.0 + s * 3.4 - t * 0.33);
    float surface = noise(n * 49.0 + vec2(24.0 * s + t, patch * 2.6 + t));
    float wave = s * 57.0 + patch * 16.0 + sin(dot(n,vec2(9.1, 24.3)) + t) + surface * 3.5 - t * 6.7;
    float crest = pow(max(0.0, sin(wave)), 9.0) * surface;
    float glints = smoothstep(0.41, 0.95, patch + 0.16 * surface) * crest;
    color = mix(vec3(0.009, 0.019, 0.058), vec3(0.026, 0.24, 0.33), patch * exp(-depth * 2.2));
    color += tint * (rim * (0.16 + surface * 0.36) + glints * 0.64 + 0.071 * crest);
    color += vec3(0.18, 0.63, 0.76) * patch * patch * surface * 0.32;
    // Short glints break along the local wave normal and follow the roll.
    float slope = cos(wave) + (surface - 0.5) * 1.3;
    float sparkle = exp(-square((slope - n.x * 0.42) * 9.0));
    color += tint * sparkle * square(surface) * (0.17 + 0.8 * rim);
    color *= 0.55 + 0.45 * exp(-depth * 3.0);
  }
  return color + tint * exp(-abs(depth) * 225.0) * 0.58;
}

vec3 crossingSea(vec3 scene, vec2 p, float aspect) {
  float water = ${SEA_LEVEL} - p.y;
  float t = uDream.w * 0.016;
  float wave = 0.0;
  float y = -water;
  if (water > 0.0) {
    vec2 w = vec2(p.x * 26.0, 3.7 / (water + 0.06));
    wave = noise(w + uWaves.xy) - 0.5;
    p.x += wave * water * 0.39;
    y = water * (3.24 + wave * 0.65);
  }
  vec2 q = vec2(p.x - aspect * 0.02, y);
  q.x += 0.28 * sin(y * 4.4 + 0.25 * t) * min(1.0, aspect);
  vec3 dust = stardust(vec2(y - 0.34, q.x * 1.23 - 0.04), vec2(p.x, y));
  float star = length(vec2(p.x - 0.018 * aspect, y - 0.055));
  vec3 road = dust + vec3(1.0, 0.60, 0.29) * exp(-star * 9.5);
  road += vec3(1.0, 0.91, 0.65) * (exp(-star * 92.0) + 0.64 * exp(-abs(water) * 38.0));
  if (water > 0.0) road = road * vec3(0.44, 0.61, 0.72) * (0.92 + wave) + scene * 0.68;
  return mix(scene, road, uFable.z);
}
#endif
`;
