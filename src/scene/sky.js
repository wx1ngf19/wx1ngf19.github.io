import { SEA_LEVEL } from '../world/time.js?v=reverie-27';
import { atmosphereSource } from './atmosphere.js?v=reverie-30';
import { daylightSource } from './daylight.js?v=reverie-28';
import { wonderSource } from './wonders.js?v=reverie-1';
import { weatherSource } from './weather.js?v=reverie-12';
import { ringSource } from './dreams/rings.js?v=reverie-6';
import { cometSource } from './dreams/comet.js?v=reverie-5';
import { echoSource } from './dreams/echoes.js?v=reverie-5';
import { oceanSource } from './ocean.js?v=reverie-11';
import { tideSource } from './dreams/tides.js?v=reverie-6';
import { firmamentSource } from './dreams/firmament.js?v=reverie-5';
import { aftermathSource } from './dreams/aftermath.js?v=reverie-2';

// Each program includes the common coast, all residual traces and at most
// one current encounter. Inactive passes never reach the shader compiler.
export function fragmentSource(kind, effect = '', lattice = false) {
  return `
#define EFFECT_${kind}
${lattice ? '#define LATTICE' : ''}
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
${kind === 'visions' ? tideSource : ''}
${firmamentSource}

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
${wonderSource}
${daylightSource}
${ringSource}
${cometSource}
${weatherSource}
${atmosphereSource}
${echoSource}
${aftermathSource}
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
${effect}
vec3 sunlight() {
  // Longer optical path at low solar altitude removes more short wavelengths.
  float mass = 1.0 / max(0.09, sin(max(uSun.z, 0.0)) + 0.08);
  return exp(-vec3(0.15, 0.32, 0.70) * mass * 0.22);
}
vec3 sky(vec2 p, float aspect) {
  float h = clamp((p.y - ${SEA_LEVEL}) / (1.0 - ${SEA_LEVEL}), 0.0, 1.0);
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
${oceanSource}
void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y);
  float horizon = ${SEA_LEVEL};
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
`;
}
