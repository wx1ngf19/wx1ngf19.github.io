import { SEA_LEVEL } from '../../world/time.js?v=reverie-22';

// Fractions of the viewport relative to bottom centre, shared with the
// foreground star mask so even the dark limb eclipses the stars behind it.
export const lunarOrbit = { x: .136, y: .106, dx: .00068, dy: .00062, rx: .052, ry: .032 };

// Both shores of the horizon sample one continuous field. Only the lower
// half is refracted, and that offset tends to zero at the waterline.
export const tideSource = `
vec3 spiralTide(vec2 p, float aspect) {
  float scale = min(0.54, aspect * 0.54);
  vec2 offset = p - vec2(aspect * 0.099, 0.146);
  vec2 q = rotation(-0.19) * offset / scale;
  q.y *= 3.4;
  float r = length(q);
  float t = uDream.w * 0.017;
  float dust = fbm(p * vec2(4.5, 6.2) + vec2(13.0 - t * 0.27, 8.0));
  float plume = p.y - 0.39 - 0.37 * sin(p.x * 2.9 + 0.1) - (dust - 0.5) * 0.46;
  float veil = exp(-square(plume * 5.3)) * smoothstep(0.21, 0.84, dust);
  vec3 sky = vec3(0.008, 0.018, 0.052) + vec3(0.012, 0.041, 0.063) * dust;
  sky += mix(vec3(0.36, 0.10, 0.21), vec3(0.05, 0.31, 0.43), dust) * veil * 0.88;
  sky += vec3(0.047, 0.036, 0.080) * exp(-abs(plume) * 3.1);
  if (r > 1.72) return sky;

  // Rotation and shear carry the same clouds of dust between the arms.
  vec2 disk = rotation(t + 0.28 * log(r + 0.12)) * q;
  float gas = fbm(disk * 6.9 + vec2(41.0, 9.0));
  float grain = noise(disk * 92.0 + gas * 4.5);
  float angle = atan(disk.y, disk.x + 0.00001) + log(r + 0.14) * 3.25 + gas * 0.88;
  float phase = 2.0 * angle + 0.58 * sin(angle + 2.0 * r) + grain * 0.3;
  float lanes = 0.5 + 0.5 * cos(phase);
  float filaments = 0.5 + 0.5 * cos(phase * 3.0 + gas * 8.0);
  float cloud = smoothstep(0.25, 0.79, gas * 0.73 + grain * 0.27);
  float arms = lanes * lanes * (0.29 + 0.94 * cloud) * (0.66 + 0.46 * filaments);
  float rift = pow(0.5 + 0.5 * cos(phase + 1.25), 6.0) * smoothstep(0.05, 0.38, r);
  float edge = 1.0 - smoothstep(0.85, 1.72, r);
  float falloff = exp(-r * 1.65) * edge;
  vec3 stars = mix(vec3(0.25, 0.41, 0.96), vec3(0.21, 0.91, 0.98), gas);
  stars = mix(vec3(1.0, 0.60, 0.37), stars, smoothstep(0.0, 0.52, r));
  sky += stars * (arms * 1.72 + 0.17 * cloud) * falloff;
  sky += vec3(0.30, 0.16, 0.35) * falloff * (0.36 + gas);
  sky *= 1.0 - 0.62 * rift * (1.0 - cloud) * edge;
  sky += vec3(0.83, 0.94, 1.0) * smoothstep(0.85, 0.98, grain) * arms * falloff;
  sky += vec3(1.0, 0.67, 0.38) * exp(-r * 11.0);
  sky += vec3(0.88, 0.73, 0.52) * exp(-length(offset) * 58.0);
  return sky;
}

vec3 otherSky(vec2 p, float aspect) {
  float depth = ${SEA_LEVEL} - p.y;
  float clock = uDream.w;
  vec2 moon = vec2(aspect * (${lunarOrbit.x} - clock * ${lunarOrbit.dx}), ${lunarOrbit.y} - clock * ${lunarOrbit.dy});
  vec2 q = p - moon;
  float radius = min(${lunarOrbit.ry}, aspect * ${lunarOrbit.rx});
  float distance = length(q) / radius;
  float mist = fbm(p * vec2(5.8, 19.0) + vec2(clock * 0.009, 15.0));
  float dusk = depth * (1.27 - 0.61 * mist);
  float afterglow = exp(-square((p.x + 0.12 * aspect) * 2.8));
  vec3 twilight = mix(vec3(0.94, 0.48, 0.23), vec3(0.39, 0.18, 0.39), smoothstep(0.0, 0.061, dusk));
  vec3 sky = mix(vec3(0.019, 0.045, 0.114), twilight,
    exp(-dusk * 21.0) * (0.29 + mist * 0.56 + 0.31 * afterglow));
  float path = q.y + q.x * 0.18 - 0.11 * (mist - 0.5);
  sky += vec3(0.17, 0.20, 0.32) * exp(-square(path * 26.0)) * square(mist);
  sky += vec3(0.51, 0.31, 0.15) * exp(-distance * 0.87);
  if (distance < 1.1) {
    vec2 local = q / radius;
    float relief = fbm(local * 4.0 + 5.4);
    float limb = sqrt(max(0.0, 1.0 - distance * distance));
    float light = smoothstep(-0.06, 0.09, -0.82 * local.x + 0.36 * local.y - 0.48 * limb);
    vec3 lunar = mix(vec3(0.105, 0.121, 0.206), vec3(1.12, 0.94, 0.68), light);
    lunar *= 0.81 + relief * 0.34;
    lunar += vec3(0.28, 0.15, 0.09) * (1.0 - smoothstep(0.0, 0.42, limb));
    sky = mix(sky, lunar, 1.0 - smoothstep(0.95, 1.02, distance));
  }
  return sky;
}

vec3 tidalDream(vec3 scene, vec2 p, float aspect) {
  float depth = ${SEA_LEVEL} - p.y;
  if (depth > 0.0) {
    float ripple = noise(p * vec2(29.0, 350.0) + uWaves.xy * 0.74);
    float wave = sin(p.x * 27.0 + p.y * 188.0 + uDream.w * 0.37);
    float refraction = mix(0.00032, 0.00165, uDream.x);
    p += vec2(wave, 2.4 * (ripple - 0.5)) * smoothstep(0.0, 0.075, depth) * refraction;
  }
  if (uDream.x > 0.001) {
    vec3 cosmos = spiralTide(p, aspect);
    // Broken remnants of wave crests catch the light without restoring the seam.
    cosmos += scene * smoothstep(0.0, 0.12, depth) * 0.28;
    return mix(scene, cosmos, uDream.x);
  }
  float veil = smoothstep(0.0, 0.012, depth) * uDream.y;
  return mix(scene, otherSky(p, aspect), veil * 0.90);
}
`;
