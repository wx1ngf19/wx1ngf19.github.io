import { SEA_LEVEL } from '../world/time.js?v=reverie-27';

// Layered cloud motion and restrained optical effects, informed by:
// https://www.weather.gov.sg/learn-optical-effects/
// Thin ice clouds favour halos; small, similarly sized droplets can diffract
// sunlight into local pastel fringes. This remains a fictional coastal view.
// Horizon whitening and the sunward aureole follow scattering rather than an
// animated colour wash: https://www.weather.gov/fgz/SkyBlue
// Broken-cloud rays: https://weather.metoffice.gov.uk/learn-about/weather/optical-effects
export const daylightSource = `
// Inverse stereographic panorama, paired with projectSun. Its rational form
// needs no per-pixel trigonometry. Coordinates are right/up/forward here.
vec3 viewRay(vec2 p) {
  vec2 q = vec2(p.x, p.y - ${SEA_LEVEL});
  float scale = 2.0 * uSolarView.w;
  float radius2 = dot(q, q);
  return vec3(2.0 * scale * q, scale * scale - radius2) / (scale * scale + radius2);
}
vec3 solarDirection() {
  return normalize(vec3(uSolarView.x, uSolarView.z, uSolarView.y));
}
float solarVisibility() {
  // The panorama includes peripheral directions beyond ninety degrees.
  // Hide only the opposite projection pole, already far outside the frame.
  return smoothstep(-0.999, -0.98, uSolarView.y);
}
float solarCosine(vec2 p) {
  return clamp(dot(viewRay(p), solarDirection()), -1.0, 1.0);
}
float headlandHeight(float x) {
  float hill = ${SEA_LEVEL} + 0.012 + noise(vec2(x * 3.5 + 28.0, 9.0)) * 0.025;
  hill += noise(vec2(x * 11.0, 4.0)) * 0.014;
  hill *= 0.99 + sin(x * 2.1) * 0.01;
  // The headland descends geometrically into the sea. Its material is opaque,
  // including its shallow left edge; distant haze is a colour, not transparency.
  return ${SEA_LEVEL} + max(hill - ${SEA_LEVEL}, 0.0) * smoothstep(-0.12, 0.35, x);
}
float headlandMask(vec2 p) {
  if (p.y > ${SEA_LEVEL} + 0.065) return 0.0;
  float pixel = max(0.00065, 0.70 / uResolution.y);
  return 1.0 - smoothstep(headlandHeight(p.x) - pixel, headlandHeight(p.x) + pixel, p.y);
}
float directSourceVisibility(vec2 source) {
  return smoothstep(-0.010, 0.013, source.y - headlandHeight(source.x));
}
float waterSourceVisibility(vec2 source, float depth) {
  // A foreground water patch sees a lower ridge angle than the distant water
  // at its foot. Do not switch the whole sea off when the observer loses the sun.
  float ridge = headlandHeight(source.x) - ${SEA_LEVEL};
  float distanceFactor = mix(1.0, 0.42, smoothstep(0.005, 0.18, depth));
  return smoothstep(-0.010, 0.012, source.y - ${SEA_LEVEL} - ridge * distanceFactor);
}
vec2 lowCloudCoordinates(vec2 p, float h) {
  return vec2(p.x / (h * 0.6 + 0.18), 1.0 / (h * 0.7 + 0.12)) * 1.4 * uCloudForm.xy + uCloudOffset;
}
vec2 highCloudLayer(vec2 p, float h) {
  // A separate, faster upper wind stretches translucent ice-cloud feathers.
  // Integer wind multipliers respect the wrapped, shared cloud clock.
  vec2 q = vec2(p.x * 2.6 / (0.55 + h * 0.55) + h * 0.6,
    3.6 / (h * 0.68 + 0.28) + p.x * 0.45);
  q += uCloudOffset * vec2(2.0, 1.0) + vec2(43.0, 18.0);
  // Shear the trailing ice crystals into wisps as they fall between winds.
  float curl = noise(q + 13.0 + uSkyFlow.zw * 0.18) - 0.5;
  q += vec2(0.37, 0.85) * curl;
  float field = noise(q) * 0.61 + noise(q * 2.0 + 17.0) * 0.39;
  vec2 streak = vec2(q.x + 0.65 * curl, q.y + 0.42 * field + 0.05 * sin(4.0 * q.x));
  float feather = noise(streak * vec2(3.0, 9.0)) * 0.63
    + noise(streak * vec2(7.0, 21.0) + field) * 0.37;
  float ice = (0.20 + uWeather.w * 0.46) * (1.0 - smoothstep(0.58, 0.91, uWeather.x));
  float veil = smoothstep(0.39, 0.80, field) * (0.18 + smoothstep(0.19, 0.86, feather) * 0.82);
  veil *= ice * smoothstep(0.07, 0.28, h) * 0.83;
  return vec2(veil, feather);
}

// The sunward shoulder of a billow sees less intervening cloud. Probe
// two octaves along that ray, leaving the opacity shared with cloudAt.
vec3 cloudLight(vec2 q, vec2 p, float body, float detail, float sunDistance, vec3 tint) {
  float moisture = uWeather.x;
  float threshold = 0.76 - moisture * 0.50;
  float edge = body + 0.1 * detail - threshold;
  float depth = smoothstep(0.005, uCloudForm.z + 0.095, edge);
  float day = uWorld.x;
  float moon = uMoonlight * (1.0 - 0.55 * depth);
  vec3 color = vec3(0.038, 0.055, 0.082) - depth * vec3(0.022, 0.024, 0.033);
  color += vec3(0.055, 0.076, 0.095) * moon;
  float light = smoothstep(-0.18, -0.032, uSun.z) * (1.0 - uEclipse.w);
  if (light < 0.001 && day < 0.001) return color;

  vec3 delta = solarDirection() - viewRay(p);
  vec2 dir = vec2(delta.x, -delta.y);
  dir *= inversesqrt(dot(dir, dir) + 0.082);
  vec2 sampleQ = q + dir * 0.14;
  float ahead = noise(sampleQ) * 0.5 + noise(mat2(2.0,-1.0,1.0,2.0) * sampleQ + 13.0) * 0.25 + 0.094;
  float billow = noise(q * 21.0 + vec2(detail, body) * 2.0) - 0.5;
  // Light that grazes a broken edge can still be blocked by the next
  // bank. A coarser second step avoids tracing the entire cloud column.
  float bank = ahead;
  if (uDetail > .45) bank = mix(ahead, noise(q + dir * .38), .42);
  float shade = smoothstep(threshold - .08, threshold + .16, bank) * depth;
  float face = smoothstep(-0.083, 0.135, body - ahead + billow * 0.051);
  float skirt = 1.0 - smoothstep(0.035, 0.17, edge + 0.047 * billow);
  float rim = skirt * (0.21 + 0.79 * face);
  float direct = exp(-sunDistance * 3.0);
  float storm = uStory.y * 0.45 + uSkyFlow.x * 0.27;
  float thickness = (0.71 * depth + 0.29 * body) * (0.51 + 0.49 * moisture);
  vec3 base = mix(vec3(0.84, 0.90, 0.96), vec3(0.32, 0.415, 0.53), thickness);
  base *= 0.82 + 0.16 * uCloudForm.w + 0.20 * face - storm * 0.22;
  base *= 1.0 - shade * vec3(.155, .127, .092);
  float scatter = (1.0 - .76 * shade) * (.12 * face + rim * (.12 + .42 * direct));
  base += tint * scatter * (1.0 - moisture * .62);
  base += vec3(.048,.038,.024) * uStory.z * (1.0 - depth) * light;
  color = mix(color, base, day);

  // Low banks go violet first. Sunlight lingers on their broken edges,
  // then migrates up to the thinner cloud long after the disk has set.
  float hour = exp(-square((uSun.z - 0.015) * 5.7)) * (1.0 - storm);
  float rose = smoothstep(-0.14, 0.12, uSun.z);
  vec3 ember = mix(vec3(0.95, 0.27, 0.21), vec3(1.0, 0.65, 0.29), rose);
  float facing = 0.29 + 0.71 * exp(-square(sunDistance * 1.3));
  float exposure = hour * facing * light;
  color *= 1.0 - vec3(0.10, 0.31, 0.26) * exposure;
  color += ember * exposure * (0.13 + 0.14 * face + 0.75 * rim + direct * 0.24);
  color += vec3(0.13, 0.061, 0.155) * uWorld.z * (1.0 - day) * (0.42 + 0.58 * depth);
  return color;
}
vec3 daylightOptics(vec2 p, vec2 sun, float cirrus, vec3 tint) {
  if (uWorld.x < 0.005 || uSun.z < 0.025 || solarVisibility() < 0.001) return vec3(0.0);
  float clearAir = (1.0 - uWeather.y * 0.86) * (1.0 - uSkyFlow.x * 0.90);
  float broken = smoothstep(0.16, 0.34, uWeather.x) * (1.0 - smoothstep(0.58, 0.80, uWeather.x));
  vec2 fromSun = p - sun;
  float radius = length(fromSun);
  vec3 light = vec3(0.0);
  // A finite fan samples apertures in the same advected lower-cloud field.
  // The perspective fan is an artistic impression of almost parallel beams,
  // not a second set of unrelated moving spotlights.
  if (broken > 0.001 && fromSun.y < 0.0 && radius < 0.70) {
    float a = atan(fromSun.x, -fromSun.y + 0.035);
    vec2 aperture = sun + fromSun / max(radius, 0.001) * 0.075;
    float apertureH = max(0.0, (aperture.y - ${SEA_LEVEL}) / (1.0 - ${SEA_LEVEL}));
    vec2 apertureUV = lowCloudCoordinates(aperture, apertureH);
    float apertureBody = fbm(apertureUV) + (uDetail < .45 ? .5 : noise(apertureUV * 3.0)) * .10;
    float threshold = 0.76 - uWeather.x * 0.50;
    float gaps = 1.0 - smoothstep(threshold - 0.025, threshold + 0.075, apertureBody);
    float rays = square(gaps);
    float fan = exp(-square(a * 2.0)) * exp(-radius * 3.0);
    fan *= smoothstep(0.025, 0.095, radius) * (1.0 - smoothstep(0.51, 0.70, radius));
    float moisture = 0.30 + uWeather.w * 0.35 + uStory.z * 0.35;
    light += tint * rays * fan * broken * moisture * 0.13;
  }
  // Ice prisms have a roughly twenty-two-degree minimum deviation. Angular
  // distance, rather than a screen circle, retains the ring under perspective.
  // Red is on the inner edge, opposite the colour order of a primary rainbow.
  // They favour a thin, humid veil instead of appearing on every clear day.
  float iceWeather = smoothstep(0.53, 0.83, uWeather.w) * (1.0 - smoothstep(0.44, 0.68, uWeather.x));
  iceWeather *= smoothstep(0.37, 0.68, uCloudForm.w);
  float solarAngleCosine = solarCosine(p);
  if (iceWeather > 0.001 && solarAngleCosine > 0.89 && solarAngleCosine < 0.95) {
    vec3 angleCosine = cos(vec3(0.38397, 0.39095, 0.39794));
    vec3 ringDelta = (vec3(solarAngleCosine) - angleCosine) / vec3(0.0030, 0.0035, 0.0040);
    vec3 ring = exp(-ringDelta * ringDelta);
    float arc = 0.25 + min(cirrus * 4.5, 0.75);
    light += ring * iceWeather * arc * 0.070;
    float lowSun = 1.0 - smoothstep(0.35, 0.78, uSun.z);
    float sundog = exp(-square(viewRay(p).y - uSolarView.z) / 0.00020)
      * exp(-square((solarAngleCosine - 0.9272) / 0.0065));
    light += vec3(0.14, 0.10, 0.065) * sundog * lowSun * iceWeather;
  }
  return light * uWorld.x * clearAir * solarVisibility();
}

// Both the visible rain shafts and the bow sample this exact finite screen of
// airborne drops: wind shear, irregular cloud base, columns and virga foot.
// Keeping one field prevents a rainbow from extending into the dry sky above
// a shower, below evaporated virga, or sideways beyond its trailing edge.
vec4 rainBankSample(vec2 p, float aspect) {
  if (p.y < ${SEA_LEVEL} || p.y > ${SEA_LEVEL} + 0.32) return vec4(0.0);
  float center = (uClimate.y - 0.5) * aspect;
  float width = max(0.07, uClimate.z * aspect);
  float slant = sin(uWind.x) * (0.035 + uWeather.z * 0.07);
  float x = (p.x - center + (p.y - ${SEA_LEVEL}) * slant) / width;
  if (abs(x) > 1.65) return vec4(x, 0.0, 0.0, 0.0);
  float drift = uCloudOffset.x + uCloudOffset.y * 0.04;
  float broad = noise(vec2(x * 3.1 + drift, 37.0));
  float base = ${SEA_LEVEL} + 0.135 + broad * 0.065;
  float underCloud = 1.0 - smoothstep(base - 0.020, base + 0.035, p.y);
  float sides = exp(-pow(abs(x) * 1.18, 3.0));
  float column = noise(vec2(x * 6.0 + drift, 19.0));
  float gust = sin(uWind.z + p.y * 7.0) * uWind.w;
  float fall = noise(vec2(x * 31.0 + drift * 2.0 + gust * 0.13,
    p.y * 3.0 - uCloudOffset.y * 0.12));
  float shafts = smoothstep(0.24, 0.76, column) * (0.63 + fall * 0.37);
  float drying = smoothstep(0.36, 0.77, uWeather.w);
  float virgaEnd = ${SEA_LEVEL} + (1.0 - drying) * (0.040 + broad * 0.036);
  float foot = smoothstep(virgaEnd - 0.006, virgaEnd + 0.040, p.y);
  return vec4(x, broad, column, sides * underCloud * shafts * foot);
}

// A primary rainbow is a 40–42 degree cone around the antisolar direction.
// Water is necessary now; a wet roof alone is not a screen of airborne drops.
// https://www.weather.gov/fgz/Rainbow
// https://cloudatlas.wmo.int/en/primary-rainbow.html
// https://weather.metoffice.gov.uk/learn-about/weather/optical-effects/rainbows
vec3 primaryRainbow(vec2 p, float aspect) {
  if (uPhenomena.w < 0.001 || uSun.z <= 0.0 || uSun.z >= 0.7331) return vec3(0.0);
  float cosine = dot(viewRay(p), -solarDirection());
  // Cheap cone rejection precedes all rain-texture work. Red lies outside;
  // broad, overlapping responses suggest a continuous spectrum, not hard bands.
  if (cosine < 0.57 || cosine > 0.800) return vec3(0.0);
  vec4 bank = rainBankSample(p, aspect);
  float bankDrops = uRainbow.z * bank.w;
  // Local rain spans the view; a distant shower supplies only its own low,
  // incomplete arc. No full bow materialises above an isolated rain bank.
  float droplets = max(uRainbow.y * 0.76, bankDrops);
  if (droplets < 0.001) return vec3(0.0);
  vec3 primaryDelta = (vec3(cosine) - cos(vec3(0.73304, 0.71558, 0.69813))) / vec3(0.0057, 0.0060, 0.0063);
  vec3 primary = exp(-primaryDelta * primaryDelta);
  // The CPU has tested a finite solar aperture in the source's moving cloud
  // field. Rain along the viewing ray is not sufficient on its own.
  float light = uPhenomena.w * droplets * uWorld.x;
  vec3 color = primary * vec3(0.95, 0.82, 0.90) * 0.25;
  // A second reflection is much weaker and has reversed colour order.
  // It is allowed only in a substantial shower, never on top of an ice halo.
  if (droplets > 0.50 && uRainbow.x > 0.40) {
    vec3 secondaryDelta = (vec3(cosine) - cos(vec3(0.87266, 0.90757, 0.94248))) / vec3(0.010, 0.011, 0.012);
    vec3 secondary = exp(-secondaryDelta * secondaryDelta);
    color += secondary * 0.045 * smoothstep(0.40, 0.80, uRainbow.x);
  }
  // The longer sunward optical path at sunset preferentially removes blue.
  // Dense fog attenuates this saturated rain bow; mist is not substituted for
  // the larger drops that would be needed to retain distinct spectral bands.
  vec3 spectrum = exp(-vec3(0.04, 0.13, 0.30) * 0.25
    / max(0.10, sin(uSun.z) + 0.06));
  return color * spectrum * light * (0.75 + uRainbow.w * 0.25);
}
vec3 lunarHalo(vec2 p, vec2 moon) {
  if (uWorld.y < 0.01 || uMoon.w < 0.04) return vec3(0.0);
  float phase = 0.5 - 0.5 * cos(uMoon.z);
  float thinCloud = smoothstep(0.08, 0.25, uWeather.x) * (1.0 - smoothstep(0.50, 0.72, uWeather.x));
  float ice = smoothstep(0.57, 0.86, uWeather.w) * smoothstep(0.35, 0.70, uCloudForm.w);
  float ring = exp(-square((length(p - moon) - 0.185) / 0.0075));
  return vec3(0.25, 0.31, 0.34) * ring * phase * phase * thinCloud * ice * uWorld.y * (1.0 - uWeather.y) * 0.12;
}
float seaCloudShadow(vec2 p, float depth, float aspect) {
  if (uWorld.x < 0.005 || uWeather.x < 0.10) return 1.0;
  float projectedH = 0.15 + depth * 1.7;
  // Bound the near-horizon projection; an off-screen sun must not drag the
  // cloud-shadow texture arbitrarily fast when it passes the camera's side.
  float sunward = clamp(uSolarView.x / max(0.20, abs(uSolarView.z)), -2.0, 2.0) * 0.08;
  vec2 projected = vec2(p.x + sunward, 0.0);
  vec2 q = lowCloudCoordinates(projected, projectedH);
  float field = fbm(q) + noise(q * 3.0) * 0.10;
  float threshold = 0.76 - uWeather.x * 0.50;
  float cloud = smoothstep(threshold - 0.045, threshold + uCloudForm.z + 0.025, field);
  return 1.0 - cloud * uWorld.x * (0.18 + uWeather.x * 0.09);
}
`;
