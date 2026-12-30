import{A as r,C as s,G as l,I as i,K as n,r as t,t as a}from"./chunk-H7Z2EZ4H.js";import"./chunk-ZP5K67OM.js";import"./chunk-VMBYTZTQ.js";import{e}from"./chunk-HKUXMA7O.js";var c=`
// Inverse stereographic panorama, paired with projectSun. Its rational form
// needs no per-pixel trigonometry. Coordinates are right/up/forward here.
vec3 viewRay(vec2 p) {
  vec2 q = vec2(p.x, p.y - ${e});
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
  float hill = ${e} + 0.012 + noise(vec2(x * 3.5 + 28.0, 9.0)) * 0.025;
  hill += noise(vec2(x * 11.0, 4.0)) * 0.014;
  hill *= 0.99 + sin(x * 2.1) * 0.01;
  // The headland descends geometrically into the sea. Its material is opaque,
  // including its shallow left edge; distant haze is a colour, not transparency.
  return ${e} + max(hill - ${e}, 0.0) * smoothstep(-0.12, 0.35, x);
}
float headlandMask(vec2 p) {
  if (p.y > ${e} + 0.065) return 0.0;
  float pixel = max(0.00065, 0.70 / uResolution.y);
  return 1.0 - smoothstep(headlandHeight(p.x) - pixel, headlandHeight(p.x) + pixel, p.y);
}
float directSourceVisibility(vec2 source) {
  return smoothstep(-0.010, 0.013, source.y - headlandHeight(source.x));
}
float waterSourceVisibility(vec2 source, float depth) {
  // A foreground water patch sees a lower ridge angle than the distant water
  // at its foot. Do not switch the whole sea off when the observer loses the sun.
  float ridge = headlandHeight(source.x) - ${e};
  float distanceFactor = mix(1.0, 0.42, smoothstep(0.005, 0.18, depth));
  return smoothstep(-0.010, 0.012, source.y - ${e} - ridge * distanceFactor);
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
    float apertureH = max(0.0, (aperture.y - ${e}) / (1.0 - ${e}));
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
  if (p.y < ${e} || p.y > ${e} + 0.32) return vec4(0.0);
  float center = (uClimate.y - 0.5) * aspect;
  float width = max(0.07, uClimate.z * aspect);
  float slant = sin(uWind.x) * (0.035 + uWeather.z * 0.07);
  float x = (p.x - center + (p.y - ${e}) * slant) / width;
  if (abs(x) > 1.65) return vec4(x, 0.0, 0.0, 0.0);
  float drift = uCloudOffset.x + uCloudOffset.y * 0.04;
  float broad = noise(vec2(x * 3.1 + drift, 37.0));
  float base = ${e} + 0.135 + broad * 0.065;
  float underCloud = 1.0 - smoothstep(base - 0.020, base + 0.035, p.y);
  float sides = exp(-pow(abs(x) * 1.18, 3.0));
  float column = noise(vec2(x * 6.0 + drift, 19.0));
  float gust = sin(uWind.z + p.y * 7.0) * uWind.w;
  float fall = noise(vec2(x * 31.0 + drift * 2.0 + gust * 0.13,
    p.y * 3.0 - uCloudOffset.y * 0.12));
  float shafts = smoothstep(0.24, 0.76, column) * (0.63 + fall * 0.37);
  float drying = smoothstep(0.36, 0.77, uWeather.w);
  float virgaEnd = ${e} + (1.0 - drying) * (0.040 + broad * 0.036);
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
`;var u=`
vec3 remoteRain(vec3 color, vec2 p, float aspect) {
  float strength = uClimate.x;
  if (strength < 0.001 || p.y < ${e} || p.y > ${e} + 0.32) return color;
  // The bow and its rain shafts share the same advected screen of droplets.
  vec4 bank = rainBankSample(p, aspect);
  float x = bank.x;
  if (abs(x) > 1.65) return color;
  float broad = bank.y;
  float base = ${e} + 0.135 + broad * 0.065;
  float sides = exp(-pow(abs(x) * 1.18, 3.0));
  float column = bank.z;
  float opacity = strength * bank.w;
  opacity *= 0.35 + 0.35 * smoothstep(${e} + 0.015, base, p.y);
  vec3 rainColor = mix(vec3(0.031, 0.050, 0.070), vec3(0.40, 0.51, 0.57), uWorld.x);
  rainColor += vec3(0.14, 0.063, 0.029) * uWorld.z;
  color = mix(color, rainColor, min(opacity, 0.60));
  // A local shower carries its own scalloped cloud bank. Even when the
  // large-scale cloud field is clear, every shaft has a visible parent cloud.
  // Reusing the column noise keeps that attachment continuous as it drifts.
  float capHeight = mix(base, ${e} + 0.169, 0.62) + 0.018 + column * 0.013;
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

// Moist air makes the rays in daylightOptics visible below the cloud deck.
// Use the same opening, with a soft penumbra through thin cloud at its edges.
vec3 rainShafts(vec2 p, float aspect, float height, float moisture) {
  float light = uWorld.x * smoothstep(0.035, 0.16, uSun.z) * (1.0 - uEclipse.w);
  light *= moisture * (1.0 - uWeather.y) * (1.0 - uStory.y) * solarVisibility();
  if (light < 0.002 || p.y >= uSun.y || height < -0.015) return vec3(0.0);
  vec2 sun = vec2((uSun.x - 0.5) * aspect, uSun.y);
  vec2 delta = p - sun;
  float radius = length(delta);
  vec2 ray = delta / max(0.001, radius);
  float fan = smoothstep(0.48, 0.90, -ray.y) * exp(-square(ray.x * 1.67) - radius * 1.50);
  fan *= smoothstep(0.05, 0.14, radius) * (1.0 - smoothstep(0.52, 0.84, radius));
  fan *= smoothstep(-0.015, 0.042, height);
  if (light * fan < 0.002) return vec3(0.0);
  vec2 aperture = sun + ray * 0.075;
  vec2 q = lowCloudCoordinates(aperture, max(0.0, (aperture.y - ${e}) / (1.0 - ${e})));
  float density = fbm(q) + noise(q * 3.0) * 0.10;
  float threshold = 0.76 - uWeather.x * 0.50;
  float gap = 1.0 - smoothstep(threshold - 0.035, threshold + uCloudForm.z * 0.82, density);
  vec3 sunlightColor = mix(vec3(1.0, 0.70, 0.45), vec3(1.0, 0.94, 0.81), smoothstep(0.05, 0.52, uSun.z));
  return sunlightColor * (light * fan * gap * 0.20);
}

vec3 crossingRain(vec3 color, vec2 p, float aspect) {
  float strength = uRainFront.x;
  float reach = uRainFront.y;
  float height = p.y - ${e};
  float base = 0.137 + 0.55 * square(reach);
  float depth = 0.007 + 0.29 * square(reach) * reach;
  float moisture = max(strength, uStory.z);
  if (moisture < 0.001) return color;
  // Openings in the cloud remain visible behind the receding shower.
  color += rainShafts(p, aspect, height, moisture);
  if (strength < 0.001 || height > base * 1.85 || height < -depth * 1.65) return color;

  // The same perspective expansion raises the cloud base in the view and
  // moves its footprint down the water. Shear carries each shaft downwind.
  // Preserve the angular width of the cloud on a portrait crop.
  float width = max(0.83 * base, aspect * (0.10 + uClimate.z * 0.30 + 0.68 * square(reach)));
  float wind = uRainFront.w * cos(uWind.x);
  float x = (p.x - uRainFront.z * aspect + height * wind * (0.15 + 0.24 * reach)) / width;
  if (abs(x) > 1.95) return color;
  float y = height / base;
  float drift = uCloudOffset.x;
  float billow = noise(vec2(x * 3.4 + drift, 5.7 + y * 1.4));
  float bank = exp(-square(x * (0.92 + 0.20 * billow))) * (1.0 - smoothstep(1.58, 1.95, abs(x)));
  bank *= smoothstep(-1.65, -1.28, height / depth) * (1.0 - smoothstep(1.49, 1.85, y));
  // The same gust carries the ragged base and its precipitation. Allow the
  // falling water to spread out towards the sea, losing the fine striations.
  float gust = uWind.w * sin(uWind.z + y * 1.8 - x * 1.3) * uMotion;
  float column = x + 0.048 * gust + 0.085 * (billow - 0.5);
  float folds = noise(vec2(column * 6.8 + drift * 2.0, y * 1.47 + 41.0));
  float fall = noise(vec2(column * 32.0 + drift * 9.0, y * 3.4 + uSkyFlow.z * 0.24));
  float lower = 1.0 - smoothstep(-0.06, 0.84, y);
  float sheets = mix(folds, billow, 0.26 + 0.42 * lower) + (fall - 0.5) * (0.24 - 0.16 * lower);
  float sea = height / depth + 0.58 + 0.49 * sheets + 0.17 * x;
  float edge = 0.81 + 0.21 * billow + 0.09 * folds;
  float curtain = smoothstep(-0.41, 0.40, sea) * (1.0 - smoothstep(edge - 0.13, edge + 0.10, y));
  float spray = exp(-square(sea * 2.05)) * sheets * smoothstep(0.08, 0.47, reach);
  // At first the promontory stands in front of the rain. As it passes, the
  // broken leading edge also veils the ridge and the moving water below it.
  if (height < 0.065 && height > -0.015 && reach < 0.60) {
    bank *= 1.0 - headlandMask(p) * smoothstep(-0.015, 0.005, height)
      * (1.0 - smoothstep(0.19, 0.60, reach));
  }
  float shade = strength * bank * (1.0 - 0.52 * uWeather.y);
  vec3 glint = vec3(0.12, 0.060, 0.027) * uWorld.z + vec3(0.04, 0.057, 0.072) * uMoonlight;
  glint += vec3(0.29, 0.34, 0.47) * uSkyFlow.y;
  vec3 rainDay = mix(vec3(0.29, 0.38, 0.46), vec3(0.46, 0.56, 0.61), lower);
  vec3 rain = mix(vec3(0.038, 0.063, 0.087), rainDay, uWorld.x) + glint;
  float drops = curtain * (0.16 + 0.60 * sheets) * (1.0 - uPhenomena.w * 0.45);
  color = mix(color, rain, shade * drops);
  color += mix(vec3(0.02, 0.037, 0.05), vec3(0.13, 0.17, 0.18), uWorld.x) * spray * shade;
  if (y < 0.50) return color;

  // Model a continuous shaded underside and smaller lobes catching light
  // above it. The edge overlaps the first drops even in a gap in the sky.
  vec2 q = vec2(x * 4.3 + drift, y * 5.8 + uCloudOffset.y);
  float roll = noise(q) * 0.64 + noise(mat2(2.0, -1.0, 1.0, 2.0) * q + 13.0) * 0.36;
  float rim = y - edge + (roll - 0.5) * 0.17;
  float shelf = smoothstep(-0.19, 0.035, rim) * (1.0 - smoothstep(0.055, 0.23 + roll * 0.40, rim));
  float face = smoothstep(0.018, 0.35, rim + (0.5 - roll) * 0.23);
  vec3 cloudDay = mix(vec3(0.24, 0.32, 0.39), vec3(0.66, 0.72, 0.74), face);
  vec3 cloud = mix(vec3(0.020, 0.033, 0.051), cloudDay, uWorld.x) + glint * (0.55 + face * 0.52);
  return mix(color, cloud, shelf * shade * (0.61 + roll * 0.30));
}

vec3 localWeather(vec3 color, vec2 p, float aspect, float h) {
  color = crossingRain(color, p, aspect);
  float strength = uClimate.w;
  // Limit the work and the mist to the far sea. Foreground land and water
  // remain grounded, and no fixed light-coloured strip follows the shoreline.
  if (strength < 0.001 || p.y < ${e} - 0.052 || p.y > ${e} + 0.115) return color;
  float center = (uClimate.y - 0.5) * aspect;
  float width = max(0.10, uClimate.z * aspect * 1.55);
  float x = (p.x - center) / width;
  if (abs(x) > 2.1) return color;
  vec2 flow = uCloudOffset * vec2(1.0, 0.12);
  float roll = noise(vec2(x * 2.6 + flow.x, flow.y + 71.0));
  float fine = noise(vec2(x * 11.0 + flow.x * 2.0,
    (p.y - ${e}) * 57.0 + flow.y * 0.7));
  float height = ${e} + 0.008 + (roll - 0.5) * 0.032;
  float vertical = exp(-square((p.y - height) / (0.014 + roll * 0.022)));
  float lateral = exp(-pow(abs(x) * 0.93, 3.0));
  float shape = vertical * lateral * (0.54 + fine * 0.46);
  shape *= smoothstep(${e} - 0.052, ${e} - 0.021, p.y);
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
  visible *= smoothstep(${e} - 0.001, ${e} + 0.0015, rim.y);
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
`;var f=`
vec3 ocean(vec2 p, float aspect, float depth) {
  float horizon = p.y + depth;
  float day = uWorld.x;
  // Same projection and phase as sampleSea. Increasing phase advances the
  // crest towards the viewer as the projected water distance decreases.
  vec2 water = vec2(p.x * 2.3 / (depth + 0.13), 0.96 / (depth + 0.047));
  vec2 windHeading = vec2(cos(uWind.x), sin(uWind.x));
  vec2 screenPosition = vec2(p.x / aspect + 0.5, 1.0 - p.y);
  float gustSpace = dot(screenPosition - vec2(0.5, 0.75), vec2(2.3 * windHeading.x, 10.0 + 2.0 * windHeading.y));
  float front = pow(0.5 + 0.5 * cos(uWind.z - gustSpace), 4.0);
  float wind = clamp(uWeather.z * 0.66 + front * uWind.w * 0.62, 0.0, 1.0);
  float energy = min(1.0, uSea.x + 0.97 * wind) * (0.38 + 0.62 * uMotion);
  float amplitude = 0.18 + 0.82 * energy;
  float bend = sin(water.x * 0.91 + water.y * 0.31 + 0.72 * uWaves.x)
    + 0.46 * sin(water.x * 1.83 - water.y * 0.39 + uWaves.w);
  float phase = water.y * 3.14 + water.x * (0.47 + 0.41 * windHeading.y) + bend + uSea.y;
  float crossPhase = water.y * 5.41 - water.x * (1.5 - 0.44 * windHeading.y) - 0.81 * bend + uSea.z;
  float swell = sin(phase), crossing = sin(crossPhase);
  float longSlope = cos(phase), crossSlope = cos(crossPhase);
  float lift = amplitude * (0.69 * swell + 0.31 * crossing);
  float breaker = energy * smoothstep(0.49, 0.97, 0.84 * swell + 0.16 * crossing);
  float roughness = min(1.0, 0.10 + energy * 0.82 + uSkyFlow.x * 0.16);

  // Short ripples ride up the face and compress along the lip. Filter out
  // smaller wavelengths in the distance before they can turn into flicker.
  vec2 skin = water + vec2(0.045 * crossSlope, 0.26 * lift + 0.06 * crossSlope);
  float broad = noise(skin * vec2(1.25, 0.89) + uWaves.xy * 0.29);
  float grain = noise(skin * vec2(4.8, 2.9) + uWaves.zw * 0.43);
  float nearWater = smoothstep(0.002, 0.031, depth);
  float detail = smoothstep(0.012, 0.082, depth);
  float fineAngle = skin.y * 13.3 + skin.x * (2.8 + windHeading.y) + uSea.w
    + (broad - 0.5) * 5.3 + (grain - 0.5) * 2.3;
  float small = sin(fineAngle);
  float fineSlope = cos(fineAngle);
  vec2 capillary = vec2(skin.x * 14.2, skin.y * 9.7 + small * 0.37);
  float fleck = noise(capillary + uWaves.zw * 0.73);
  float facets = uDetail < .60 ? .5 : noise(vec2(skin.x * 36.0 + fineSlope, skin.y * 26.0 + 2.8 * grain)
    + 1.35 * uWaves.xy);
  float chop = (small * 0.55 + (fleck - 0.5) * 1.12 + (facets - 0.5) * detail * 0.79) * nearWater;
  float slope = (0.65 * longSlope + 0.35 * crossSlope) * amplitude
    + (fineSlope * 0.41 + chop * 0.39) * roughness * nearWater;
  float lip = 0.78 * swell + 0.22 * crossing + (grain - 0.5) * 0.41 + 0.16 * chop;
  float crest = smoothstep(0.61, 1.14, lip) * (0.14 + 0.86 * amplitude)
    * mix(0.19, 1.0, nearWater);
  float fine = smoothstep(0.49, 1.12, chop) * (0.21 + 0.79 * roughness);

  vec3 color = mix(vec3(0.007, 0.020, 0.031), vec3(0.061, 0.236, 0.266), day);
  color += vec3(0.008, 0.017, 0.024) * uMoonlight;
  // A gust first makes a dark, rough patch on the water, before individual
  // short glints become visible inside it.
  color *= 1.0 - front * uWind.w * (0.045 + day * 0.040);

  // Add signed wave packets before lighting, so crossing troughs can
  // cancel crests. Their combined slope also displaces the sky reflection.
  float pulse = 0.0;
  vec2 gradient = vec2(0.0);
  if (uTime - uRipple[0].z < 4.0) {
    for (int i = 0; i < 4; ++i) {
      vec3 hit = uRipple[i];
      float age = uTime - hit.z;
      if (age < 0.0 || age >= 4.0) continue;
      vec2 off = p - vec2((hit.x - .5) * aspect, hit.y);
      off.y *= 1.55 + 1.5 * smoothstep(.025, .20, hit.y);
      float r = length(off);
      float wave = r - age * .112 + .009 * chop + .005 * lift;
      float envelope = exp(-square(wave * 23.) - age * (1.14 + .48 * roughness));
      float angle = wave * 121. - age * 2.;
      pulse += sin(angle) * envelope;
      gradient += cos(angle) * envelope * off / max(.004, r);
    }
    pulse = clamp(pulse, -1.0, 1.0) * (.72 + .28 * fleck);
  }

  if (uReflectionReady > 0.5) {
    // A compressed oblique view of the sky, perturbed by two wave scales.
    // The horizon remains pinned; there is no straight, moving mirror seam.
    float reflectionHeight = horizon + depth * (2.15 + roughness * 0.40 + uRings.x * 0.64);
    vec2 tilt = vec2((longSlope * 0.18 - crossSlope * 0.24 + chop * 0.45) * amplitude / max(aspect, 0.35),
      slope + lift * 0.22) * (0.006 + depth * 0.29);
    vec2 reflectedUV = vec2(p.x / aspect + 0.5, reflectionHeight) + tilt
      + gradient * vec2(.012 / aspect, .025);
    float skyFloor = min(0.98, horizon + uReflectionTexelY * 1.5);
    reflectedUV = clamp(reflectedUV, vec2(0.002, skyFloor), vec2(0.998, 0.985));
    vec2 blur = vec2((grain - 0.5) * (0.008 + depth * 0.036) / max(aspect, 0.35),
      (broad - 0.5) * (0.008 + depth * 0.075)) * roughness;
    vec3 reflectionA = texture2D(uSkyReflection, reflectedUV).rgb;
    vec3 reflectionB = uDetail < .60 ? reflectionA : texture2D(uSkyReflection, clamp(reflectedUV + blur,
      vec2(0.002, skyFloor), vec2(0.998, 0.985))).rgb;
    vec3 reflected = mix(reflectionA, reflectionB, 0.34 + roughness * 0.20);
    float grazing = exp(-depth * 18.0);
    float reflectionAmount = 0.24 + grazing * 0.32 + (1.0 - roughness) * 0.11
      - 0.21 * slope * nearWater;
    // Absorption gives a quiet marine tint without inventing an aurora colour.
    reflected *= mix(vec3(0.65, 0.80, 0.84), vec3(0.92, 0.84, 0.89),
      max(uWorld.z, uRings.x));
    color = mix(color, reflected, clamp(reflectionAmount, 0.055, 0.84));
    color += (reflected - color) * (crest + fine) * 0.15;
#ifdef EFFECT_coast
    if (uDawn.x > .001) {
      // High facets catch tomorrow first. The troughs keep the night.
      float lipLight = clamp(.80 * crest + .37 * fine + .54 * lift, 0., 1.);
      float spread = smoothstep(.0, 1., uDawn.x * 1.43 + .53 * lipLight - .39);
      vec3 dawn = texture2D(uDawnSky, reflectedUV).rgb;
      float distanceX = p.x - uDawn.y + (broad - .5) * depth * .8;
      float path = exp(-square(distanceX / (.048 + .85 * depth)));
      float sheen = exp(-square(distanceX / (.38 + .83 * depth)));
      float light = (.15 + .54 * lipLight + .29 * fleck) * (.28 + .72 * sheen);
      dawn *= vec3(1.32, 1.11, 1.08) * (.73 + .41 * grazing + .46 * lipLight);
      dawn += vec3(1., .51, .18) * light * (.25 + path * uDawn.z);
      color = mix(color, dawn, spread * (.63 + .17 * grazing + .19 * lipLight));
      color += vec3(.32,.13,.038) * lipLight * uDawn.x * (sheen + .18);
    }
#endif
  }

  // The shaded face, translucent upper edge and whitecap are separate.
  // Only the steepest portions break. Torn foam thins out behind the front.
  float face = smoothstep(-0.04, 0.91, slope) * nearWater;
  color *= 1.0 - face * 0.31 - max(-lift, 0.0) * 0.15;
  color += mix(vec3(0.021, 0.068, 0.091), vec3(0.062, 0.252, 0.26), day)
    * (crest * 0.69 + fine * 0.42 + max(0.0, lift) * 0.15) * (0.36 + 0.64 * uMotion);
  float turbulence = grain * 0.42 + broad * 0.26 + fleck * 0.32;
  float torn = smoothstep(0.44, 0.73, turbulence + 0.12 * chop);
  float cap = smoothstep(0.49, 1.06, lip + 0.21 * (fleck - 0.5));
  float lace = smoothstep(0.62, 0.96, small * 0.68 + 0.7 * grain) * torn;
  float wake = smoothstep(0.35, 0.97, 0.78 * sin(phase - 0.8) + 0.22 * crossing);
  float foam = (cap * torn * (0.36 + 0.64 * breaker) + 0.46 * wake * lace
    + 0.32 * lace * energy) * smoothstep(0.26, 0.94, energy);
  // Small holes and bright filaments trail down the back of a breaking wave.
  float bubbles = smoothstep(0.33, 0.69, 0.61 * facets + 0.39 * fleck);
  foam *= nearWater * (0.52 + detail * (0.08 + 0.72 * bubbles));
  foam += 0.33 * detail * energy * breaker * bubbles * smoothstep(0.56, 0.85, fleck);
  vec3 foamLight = mix(vec3(0.056, 0.108, 0.152) + uMoonlight * vec3(0.15, 0.20, 0.24),
    vec3(0.81, 0.92, 0.91) * (1.0 - 0.26 * uWeather.x), day);
  color = mix(color, foamLight + uWorld.z * vec3(0.17, 0.067, 0.028), min(0.91, foam));

  float sunX = (uSun.x - 0.5) * aspect + (broad - 0.5) * depth * 0.74;
  float reflection = exp(-square((p.x - sunX) / (0.016 + depth * 0.83)));
  // Fleeting, broken paths of reflected light follow the local facets.
  // The narrow direct glints disappear before the diffuse colour of dusk.
  float sliver = 1.0 - smoothstep(0.025, 0.19, abs(slope + 0.25 * lift + 0.14 * chop));
  float glitter = sliver * smoothstep(0.49, 0.82, facets + 0.22 * fleck) * nearWater;
  float ember = exp(-square((p.x - sunX) / (0.25 + depth * 1.70)));
  float afterglow = uWorld.z * (1.0 - uEclipse.w) * (1.0 - 0.61 * uWeather.x);
  color += vec3(0.40, 0.118, 0.082) * afterglow * ember * (0.13 + crest * 0.39 + glitter * 0.31);
  vec2 solarSource = vec2((uSun.x - 0.5) * aspect, uSun.y);
  if (uSun.z > -0.08 && solarVisibility() > 0.001 && reflection > 0.001) {
    color += sunlight() * uWaterSources.x * reflection * (crest * 0.84 + fine * 0.28 + glitter * 1.17)
      * exp(-depth * 3.4) * smoothstep(-0.08, 0.12, uSun.z)
      * waterSourceVisibility(solarSource, depth) * solarVisibility() * (1.0 - uEclipse.w);
  }
  float moonX = (uMoon.x - 0.5) * aspect + (broad - 0.5) * depth * 0.50;
  float lunar = exp(-square((p.x - moonX) / (0.018 + depth * 0.72)));
  vec2 lunarSource = vec2((uMoon.x - 0.5) * aspect, uMoon.y);
  if (uWorld.y > 0.001 && uMoon.w > 0.0 && lunar > 0.001) {
    color += vec3(0.34, 0.43, 0.51) * uWaterSources.y * lunar * (crest * 0.64 + fine * 0.29 + glitter * 0.9)
      * uWorld.y * sqrt(sin(uMoon.w)) * (0.5 - 0.5 * cos(uMoon.z))
      * waterSourceVisibility(lunarSource, depth);
  }
  color += vec3(0.23, 0.105, 0.050) * uWorld.z * exp(-depth * 4.0) * 0.20 * (1.0 - uEclipse.w);

  if (uPhenomena.z > 0.001) {
    float bloom = noise(water * vec2(0.18, 0.09) + uSkyFlow.zw * 0.3);
    float livingFoam = (crest * 0.61 + fine * 0.52 + foam * 0.94) * (0.12 + 0.88 * smoothstep(0.32, 0.67, bloom));
    color += vec3(0.012, 0.27, 0.39) * livingFoam * uPhenomena.z * smoothstep(0.012, 0.10, depth);
  }

  if (uTrace.x > 0.001) color += uTrace.x * lostShore(p, aspect, depth, crest, chop, fleck);

  if (abs(pulse) > .001) {
    color *= 1.0 + .19 * min(0.0, pulse);
    color += mix(vec3(.050,.091,.112), vec3(.13,.18,.17), day) * max(0.0, pulse);
    if (uPhenomena.z > 0.001) {
      // Tiny, scattered organisms light up in the spreading disturbance.
      vec2 cells = p * vec2(210.0, 410.0);
      vec2 id = floor(cells);
      vec2 spot = fract(cells) - vec2(0.18 + hash(id + 4.0) * 0.64, 0.18 + hash(id + 17.0) * 0.64);
      float motes = exp(-dot(spot, spot) * 56.0) * smoothstep(0.69, 0.94, hash(id + 39.0));
      float wake = abs(pulse);
      float glimmer = 0.55 + 0.45 * sin(uTime * 6.0 + hash(id) * 6.28318);
      color += vec3(0.018, 0.43, 0.64) * motes * wake * glimmer * uPhenomena.z * 0.90;
    }
  }

  color *= seaCloudShadow(p, depth, aspect);
  color *= 0.50 + 0.50 * smoothstep(0.0, 0.15, p.y);
  float rainDistance = (p.x / aspect + 0.5 - uClimate.y) / max(0.05, uClimate.z);
  float remoteRain = exp(-square(rainDistance)) * uClimate.x;
  float mist = 1.0 - exp(-(uWeather.y * 4.0 + uClimate.w * 1.3 + remoteRain * 0.65) * exp(-depth * 11.0));
#ifdef EFFECT_coast
  // The light rises from below the mist, nearer than the far shore.
  mist *= 1. - .62 * uDawn.x;
#endif
  color = mix(color, mix(vec3(0.07, 0.10, 0.13), vec3(0.60, 0.70, 0.72), day), mist);
  color += mix(vec3(0.040, 0.072, 0.092), vec3(0.15, 0.26, 0.29), day) * exp(-depth * 90.0) * 0.70;
#ifdef EFFECT_transit
  if (uOmen.x == 1.0) {
    float shadow = uOmen.y * smoothstep(-0.5, 0.1, screenPosition.x + 0.7 * depth - 1.0 + uOmen.y);
    color *= 1.0 - shadow * vec3(0.85, 0.83, 0.80);
    float target = uFocus.z + (chop + slope) * depth * 0.39;
    float path = exp(-square((p.x - target) / (0.022 + 0.53 * depth)));
    color += vec3(0.63, 0.79, 0.83) * uOmen.z * path * (0.19 + crest + fine + 0.58 * glitter);
  }
#endif
#ifdef EFFECT_observer
  if (uOmen.x == 2.0) {
    float x = p.x - uFocus.x - uGaze.x * uFocus.z + depth * (slope * 0.32 + chop * 0.57);
    color += vec3(0.73, 0.12, 0.032) * uOmen.z * exp(-square(x / (0.027 + depth * 0.80)))
      * (crest + fine + glitter + 0.05) * smoothstep(0.0, 0.038, depth);
  }
#endif
#ifdef EFFECT_roche
  if (uOmen.x == 5.0) {
    float x = p.x - uFocus.x * .41 + depth * (.54 * slope + .79 * chop);
    float glow = exp(-square(x / (.084 + .65 * uFocus.z + depth * 1.4)));
    color += vec3(1., .225, .062) * uOmen.y * glow * (.13 + .87 * uFocus.w)
      * (.043 + .36 * fine + .62 * crest + .73 * glitter + .15 * breaker);
  }
#endif
#ifdef EFFECT_anchor
  if (uOmen.x == 6.) color = chainSea(color,p,depth,crest,chop,lace);
#endif
#ifdef EFFECT_bell
  if (uOmen.x == 8.) color = bellWater(color,p,depth,crest,fleck);
#endif
#ifdef EFFECT_perihelion
  if (uOmen.x == 12.) color = boilingSea(color,p,depth,chop,crest,fine,glitter);
#endif
#ifdef EFFECT_recursion
  if (uOmen.x == 11.) color += vec3(.29,.53,.82)*uOmen.z*(.14+.56*crest+.22*fleck);
#endif
#ifdef EFFECT_harvest
  if (uOmen.x == 10.) {
    float beam = exp(-square((p.x-uFocus.x+chop*depth*.39)/(.031+.46*depth)));
    color += vec3(1.,.44,.09) * uOmen.z*(1.-uFocus.w)*beam*(.13+.46*fleck+glitter);
    color += vec3(.21,.74,.94) * uOmen.w*(.023+.127*crest+.047*fleck);
  }
#endif
  if (uAfter.y > .001) color = lingeringSea(color,p,aspect,depth,chop,crest,fleck);
#ifdef EFFECT_pelagos
  if (uOmen.x == 7.) {
    float path = exp(-square((p.x-uFocus.w+depth*chop*.52)/(.034+depth*.53)));
    color *= 1.-vec3(.86,.57,.44)*uOmen.y;
    color += vec3(.53,.79,.75)*uOmen.w*path*(.06+crest+fine+glitter);
  }
#endif
  return color;
}
`;var p=`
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
  vec2 origin = vec2(0.0, ${e} + radius + (0.535 - ${e} - base) * bend);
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
  float water = ${e} - p.y;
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
`;function V(o,h="",d=!1){return`
#define EFFECT_${o}
${d?"#define LATTICE":""}
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution, uPointer, uDrift, uCloudOffset, uGalaxy;
uniform vec2 uWaterSources;
uniform float uTime, uMotion;
uniform vec3 uRipple[4], uSun, uLunarLight;
uniform vec4 uMoon, uWorld, uWeather, uWaves, uCosmos, uPhenomena, uSkyFlow, uCloudForm;
uniform vec4 uBand, uBandDetail, uGalaxyShape, uGalaxyPose;
uniform vec4 uWonder, uWonderPose;
uniform float uMoonlight, uPass, uReflectionReady, uReflectionTexelY;
uniform sampler2D uSkyReflection;
#ifdef EFFECT_coast
uniform sampler2D uDawnSky;
uniform vec3 uDawn;
#endif
uniform vec4 uWind, uClimate, uEclipse, uEvents, uSeason, uStory, uRainbow;
uniform vec4 uRainFront;
uniform vec4 uSolarView, uSea;
uniform vec4 uDream, uWhale, uFable;
uniform vec4 uOmen, uFocus;
uniform vec2 uGaze;
uniform float uDetail;
uniform float uStorySeed;

float hash(vec2 p) {
  vec2 cell = mod(p, 256.0);
  float n = mod(cell.x * 37.0 + cell.y * 57.0, 256.0);
  return mod(n * n * 17.0 + n * 131.0, 1021.0) / 1021.0;
}
#ifdef LATTICE
uniform highp sampler2D uLattice;
#endif
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
#ifdef LATTICE
  float n = mod(dot(mod(i, 256.0), vec2(37.0, 57.0)), 256.0);
  vec4 v = texture2D(uLattice, vec2((n + 0.5) / 256.0, 0.5));
  return mix(mix(v.x, v.y, f.x), mix(v.z, v.w, f.x), f.y);
#else
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
#endif
}
float fbm(vec2 p) {
  float value = 0.0, amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += noise(p) * amplitude;
    p = mat2(2.0, -1.0, 1.0, 2.0) * p + 13.0;
    amplitude *= 0.5;
  }
  return value;
}
mat2 rotation(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
float square(float x) { return x * x; }
${o==="visions"?i:""}
${p}

// A different remote system is framed each night. NASA's observed galaxy
// classes inform these structures; this is artistic time, not rapid evolution
// of one real galaxy. All profiles have diffuse edges and no planetary limb.
vec3 distantGalaxy(vec2 p, float aspect) {
  float scale = uGalaxyPose.z * min(1.0, aspect / 0.85);
  vec2 center = vec2((uGalaxyPose.x - 0.5) * aspect, uGalaxyPose.y);
  center += vec2(uCosmos.z * 0.12, (uCosmos.y - 1.0) * 0.06);
  vec2 g = rotation(-uGalaxyShape.w - uGalaxy.y) * (p + uDrift * 0.15 - center) / scale;
  g.y /= uGalaxyPose.w;
  float r = length(g);
  // Do no galaxy texture work outside this small area of the sky.
  if (r >= 3.0) return vec3(0.0);
  float edge = 1.0 - smoothstep(2.2, 3.0, r);
  vec2 seed = uBandDetail.xy;
  float grain = noise(g * 21.0 + seed);
  float patches = noise(g * 4.5 + seed * 0.7);
  vec3 oldStars = vec3(0.46, 0.35, 0.23);
  vec3 youngStars = mix(vec3(0.14, 0.26, 0.34), vec3(0.24, 0.31, 0.39), uBandDetail.z);
  vec3 color = vec3(0.0);

  if (uGalaxyShape.x < 0.5) {
    // A flocculent or grand-design disk: young arms and an old central bulge.
    float a = atan(g.y, g.x + 0.00001);
    float phase = a * uGalaxyShape.y - log(r + 0.18) * uGalaxyShape.z;
    float sharpness = mix(3.0, 10.0, fract(seed.x * 0.17));
    float arms = pow(0.5 + 0.5 * cos(phase), sharpness);
    float dust = pow(0.5 + 0.5 * cos(phase + 0.62), 14.0) * smoothstep(0.18, 0.55, r);
    float disk = exp(-r * 1.6);
    color = youngStars * disk * (0.10 + arms * (0.50 + patches * 0.65)) * (1.0 - dust * 0.70);
    color += oldStars * exp(-r * 5.7) * 0.64;
  } else if (uGalaxyShape.x < 1.5) {
    // Arms begin at the ends of a resolved central stellar bar.
    float a = atan(g.y, g.x + 0.00001);
    float phase = a * 2.0 - log(max(r, 0.62) / 0.62) * uGalaxyShape.z;
    float arms = pow(0.5 + 0.5 * cos(phase), 6.0) * smoothstep(0.48, 0.78, r);
    float bar = exp(-g.y * g.y * 35.0 - g.x * g.x * 2.4);
    float dust = pow(0.5 + 0.5 * cos(phase + 0.48), 16.0) * smoothstep(0.55, 0.9, r);
    color = youngStars * exp(-r * 1.45) * arms * (0.68 + patches * 0.5) * (1.0 - dust * 0.68);
    color += oldStars * (bar * 0.47 + exp(-r * 6.0) * 0.25);
  } else if (uGalaxyShape.x < 2.5) {
    // Old stars form an elongated, softly declining envelope, with no arms.
    // Resolved grain keeps this a remote star cloud rather than a solid orb.
    float envelope = exp(-pow(r * 2.8, 0.78));
    float core = exp(-r * 6.5);
    color = mix(oldStars, vec3(0.29, 0.30, 0.29), smoothstep(0.0, 1.3, r));
    color *= (envelope * 0.80 + core * 0.20) * (0.66 + grain * 0.48);
  } else {
    // An irregular system: unequal off-center star-forming clumps, no disk.
    vec2 offset = vec2(0.50 + fract(seed.x * 0.13) * 0.34, 0.24);
    float cloudA = exp(-dot(g + offset, g + offset) * 2.2);
    float cloudB = exp(-dot(g - vec2(0.42, -0.35), g - vec2(0.42, -0.35)) * 4.2);
    float cloudC = exp(-dot(g - vec2(-0.10, 0.68), g - vec2(-0.10, 0.68)) * 5.5);
    float broken = smoothstep(0.20, 0.80, patches) * (0.54 + grain * 0.68);
    color = youngStars * (cloudA * 0.56 + cloudB * 0.89 + cloudC * 0.42) * broken;
    color += vec3(0.23, 0.14, 0.18) * cloudB * pow(max(grain - 0.48, 0.0) * 1.8, 3.0) * 0.45;
  }
  return color * edge * 0.76;
}

vec3 galacticSky(vec2 p, float aspect) {
  float angle = uGalaxy.x + uCosmos.x + uBand.x;
  vec2 q = rotation(-angle) * (p + uDrift + uPointer * vec2(0.010, 0.006) - vec2(0.0, uBand.w));
  float frequency = 1.7 + mod(uBandDetail.y, 3.0);
  float bend = sin(q.x * frequency + uBandDetail.x * 0.07) * uBand.z;
  bend += sin(q.x * frequency * 0.43 + uBandDetail.y) * uBand.z * 0.35;
  float spine = q.y - bend;
  vec2 flow = vec2(sin(uGalaxy.y) * 0.45, cos(uGalaxy.y) * 0.30);
  float dust = fbm(q * vec2(4.8, 8.0) + uBandDetail.xy + flow);
  float grain = noise(q * 49.0 + uBandDetail.xy + flow * 2.0 + dust * 2.0);
  float band = exp(-pow(abs(spine) / (uBand.y * uCosmos.y), 1.4));
  float lane = spine + (dust - 0.5) * uBand.y * 0.90;
  float rift = exp(-square(lane / (0.006 + uBand.y * 0.13)));
  float split = exp(-square((lane - uBand.y * 0.46) / 0.013)) * uBandDetail.w;
  float fragments = mix(1.0, 0.20 + smoothstep(0.18, 0.75, dust) * 0.80, uBandDetail.w);
  vec3 cool = vec3(0.12, 0.23, 0.29);
  vec3 warm = vec3(0.37, 0.28, 0.19);
  float tint = clamp(uBandDetail.z * 0.65 + smoothstep(-0.65, 0.70, q.x + uCosmos.z) * 0.50, 0.0, 1.0);
  vec3 stars = mix(cool, warm, tint);
  vec3 color = stars * band * (0.32 + dust) * (0.42 + grain * 0.72) * fragments;
  // Optical dust absorbs the starlight behind it; it is not emissive striping.
  color *= (1.0 - rift * 0.82) * (1.0 - split * 0.66);
  return color * 1.45 + distantGalaxy(p, aspect);
}
${a}
${c}
${r}
${s}
${u}
${t}
${l}
${n}
#if defined(EFFECT_transit) || defined(EFFECT_pelagos)
float plate(vec2 p) {
  vec2 cell = floor(p);
  vec2 local = abs(fract(p) - 0.5);
  float edge = max(local.x, local.y);
  float value = hash(cell);
  float bevel = smoothstep(0.435, 0.465, edge) - smoothstep(0.465, 0.48, edge);
  return (0.25 + value * 0.75 + 0.38 * bevel) * (1.0 - smoothstep(0.466, 0.493, edge));
}
#endif
${h}
vec3 sunlight() {
  // Longer optical path at low solar altitude removes more short wavelengths.
  float mass = 1.0 / max(0.09, sin(max(uSun.z, 0.0)) + 0.08);
  return exp(-vec3(0.15, 0.32, 0.70) * mass * 0.22);
}
vec3 sky(vec2 p, float aspect) {
  float h = clamp((p.y - ${e}) / (1.0 - ${e}), 0.0, 1.0);
  float day = uWorld.x, night = uWorld.y, dusk = uWorld.z;
  vec2 sun = vec2((uSun.x - 0.5) * aspect, uSun.y);
  vec3 tint = sunlight();
  vec3 nightSky = mix(vec3(0.014, 0.032, 0.050), vec3(0.004, 0.010, 0.024), pow(h, 0.6));
  // Scattered moonlight raises the whole sky's floor and hides diffuse stars.
  nightSky += vec3(0.026, 0.041, 0.054) * uMoonlight * (0.55 + h * 0.45);
  // The long atmospheric path near the sea whitens the blue; cleaner air
  // after a shower deepens the upper sky without painting an extra horizon bar.
  float haze = clamp(uWeather.w * 0.42 + uWeather.y * 0.45 - uStory.z * 0.17, 0.0, 1.0);
  vec3 horizonBlue = mix(vec3(0.62, 0.78, 0.85), vec3(0.76, 0.81, 0.82), haze);
  vec3 zenithBlue = mix(vec3(0.055, 0.28, 0.56), vec3(0.19, 0.38, 0.59), haze);
  zenithBlue += vec3(-0.008, 0.007, 0.021) * uStory.z;
  vec3 daySky = mix(horizonBlue, zenithBlue, pow(h, 0.43 + haze * 0.14));
  float broadAureole = exp(-(1.0 - solarCosine(p)) * 7.0) * (1.0 - uWeather.x * 0.70);
  daySky += vec3(0.070, 0.055, 0.028) * broadAureole * (0.55 + haze * 0.45);
  daySky += (uSeason.x - 0.5) * vec3(0.025, 0.012, -0.012) * (1.0 - h);
  vec3 color = mix(nightSky, daySky, day);
  float sunset = dusk * exp(-h * 3.1);
  float towardSun = exp(-(1.0 - solarCosine(p)) * 4.2);
  color = mix(color, vec3(0.52, 0.32, 0.38), dusk * square(h * (1.0 - h) * 4.0) * 0.28);
  color += vec3(0.78, 0.30, 0.12) * sunset * (0.25 + towardSun * 0.75);

  // Cool air above the terminator frames a softer warm twilight belt.
  float afterglow = dusk * (1.0 - uWeather.y) * (1.0 - uEclipse.w);
  color += vec3(0.17, 0.049, 0.093) * afterglow * exp(-square((h - 0.24) * 4.5));
  color += vec3(0.012, 0.044, 0.123) * afterglow * smoothstep(0.17, 0.72, h);
  vec3 air = color;

  // Extended stellar structures share the stars' cloud and fog extinction.
  float stellarVisibility = night * (1.0 - smoothstep(0.65, 0.90, uWeather.x)) * (1.0 - smoothstep(0.42, 0.68, uWeather.y)) * (1.0 - uMoonlight * 0.82);
  if (stellarVisibility > 0.001) {
    color *= 1.0 - wonderOccultation(p, aspect) * stellarVisibility;
    vec3 galaxy = deepSkyWonder(p, aspect);
    if (uScar.w > .001) {
      float lost = hexRadius((p-uScar.xy)/uScar.z);
      galaxy *= 1.-.48*uScar.w*(1.-smoothstep(.54,1.37,lost));
    }
    color += galaxy * stellarVisibility * (1.0 - uDream.z);
  }

  if (uTrace.y > 0.001) color += uTrace.y * rememberedStorm(p, aspect);
  if (uTrace.z > 0.001) color += uTrace.z * tideOfGlass(p, h);
#ifdef EFFECT_visions
  if (uFable.x > 0.001) color = liftedBlue(color, p, aspect);
#endif
  if (uComet.w > 0.001) color += returningComet(p, aspect);
  if (uAfter.y > .001) color += lingeringSky(p, aspect, night);
  color += atmosphericLight(p);

  // Chord distance is a smooth angular metric shared by glare and cloud light.
  // The solar disc itself keeps a constant screen radius below.
  float sunAngleCosine = solarCosine(p);
  float sunDistance = sqrt(max(0.0, 2.0 - 2.0 * sunAngleCosine)) * 0.64;
  float discDistance = length(p - sun);
  float localSolarDistance = discDistance * 0.64 / uSolarView.w;
  float sunVisible = smoothstep(-0.11, 0.01, uSun.z) * solarVisibility();
  // Broad scattered dawn light survives behind a ridge; its direct halo does not.
  float directHalo = 0.0;
  if (sunVisible > 0.001 && localSolarDistance < 0.16) {
    directHalo = exp(-localSolarDistance * 45.0) * 0.38 * directSourceVisibility(sun);
    directHalo *= 1.0 - smoothstep(0.12, 0.16, localSolarDistance);
  }
  color += tint * (exp(-sunDistance * 9.0) * 0.17 + directHalo) * sunVisible * (1.0 - uEclipse.w);
  color += eclipseCorona(p, aspect);
  // A circular billboard avoids the peripheral stretching of the wide lens.
  // Angular directions still govern illumination, halos and the rainbow cone.
  float sunRadius = 0.0171875 * uSolarView.w;
  float solarEdge = max(0.00030, 0.55 / uResolution.y);
  float solarDisk = (1.0 - smoothstep(sunRadius - solarEdge, sunRadius + solarEdge, discDistance)) * sunVisible;
  color = mix(color, tint * 1.1, solarDisk * (1.0 - eclipseDiskMask(p, aspect)));
  float seal = uOmen.x == 10. ? uGaze.x : (uAfter.x == 10. ? uAfter.y : 0.);
  if (seal > .001 && solarDisk > .0) {
    float spot = hexRadius((p-sun)/sunRadius - vec2(.24,.13));
    color *= 1.-solarDisk*seal*(1.-smoothstep(.34,.49,spot));
  }
  color += greenFlash(p, aspect);

  vec2 moon = vec2((uMoon.x - 0.5) * aspect, uMoon.y);
  vec2 m = (p - moon) / 0.010;
  float mr = length(m);
  if (mr < 1.0 && uMoon.w > -0.02 && uEclipse.w < 0.01) {
    float z = sqrt(max(0.0, 1.0 - mr * mr));
    float lit = max(0.0, dot(vec3(m, z), uLunarLight));
    vec3 moonColor = vec3(0.68, 0.73, 0.71) * (0.07 + lit * 0.85)
      + vec3(.031,.042,.058) * (1.0 - uLunarLight.z) * night;
    float lunarOpacity = (1.0 - smoothstep(0.89, 1.0, mr)) * (night * 0.94 + (1.0 - night) * lit * 0.34);
    color = mix(color, max(air, moonColor), lunarOpacity * (1.0 - smoothstep(0.0, 0.01, uEclipse.w)));
  }
  color += lunarHalo(p, moon) * (1.0 - smoothstep(0.0, 0.01, uEclipse.w));
  if (uRings.x > 0.001) color = homeRings(color, p, aspect);
#ifdef EFFECT_observer
  if (uOmen.x == 2.0) color = observerSky(color, p);
#endif
#ifdef EFFECT_roche
  if (uOmen.x == 5.0) color = rocheSky(color, p, aspect);
#endif
#ifdef EFFECT_harvest
  if (uOmen.x == 10. && uDream.w < 110.) color = harvestSky(color, p, aspect);
#endif

  vec2 highCloud = vec2(0.0);
  if (day > 0.005 || dusk > 0.005) {
    if (uDetail > .4) highCloud = highCloudLayer(p, h);
    vec3 highColor = mix(vec3(0.77, 0.85, 0.88), vec3(0.98, 0.95, 0.86), exp(-sunDistance * 3.5));
    float lastLight = afterglow * smoothstep(-0.25, -0.105, uSun.z)
      * (0.48 + 0.52 * towardSun);
    vec3 cirrusGlow = mix(vec3(1.0, 0.34, 0.31), vec3(1.0, 0.70, 0.40),
      smoothstep(-0.14, 0.10, uSun.z));
    color = mix(color, highColor, highCloud.x * day);
    color += cirrusGlow * highCloud.x * lastLight * (0.94 + highCloud.y * 0.48);
    // Diffraction colours stay on a thin, nearby cloud edge, never across the sky.
    float iridescence = smoothstep(0.54, 0.78, uCloudForm.w) * smoothstep(0.53, 0.83, uWeather.w);
    iridescence *= exp(-square((sunDistance - 0.105) / 0.065)) * highCloud.x * (1.0 - uSkyFlow.x);
    vec3 fringe = 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + sunDistance * 15.0 + highCloud.y * 0.45));
    color += fringe * iridescence * day * 0.14;
    color += daylightOptics(p, sun, highCloud.x, tint);
  }
  vec2 cloudUV = lowCloudCoordinates(p, h);
  float body = fbm(cloudUV);
  float detail = uDetail < .45 ? .5 : noise(cloudUV * 3.0);
  float threshold = 0.76 - uWeather.x * 0.50;
  float clouds = smoothstep(threshold, threshold + uCloudForm.z, body + detail * 0.1) * smoothstep(0.0, 0.055, h);
  if (uWhale.w > 0.001) {
    vec2 wake = (p - uWhale.xy) / uWhale.z * vec2(2.5, 8.5);
    float parting = exp(-dot(wake, wake) * 0.86) * uWhale.w;
    clouds *= 1.0 - parting * 0.87;
    color += vec3(0.12, 0.18, 0.21) * parting * 0.27;
  }
  vec3 cloudColor = vec3(0.0);
  if (clouds > 0.0001) cloudColor = cloudLight(cloudUV, p, body, detail, sunDistance, tint);
#ifdef EFFECT_roche
  if (uOmen.x == 5.0) cloudColor += vec3(.46,.12,.045) * uOmen.y * uFocus.w * (.26 + detail);
#endif
  if (uFable.x > 0.001) {
    cloudColor += vec3(0.13, 0.025, 0.19) * uFable.x * exp(-square((p.y - 0.59) * 5.8));
  }
  float cloudFlash = uSkyFlow.y * exp(-square((p.x - 0.36) * 2.4));
  cloudColor += vec3(0.40, 0.45, 0.57) * cloudFlash;
  color = mix(color, cloudColor, clouds * 0.95);
  color *= 1.0 - uWeather.x * day * 0.10;
#ifdef EFFECT_transit
  if (uOmen.x == 1.0) color = transitSky(color, p, aspect);
#endif
#ifdef EFFECT_anchor
  if (uOmen.x == 6.0) color = chainSky(color, p);
#endif
#ifdef EFFECT_pelagos
  if (uOmen.x == 7.0) color = upperSea(color, p, aspect);
#endif

  // Opaque rock blocks the solar/lunar disks; aerial perspective lightens its
  // own colour instead of mixing the background sun through its surface.
  color = remoteRain(color, p, aspect);
  if (uPhenomena.w > 0.001) color += primaryRainbow(p, aspect) * (1.0 - clouds * 0.5);
#ifdef EFFECT_perihelion
  if (uOmen.x == 12.) color = stellarDawn(color,p);
#endif
#ifdef EFFECT_recursion
  if (uOmen.x == 11.) color = repeatedSky(color,p,aspect);
#endif
  float land = headlandMask(p);
  vec3 mountain = mix(vec3(0.012, 0.027, 0.039), vec3(0.30, 0.45, 0.47), day);
  mountain += vec3(0.012, 0.019, 0.024) * uMoonlight;
  vec3 aerial = mix(vec3(0.028, 0.049, 0.066), vec3(0.47, 0.60, 0.63), day);
  aerial += tint * sunset * towardSun * 0.13;
  mountain = mix(mountain, aerial, 0.22 + uWeather.y * 0.30);
#ifdef EFFECT_anchor
  if (uOmen.x == 6.) mountain *= 1.-.56*uOmen.y;
#endif
#ifdef EFFECT_pelagos
  if (uOmen.x == 7.) mountain *= 1.-vec3(.95,.84,.76)*uOmen.y;
#endif
#ifdef EFFECT_perihelion
  if (uOmen.x == 12.) mountain = mix(mountain,vec3(.143,.021,.018),uOmen.y);
#endif
  color = mix(color, mountain, land);
  float mist = 1.0 - exp(-uWeather.y * 5.0 * exp(-h * 8.0) * (0.75 + detail * 0.25));
  vec3 mistColor = mix(vec3(0.075, 0.105, 0.13), vec3(0.64, 0.72, 0.73), day);
  mistColor += tint * dusk * 0.12;
  return mix(color, mistColor, mist * 0.92);
}
${f}
void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y);
  float horizon = ${e};
#ifdef EFFECT_visions
  float turn = smoothstep(0.0, 0.48, uFable.y);
  vec3 inside = vec3(0.0);
  if (turn > 0.001) inside = innerSea(p, aspect);
  if (turn >= 1.0) {
    gl_FragColor = vec4(inside, 1.0);
    return;
  }
#endif
  vec3 color;
  float tilt = uOmen.x == 4.0 && uPass < .5 ? uFocus.x : 0.0;
  float swell = 0.;
#ifdef EFFECT_roche
  if (uPass < .5) swell = rocheLift(p.x, aspect);
#endif
  float crestY = horizon + swell;
  if (uv.y >= crestY + tilt) {
    p.y -= tilt;
    color = sky(p, aspect);
  }
  else {
    if (uPass > 0.5) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
    p.y *= horizon / (crestY + tilt);
    color = ocean(p, aspect, horizon - p.y);
    if (swell > .001) {
      float face = (crestY - uv.y) / swell;
      float flow = uDream.w * uMotion;
      float froth = noise(vec2(p.x * 140., face * 3. - flow));
      float lip = smoothstep(.007,.071,swell) * exp(-face * 13.);
      float wash = smoothstep(.017,.063,swell) * (1. - smoothstep(.15, 1.8, face));
      float trail = noise(vec2(p.x * 89., sqrt(face) * 4. - flow * 1.7));
      color = mix(color, vec3(.055,.026,.03) + vec3(.47,.096,.025) *
        (trail * .32 + froth * .17) * exp(-face * 2.1), wash * .88);
      color += vec3(.84,.39,.21) * lip * (.35 + froth);
    }
  }
  color = localWeather(color, p, aspect, max(0.0, (p.y - horizon) / (1.0 - horizon)));
#ifdef EFFECT_visions
  if (uDream.x > 0.001 || (uDream.y > 0.001 && p.y < horizon)) {
    color = tidalDream(color, p, aspect);
  }
  if (turn > 0.001) color = mix(color, inside, turn);
  if (uFable.z > 0.001) color = crossingSea(color, p, aspect);
#endif
#ifdef EFFECT_gravity
  if (uOmen.x == 3.0 && uPass < 0.5) color = freeWater(color, p, aspect);
#endif
#ifdef EFFECT_abyss
  if (uOmen.x == 4.0 && uPass < 0.5) color = drawdown(color, vec2(p.x, horizon + tilt - uv.y), aspect);
#endif
#ifdef EFFECT_roche
  if (uOmen.x == 5.0) color += vec3(.23,.124,.072) * uGaze.y;
#endif
#ifdef EFFECT_lastlight
  if (uOmen.x == 9.) color = lastLight(color,p,aspect);
#endif
#ifdef EFFECT_recursion
  if (uOmen.x == 11.) color *= 1.-uOmen.w;
#endif
#ifdef EFFECT_perihelion
  if (uOmen.x == 12. && uOmen.w>.001) color = steamVeil(color,p);
#endif
  float edge = square((uv.x - 0.5) * 1.35);
  color *= 1.0 - edge * 0.26;
  gl_FragColor = vec4(color, 1.0);
}
`}export{V as fragmentSource};
