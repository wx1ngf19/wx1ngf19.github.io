// An image-based reflection keeps the water in the same sky as the observer.
// Two small texture reads replace a second evaluation of the atmospheric sky.
export const oceanSource = `
vec3 ocean(vec2 p, float aspect, float depth) {
  float horizon = p.y + depth;
  float day = uWorld.x;
  float swellStrength = clamp(uWind.y, 0.0, 1.0);

  // Perspective compresses wavelengths toward the horizon. All clocks are
  // shared, wrapped world phases, so neither a reload nor a visitor resets it.
  vec2 water = vec2(p.x * 2.5 / (depth + 0.090), 0.56 / (depth + 0.034));
  vec2 windHeading = vec2(cos(uWind.x), sin(uWind.x));
  vec2 screenPosition = vec2(p.x / aspect + 0.5, 1.0 - p.y);
  float gustSpace = dot(screenPosition - vec2(0.5, 0.75), windHeading) * 5.0;
  float front = pow(0.5 + 0.5 * cos(uWind.z - gustSpace), 4.0);
  float wind = clamp(uWeather.z * 0.72 + front * uWind.w * 0.40, 0.0, 1.0);
  vec2 swellDirection = normalize(vec2(windHeading.x * 0.26, 1.0 + windHeading.y * 0.17));
  vec2 shortDirection = normalize(vec2(windHeading.x * 0.46 - 0.12, 1.0 + windHeading.y * 0.24));
  float broad = noise(water * vec2(0.21, 0.16) + uWaves.xy * 0.12);
  float grain = noise(water * vec2(1.28, 0.70) + uWaves.zw * 0.22);
  float group = 0.35 + 0.65 * noise(water * vec2(0.13, 0.10) + vec2(sin(uWind.z), cos(uWind.z)) * 0.55);
  float roughness = clamp(0.17 + wind * 0.58 + front * uWind.w * 0.20, 0.0, 1.0);

  float longAngle = dot(water, swellDirection) * 2.5 + broad * 2.2;
  float crossingAngle = dot(water, vec2(-swellDirection.x * 0.8 + 0.10, 1.0)) * 1.61 + broad * 1.6;
  float fineAngle = dot(water, shortDirection) * 7.4 + grain * 4.1;
  float swell = sin(longAngle) * uWaves.y - cos(longAngle) * uWaves.x;
  float crossing = sin(crossingAngle) * uWaves.w - cos(crossingAngle) * uWaves.z;
  float small = sin(fineAngle) * uWaves.w - cos(fineAngle) * uWaves.z;
  float longSlope = cos(longAngle) * uWaves.y + sin(longAngle) * uWaves.x;
  float fineSlope = cos(fineAngle) * uWaves.w + sin(fineAngle) * uWaves.z;

  float nearWater = smoothstep(0.004, 0.032, depth);
  float packet = 0.48 + group * 0.52;
  float broadCrest = pow(max(swell * 0.78 + crossing * 0.22, 0.0), 7.0);
  float fineCrest = pow(max(small, 0.0), 17.0) * nearWater;
  // Broken crest fragments avoid the regular luminous stripes of a wave grid.
  float fragments = smoothstep(0.19, 0.81, grain * 0.68 + broad * 0.32);
  float crest = broadCrest * packet * (0.16 + swellStrength * 0.30 + roughness * 0.42);
  float fine = fineCrest * fragments * roughness;

  vec3 color = mix(vec3(0.007, 0.020, 0.031), vec3(0.064, 0.205, 0.235), day);
  color += vec3(0.008, 0.017, 0.024) * uMoonlight;
  // A gust first makes a dark, rough patch on the water, before individual
  // short glints become visible inside it.
  color *= 1.0 - front * uWind.w * (0.045 + day * 0.040);

  if (uReflectionReady > 0.5) {
    // A compressed oblique view of the sky, perturbed by two wave scales.
    // The horizon remains pinned; there is no straight, moving mirror seam.
    float reflectionHeight = horizon + depth * (2.15 + roughness * 0.40);
    vec2 bend = vec2((longSlope * swellDirection.x + fineSlope * 0.18) * (0.003 + depth * 0.060) / max(aspect, 0.35),
      (swell * 0.58 + small * roughness * 0.27) * (0.003 + depth * 0.060));
    vec2 reflectedUV = vec2(p.x / aspect + 0.5, reflectionHeight) + bend;
    float skyFloor = min(0.98, horizon + uReflectionTexelY * 1.5);
    reflectedUV = clamp(reflectedUV, vec2(0.002, skyFloor), vec2(0.998, 0.985));
    vec2 blur = vec2((grain - 0.5) * (0.008 + depth * 0.036) / max(aspect, 0.35),
      (broad - 0.5) * (0.008 + depth * 0.075)) * roughness;
    vec3 reflectionA = texture2D(uSkyReflection, reflectedUV).rgb;
    vec3 reflectionB = texture2D(uSkyReflection, clamp(reflectedUV + blur,
      vec2(0.002, skyFloor), vec2(0.998, 0.985))).rgb;
    vec3 reflected = mix(reflectionA, reflectionB, 0.34 + roughness * 0.20);
    float grazing = exp(-depth * 18.0);
    float reflectionAmount = 0.24 + grazing * 0.32 + (1.0 - roughness) * 0.11;
    // Absorption gives a quiet marine tint without inventing an aurora colour.
    reflected *= vec3(0.65, 0.80, 0.84);
    color = mix(color, reflected, reflectionAmount);
    color += (reflected - color) * (crest + fine) * 0.15;
  }

  float motion = 0.45 + uMotion * 0.55;
  color += mix(vec3(0.034, 0.070, 0.092), vec3(0.105, 0.205, 0.225), day)
    * (crest * 0.55 + fine * 0.18) * motion;

  float sunX = (uSun.x - 0.5) * aspect + (broad - 0.5) * depth * 0.74;
  float reflection = exp(-square((p.x - sunX) / (0.016 + depth * 0.83)));
  vec2 solarSource = vec2((uSun.x - 0.5) * aspect, uSun.y);
  if (uSun.z > -0.08 && solarVisibility() > 0.001 && reflection > 0.001) {
    color += sunlight() * uWaterSources.x * reflection * (crest * 0.84 + fine * 0.28)
      * exp(-depth * 3.4) * smoothstep(-0.08, 0.12, uSun.z)
      * waterSourceVisibility(solarSource, depth) * solarVisibility() * (1.0 - uEclipse.w);
  }
  float moonX = (uMoon.x - 0.5) * aspect + (broad - 0.5) * depth * 0.50;
  float lunar = exp(-square((p.x - moonX) / (0.018 + depth * 0.72)));
  vec2 lunarSource = vec2((uMoon.x - 0.5) * aspect, uMoon.y);
  if (uWorld.y > 0.001 && uMoon.w > 0.0 && lunar > 0.001) {
    color += vec3(0.23, 0.29, 0.30) * uWaterSources.y * lunar * (crest * 0.61 + fine * 0.19)
      * uWorld.y * sin(uMoon.w) * (0.5 - 0.5 * cos(uMoon.z))
      * waterSourceVisibility(lunarSource, depth);
  }
  color += vec3(0.23, 0.105, 0.050) * uWorld.z * exp(-depth * 4.0) * 0.20 * (1.0 - uEclipse.w);

  if (uPhenomena.z > 0.001) {
    float bloom = noise(water * vec2(0.18, 0.09) + uSkyFlow.zw * 0.3);
    float livingFoam = (crest * 0.78 + fine * 0.72) * (0.12 + 0.88 * smoothstep(0.32, 0.67, bloom));
    color += vec3(0.012, 0.27, 0.39) * livingFoam * uPhenomena.z * smoothstep(0.012, 0.10, depth);
  }

  float age = uTime - uRipple.z;
  if (age >= 0.0 && age < 5.0) {
    vec2 center = vec2((uRipple.x - 0.5) * aspect, uRipple.y);
    vec2 offset = (p - center) * vec2(1.0, 1.7);
    float radius = length(offset);
    float ring = max(sin((radius - age * 0.13) * 100.0), 0.0);
    float envelope = exp(-square((radius - age * 0.13) * 19.0)) * exp(-age * 1.1);
    color += mix(vec3(0.13, 0.22, 0.24), vec3(0.31, 0.45, 0.43), day) * ring * envelope * 0.32;
    if (uPhenomena.z > 0.001) {
      // Tiny, scattered organisms light up in the spreading disturbance.
      vec2 cells = offset * vec2(210.0, 250.0);
      vec2 id = floor(cells);
      vec2 spot = fract(cells) - vec2(0.18 + hash(id + 4.0) * 0.64, 0.18 + hash(id + 17.0) * 0.64);
      float motes = exp(-dot(spot, spot) * 56.0) * smoothstep(0.69, 0.94, hash(id + 39.0));
      float wake = exp(-square((radius - age * 0.10) * 24.0)) * exp(-age * 1.05);
      float glimmer = 0.55 + 0.45 * sin(age * 6.0 + hash(id) * 6.28318);
      color += vec3(0.018, 0.43, 0.64) * motes * wake * glimmer * uPhenomena.z * 0.90;
    }
  }

  color *= seaCloudShadow(p, depth, aspect);
  color *= 0.50 + 0.50 * smoothstep(0.0, 0.15, p.y);
  float rainDistance = (p.x / aspect + 0.5 - uClimate.y) / max(0.05, uClimate.z);
  float remoteRain = exp(-square(rainDistance)) * uClimate.x;
  float mist = 1.0 - exp(-(uWeather.y * 4.0 + uClimate.w * 1.3 + remoteRain * 0.65) * exp(-depth * 11.0));
  color = mix(color, mix(vec3(0.07, 0.10, 0.13), vec3(0.60, 0.70, 0.72), day), mist);
  color += mix(vec3(0.040, 0.072, 0.092), vec3(0.15, 0.26, 0.29), day) * exp(-depth * 90.0) * 0.70;
  return color;
}
`;
