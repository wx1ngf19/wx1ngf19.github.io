// An image-based reflection keeps the water in the same sky as the observer.
// Two small texture reads replace a second evaluation of the atmospheric sky.
export const oceanSource = `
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
`;
