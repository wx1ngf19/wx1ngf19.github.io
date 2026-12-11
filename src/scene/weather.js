import { SEA_LEVEL } from '../world/time.js?v=reverie-23';

// Rain shafts can evaporate before reaching the sea; local fog can drift
// beneath them while the rest of the coast stays clear. Eclipse and green-flash
// geometry is deliberately small, infrequent, and hidden by the same ridge as
// the ordinary sun. These are a fictional coast's optical impressions.
export const weatherSource = `
vec3 remoteRain(vec3 color, vec2 p, float aspect) {
  float strength = uClimate.x;
  if (strength < 0.001 || p.y < ${SEA_LEVEL} || p.y > ${SEA_LEVEL} + 0.32) return color;
  // The bow and its rain shafts share the same advected screen of droplets.
  vec4 bank = rainBankSample(p, aspect);
  float x = bank.x;
  if (abs(x) > 1.65) return color;
  float broad = bank.y;
  float base = ${SEA_LEVEL} + 0.135 + broad * 0.065;
  float sides = exp(-pow(abs(x) * 1.18, 3.0));
  float column = bank.z;
  float opacity = strength * bank.w;
  opacity *= 0.35 + 0.35 * smoothstep(${SEA_LEVEL} + 0.015, base, p.y);
  vec3 rainColor = mix(vec3(0.031, 0.050, 0.070), vec3(0.40, 0.51, 0.57), uWorld.x);
  rainColor += vec3(0.14, 0.063, 0.029) * uWorld.z;
  color = mix(color, rainColor, min(opacity, 0.60));
  // A local shower carries its own scalloped cloud bank. Even when the
  // large-scale cloud field is clear, every shaft has a visible parent cloud.
  // Reusing the column noise keeps that attachment continuous as it drifts.
  float capHeight = mix(base, ${SEA_LEVEL} + 0.169, 0.62) + 0.018 + column * 0.013;
  vec2 billows = vec2(x * 6.0 + uCloudOffset.x, p.y * 49.0 + 12.3);
  float shape = noise(billows) * 0.67 + noise(billows * 2.71) * 0.33;
  float cap = exp(-square((p.y - capHeight) / (0.021 + shape * 0.027)));
  cap *= sides * (0.41 + column * 0.24 + shape * 0.35);
  float underside = 1.0 - smoothstep(base - 0.006, base + 0.048, p.y);
  vec3 bankDay = mix(vec3(0.67, 0.72, 0.73), vec3(0.32, 0.42, 0.48), underside);
  vec3 bankNight = mix(vec3(0.039, 0.057, 0.076), vec3(0.022, 0.036, 0.052), underside);
  vec3 bankColor = mix(bankNight, bankDay, uWorld.x);
  bankColor += vec3(0.16, 0.067, 0.027) * uWorld.z * (1.0 - underside * 0.65);
  return mix(color, bankColor, cap * strength * 0.82);
}

vec3 localWeather(vec3 color, vec2 p, float aspect, float h) {
  float strength = uClimate.w;
  // Limit the work and the mist to the far sea. Foreground land and water
  // remain grounded, and no fixed light-coloured strip follows the shoreline.
  if (strength < 0.001 || p.y < ${SEA_LEVEL} - 0.052 || p.y > ${SEA_LEVEL} + 0.115) return color;
  float center = (uClimate.y - 0.5) * aspect;
  float width = max(0.10, uClimate.z * aspect * 1.55);
  float x = (p.x - center) / width;
  if (abs(x) > 2.1) return color;
  vec2 flow = uCloudOffset * vec2(1.0, 0.12);
  float roll = noise(vec2(x * 2.6 + flow.x, flow.y + 71.0));
  float fine = noise(vec2(x * 11.0 + flow.x * 2.0,
    (p.y - ${SEA_LEVEL}) * 57.0 + flow.y * 0.7));
  float height = ${SEA_LEVEL} + 0.008 + (roll - 0.5) * 0.032;
  float vertical = exp(-square((p.y - height) / (0.014 + roll * 0.022)));
  float lateral = exp(-pow(abs(x) * 0.93, 3.0));
  float shape = vertical * lateral * (0.54 + fine * 0.46);
  shape *= smoothstep(${SEA_LEVEL} - 0.052, ${SEA_LEVEL} - 0.021, p.y);
  shape *= 1.0 - smoothstep(0.07, 0.14, h);
  vec3 mistColor = mix(vec3(0.052, 0.080, 0.106), vec3(0.63, 0.71, 0.72), uWorld.x);
  mistColor += vec3(0.15, 0.066, 0.022) * uWorld.z;
  mistColor += vec3(0.017, 0.023, 0.027) * uMoonlight;
  return mix(color, mistColor, shape * strength * 0.65);
}

vec3 greenFlash(vec2 p, float aspect) {
  if (uEvents.x < 0.001 || solarVisibility() < 0.001) return vec3(0.0);
  vec2 sun = vec2((uSun.x - 0.5) * aspect, uSun.y);
  vec2 rim = sun + vec2(0.0, 0.015 * uSolarView.w);
  float visible = directSourceVisibility(rim);
  visible *= smoothstep(${SEA_LEVEL} - 0.001, ${SEA_LEVEL} + 0.0015, rim.y);
  vec2 q = (p - rim) * 0.64 / uSolarView.w;
  float core = exp(-square(q.x / 0.0055) - square(q.y / 0.00085));
  float scatter = exp(-square(q.x / 0.008) - square(q.y / 0.0021));
  float clearAir = (1.0 - uWeather.x * 0.75) * (1.0 - uWeather.y);
  return (vec3(0.13, 0.88, 0.33) * core + vec3(0.025, 0.15, 0.073) * scatter)
    * uEvents.x * visible * clearAir * solarVisibility();
}

float eclipseDiskMask(vec2 p, float aspect) {
  if (uEclipse.w <= 0.0 || uEclipse.z <= 0.0 || solarVisibility() < 0.001) return 0.0;
  vec2 moon = vec2((uEclipse.x - 0.5) * aspect, uEclipse.y);
  float edge = max(0.00030, 0.55 / uResolution.y);
  return (1.0 - smoothstep(uEclipse.z - edge, uEclipse.z + edge, length(p - moon)))
    * smoothstep(0.0, 0.002, uEclipse.w) * solarVisibility();
}

vec3 eclipseCorona(vec2 p, float aspect) {
  if (uEvents.z < 0.001 || solarVisibility() < 0.001) return vec3(0.0);
  vec2 sun = vec2((uSun.x - 0.5) * aspect, uSun.y);
  vec2 q = (p - sun) * 0.64 / uSolarView.w;
  float r = length(q);
  if (r < 0.0100 || r > 0.090) return vec3(0.0);
  float angle = atan(q.y, q.x);
  // The corona is an uneven envelope of streamers, never a hard circular halo.
  float streamers = 0.56 + 0.30 * square(cos(angle - 0.25))
    + 0.14 * pow(0.5 + 0.5 * cos(angle * 7.0 + 0.9), 3.0);
  float radial = exp(-(r - 0.011) * (58.0 - streamers * 24.0));
  radial *= 1.0 - smoothstep(0.055, 0.090, r);
  float inner = exp(-square((r - 0.0116) / 0.0018));
  float clearAir = (1.0 - uWeather.x * 0.90) * (1.0 - uWeather.y);
  return (vec3(0.32, 0.37, 0.39) * radial * streamers
    + vec3(0.34, 0.29, 0.27) * inner * 0.36)
    * uEvents.z * clearAir * directSourceVisibility(sun) * solarVisibility();
}
`;
