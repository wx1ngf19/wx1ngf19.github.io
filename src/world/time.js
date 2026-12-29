// A shared fictional world, not a forecast or a simulation of Earth's location.
// Solar altitude, atmospheric extinction, radiation fog and galactic structure
// inform the art; time and stellar rotation are deliberately accelerated.
import { corners } from './lattice.js';
import { celestialProfile } from './celestial.js?v=reverie-8';
import { nightEncounter } from './encounters.js?v=reverie-1';
import { solarEncounter, sunsetFlash } from './solar.js?v=reverie-1';
import { rainbowConditions } from './optics.js?v=reverie-2';
import { createDreamClock } from './dreams.js?v=reverie-6';

export const WORLD_EPOCH = Date.UTC(2026, 10, 26);
export const DAY_SECONDS = 5 * 60 + 20;
// Weather and local motion keep their pace when the daylight clock changes.
const EVOLUTION_SECONDS = 36 * 60;
export const SEA_LEVEL = .205;
const TAU = Math.PI * 2;
const latitude = .70;
const solarDeclination = days => -.36 * Math.cos(days * TAU / 27) + .045 * Math.sin(days * TAU / 17);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mod = (x, n) => ((x % n) + n) % n;
const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = x => x * x * x * (x * (x * 6 - 15) + 10);

// A front crosses the offshore ridge before the sheltered clearing.
// Keep the projection and envelope in sync with ocean.js.
export function sampleWind(world, x, y = 1) {
  const wind = clamp(world.wind ?? .3);
  if (!world.gust) return wind;
  const [direction, , phase, strength] = world.gust;
  const space = (x - .5) * 2.3 * Math.cos(direction) + (y - .75) * (10 + 2 * Math.sin(direction));
  const front = (.5 + .5 * Math.cos(phase - space)) ** 4;
  return clamp(wind * .66 + front * strength * .62);
}

function random(index, seed) {
  let n = Math.imul(index ^ seed, 0x45d9f3b);
  n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}

function weatherSignal(seconds, seed, duration = 420) {
  const position = seconds / duration;
  const index = Math.floor(position);
  return mix(random(index, seed), random(index + 1, seed), ease(position - index));
}

// Slow magnetic activity biases the odds of a new pulse. A decision belongs
// to a whole night, shared by visitors and stable across midnight and reloads.
function magneticPulse(night) {
  const activity = weatherSignal(night * DAY_SECONDS, 72817, EVOLUTION_SECONDS * .61);
  const chance = .036 + .08 * activity;
  return Math.max(0, 1 - random(night, 77513) / chance);
}

function auroraPeak(night) {
  const previous = magneticPulse(night - 1);
  const echo = previous > .90;
  const start = echo ? night - 1 : night;
  const pulse = echo ? previous : magneticPulse(night);
  // Require a quiet lead-in. Only a powerful pulse can linger for a second,
  // fainter night, and that afterglow cannot trigger another one.
  if (!pulse || magneticPulse(start - 1) || magneticPulse(start - 2)) return 0;
  if (echo) return .29 + .09 * random(night, 82129);
  // After weather and other sky events, about 6% of nights show ordinary
  // light and 1% cross the storm threshold (a rendered peak above 0.5).
  const storm = .61;
  return pulse > storm ? .88 + .12 * smooth(storm, 1, pulse)
    : .38 + .11 * smooth(0, storm, pulse);
}

function weatherAt(seconds) {
  const character = weatherSignal(seconds, 75139, EVOLUTION_SECONDS * 1.37);
  const coverage = clamp(.035 + weatherSignal(seconds, 19870921) ** 1.85 * .84 + (character - .5) * .12, .025, .94);
  const humidity = .36 + weatherSignal(seconds, 11997, 570) * .63;
  const rain = smooth(.65, .91, coverage) * smooth(.68, .94, humidity)
    * (.35 + weatherSignal(seconds, 37519, 290) * .65);
  return { character, coverage, humidity, rain };
}

// Re-evaluate declination at the estimated horizon crossing so the last
// afternoon and the first dew follow the changing length of the day.
function horizonCrossing(night, direction) {
  let days = night + direction * .25;
  for (let i = 0; i < 3; i++) {
    const angle = Math.acos(Math.tan(latitude) * Math.tan(solarDeclination(days)));
    days = night + direction * angle / TAU;
  }
  return days * DAY_SECONDS;
}

const dreamClock = createDreamClock(DAY_SECONDS, horizonCrossing, seconds => ({
  ...weatherAt(seconds),
  wind: weatherSignal(seconds, 52913, 510),
  eclipse: solarEncounter(seconds / DAY_SECONDS, DAY_SECONDS).obscuration,
}));

// Rain leaves a slowly fading memory. Sampling the same preceding interval
// makes a wet shore survive refreshes, without saving a visitor's local state.
const winterAt = seconds => smooth(.58, .94, .5 + .5 * Math.cos(seconds * TAU / (27 * DAY_SECONDS)));
function weatherMemory(seconds, current) {
  let moisture = 0, weight = 0, pack = 0;
  let recent = 0, droplets = 0;
  for (let index = 0; index <= 18; index += 1) {
    const age = index * 40;
    const influence = Math.exp(-age / 220) * (index === 0 || index === 18 ? .5 : 1);
    const rain = index ? weatherAt(seconds - age).rain : current.rain;
    if (rain > 0) pack += rain * winterAt(seconds - age) * influence;
    moisture += rain * influence;
    weight += influence;
    recent = Math.max(recent, rain * Math.exp(-age / 200));
    if (age <= 240) droplets = Math.max(droplets, rain * Math.exp(-age / 90));
  }
  let approaching = 0;
  for (const ahead of [40, 90, 150]) {
    approaching = Math.max(approaching, (weatherAt(seconds + ahead).rain - current.rain)
      * Math.exp(-ahead / 200));
  }
  return { wetness: clamp(moisture / weight * 2.8), pack: clamp(pack / weight * 4),
    arrival: smooth(.006, .10, approaching), peak: smooth(.015, .25, current.rain),
    clearing: smooth(.012, .10, recent - current.rain) * (1 - smooth(.025, .13, current.rain)),
    drip: clamp(droplets * 4) * (1 - smooth(.025, .13, current.rain)) };
}

// A fixed south-southeast panorama. Stereographic projection avoids the
// pinhole's edge acceleration; daylight.js uses its exact inverse for optics.
export function projectSun(world, aspect = 1.44) {
  const [right, forward, up, focal] = world.solarView;
  const scale = 2 * focal / Math.max(.001, 1 + forward);
  return [.5 + scale * right / Math.max(.1, aspect), SEA_LEVEL + scale * up, world.altitude];
}

export function projectEclipse(world, aspect) {
  const sun = projectSun(world, aspect);
  const scale = world.solarView[3] / .64;
  return [sun[0] + world.eclipse.offset[0] * scale / Math.max(.1, aspect),
    sun[1] + world.eclipse.offset[1] * scale,
    world.eclipse.radius * scale, world.eclipse.obscuration];
}

export function sampleWorld(now = Date.now()) {
  const { seconds, dream, upcoming, bearing: starBearing, memory: traces } = dreamClock((now - WORLD_EPOCH) / 1000);
  const days = seconds / DAY_SECONDS;
  const phase = mod(days, 1);
  const hourAngle = (phase - .5) * TAU;
  const declination = solarDeclination(days);
  const altitude = Math.asin(Math.sin(latitude) * Math.sin(declination) + Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle));
  const solarDaylight = smooth(-.13, .18, altitude);
  const eclipse = solarEncounter(days, DAY_SECONDS);
  const daylight = solarDaylight * eclipse.light;
  const night = 1 - smooth(-.27, -.075, altitude);
  const twilight = Math.exp(-(((altitude + .025) / .18) ** 2));
  const weather = weatherAt(seconds);
  const { character, humidity } = weather;
  // A gap opens ahead of the lifted sky, then closes over the same weather.
  const clearing = dream?.kind === 'rift' ? dream.strength : 0;
  const coverage = weather.coverage * (1 - .74 * clearing);
  const season = mod(days / 27, 1);
  const warmth = .5 - .5 * Math.cos(season * TAU);
  const cold = winterAt(seconds);
  const frozen = cold * (1 - .65 * smooth(.02, .55, altitude));
  const precipitation = weather.rain * (1 - clearing);
  const rain = precipitation * (1 - frozen);
  const snowfall = precipitation * frozen;
  const memory = weatherMemory(seconds, weather);
  const snowpack = memory.pack * cold * (1 - .48 * smooth(0, .54, altitude));
  const weatherStory = { arrival: memory.arrival, peak: memory.peak,
    clearing: memory.clearing * (1 - frozen), drip: memory.drip * (1 - frozen) };
  const wake = dream?.kind === 'whale' ? smooth(.79, .88, dream.progress) * (1 - smooth(.88, 1, dream.progress)) : 0;
  const wind = clamp(.13 + weatherSignal(seconds, 52913, 510) * .79
    + memory.arrival * .08 + memory.peak * .08 + wake * .50);
  const gust = [-.35 + weatherSignal(seconds, 44149, 860) * 1.15,
    .60 + weatherSignal(seconds, 54139, 260) * .40, mod(seconds * .37 + .83 * Math.sin(seconds * .097), TAU),
    wind * (.35 + weatherSignal(seconds, 64997, 160) * .65)];
  const cooling = 1 - smooth(.00, .50, altitude);
  const fog = clamp(smooth(.58, .94, humidity) * (1 - wind * .75) * (.16 + cooling * .78));
  const lunarAngle = mod(days / 12, 1) * TAU;
  const moonHour = hourAngle - lunarAngle;
  const moonAltitude = Math.asin(Math.sin(latitude) * Math.sin(-declination) + Math.cos(latitude) * Math.cos(declination) * Math.cos(moonHour));
  const moonPhase = .5 - .5 * Math.cos(lunarAngle);
  const moonlight = night * moonPhase ** 1.7 * smooth(-.015, .48, moonAltitude)
    * (dream?.kind === 'snow' ? 1 - dream.strength : 1)
    * (1 - coverage * .66) * (1 - fog * .55);
  // Lunar and solar constituents drift in and out of phase. This is a small
  // fictional coast's response, not a tide prediction for a real location.
  const tide = clamp(.5 + .32 * Math.cos((days * TAU - lunarAngle) * 2 - .8)
    + .14 * Math.cos(days * TAU * 2 - .3) + .025 * Math.sin(days * TAU + .4));
  const wetness = memory.wetness * (1 - .88 * frozen);
  const dew = smooth(.57, .91, humidity) * cooling * (1 - rain * .85)
    * (1 - wind * .72) * (.35 + (1 - solarDaylight) * .65);
  const frost = cold * smooth(.52, .88, humidity) * (1 - rain) * (1 - smooth(-.04, .56, altitude));
  const remoteMoisture = weatherSignal(seconds, 31847, 475);
  const distantRain = clamp(smooth(.40, .80, remoteMoisture) * (.25 + humidity * .75)
    * (1 - rain * .35) + memory.arrival * .10 + memory.clearing * .08);
  const distantMist = smooth(.47, .84, humidity) * (1 - wind * .62) * (.25 + cooling * .65);
  const climate = [distantRain, .50 + Math.sin(seconds * .0017) * .29 + Math.sin(seconds * .0043) * .08,
    .11 + weatherSignal(seconds, 59713, 630) * .13, distantMist];
  const east = -Math.cos(declination) * Math.sin(hourAngle);
  const north = Math.cos(latitude) * Math.sin(declination) - Math.sin(latitude) * Math.cos(declination) * Math.cos(hourAngle);
  const bearing = .15 * Math.sin(days * TAU / 13);
  const heading = 150 * Math.PI / 180 + bearing;
  // Keep screen-east on the same side as the original coastal composition.
  const solarView = [north * Math.sin(heading) - east * Math.cos(heading),
    east * Math.sin(heading) + north * Math.cos(heading), Math.sin(altitude), .34];
  const sun = projectSun({ solarView, altitude });
  // Select the night's schedule at noon, while its lamps are fully extinguished.
  // This avoids a discontinuity in occupied-house lighting at midnight.
  const nightIndex = Math.floor(days + .5);
  if (dream?.kind === 'whale') {
    dream.strength *= daylight * (1 - smooth(.52, .91, coverage)) * (1 - fog);
  }
  const deepDream = ['embers', 'migration', 'ocean', 'mirror', 'turn', 'snow', 'departure'].includes(dream?.kind)
    ? dream.strength : 0;
  const lampThreshold = -.11 - random(nightIndex, 61327) * .13;
  const houseLight = (1 - smooth(lampThreshold - .05, lampThreshold + .05, altitude)) * (.78 + weatherSignal(seconds, 98231, 310) * .22);
  const encounter = nightEncounter(days, nightIndex);
  const wonderStrength = encounter.strength * night * (1 - smooth(.54, .93, coverage)) * (1 - smooth(.28, .64, fog));
  const activity = night > 0 ? auroraPeak(nightIndex) : 0;
  const nightTime = days - nightIndex;
  const substorm = smooth(-.25, -.035, nightTime) * (1 - smooth(.045, .25, nightTime));
  const competingLight = smooth(.05, .65, wonderStrength) * (encounter.kind === 3 ? .78 : encounter.kind === 2 ? .55 : .25);
  const aurora = night * activity * (1 - coverage * .72) * (1 - fog * .85)
    * (.32 + substorm * .68) * (1 - competingLight);
  const nightCloud = smooth(-.28, -.20, altitude) * (1 - smooth(-.12, -.09, altitude))
    * smooth(.55, .82, character) * (1 - coverage * .8);
  const seaGlow = night * smooth(.58, .84, weatherSignal(seconds, 83917, EVOLUTION_SECONDS * 1.31)) * (1 - rain * .8);
  const storm = smooth(.76, .92, coverage) * smooth(.76, .96, humidity);
  const stormSlot = Math.floor(seconds / 31);
  const flashAge = mod(seconds, 31) - 4 - random(stormSlot, 71913) * 21;
  const lightning = storm * smooth(0, .09, flashAge) * (1 - smooth(.09, .85, flashAge));
  const skyPhase = mod(seconds * .018, TAU);
  const cloudShape = weatherSignal(seconds, 23719, EVOLUTION_SECONDS * .63);
  const skyTint = [clamp(mix(.065, .65, daylight) + twilight * .12 + moonlight * .035), clamp(mix(.10, .75, daylight) + twilight * .035 + moonlight * .055), mix(.15, .78, daylight) + moonlight * .075];
  const world = {
    seconds, phase, dream, upcoming, memory: traces, starBearing, altitude, daylight, solarDaylight, night, twilight, coverage, humidity, wind, fog, houseLight,
    moonlight, tide, wetness, season, warmth, cold, snowfall, snowpack, dew, frost, gust, climate, eclipse, weatherStory, solarView,
    eclipseLight: eclipse.light,
    starLight: Math.max(night, eclipse.totality * .5),
    events: [sunsetFlash(days, altitude, coverage, fog), 1 - eclipse.light, eclipse.totality, warmth],
    // Night identities change at noon, hidden by daylight, and survive midnight.
    celestial: celestialProfile(eclipse.obscuration > .001 ? Math.floor(eclipse.center + .3) : nightIndex),
    fire: (1 - smooth(-.14, .065, altitude)) * (1 - rain * .82),
    rain, aurora: aurora * (1 - deepDream), nightCloud, seaGlow, rainbow: 0, lightning,
    wonder: [encounter.kind, wonderStrength * (1 - deepDream), encounter.seed, encounter.progress],
    wonderPose: encounter.pose,
    skyFlow: [Math.sin(skyPhase), Math.cos(skyPhase)],
    sun,
    moon: [.5 - Math.sin(moonHour) * .43, SEA_LEVEL + Math.sin(moonAltitude) * .64, lunarAngle, moonAltitude],
    galaxyAngle: Math.sin(days * TAU * 1.0027379) * .40 + Math.sin(seconds * .009) * .075,
    galaxySpin: mod(seconds * .0025, TAU),
    // Slow, aperiodic artistic evolution, while individual star identities persist.
    cosmos: [
      (weatherSignal(seconds, 21371, EVOLUTION_SECONDS * 1.7) - .5) * .14,
      .88 + weatherSignal(seconds, 51719, EVOLUTION_SECONDS * 2.3) * .24,
      (weatherSignal(seconds, 37139, EVOLUTION_SECONDS * 1.3) - .5) * .12,
      weatherSignal(seconds, 91817, EVOLUTION_SECONDS * .8),
    ],
    cloudOffset: [mod(seconds * .0055 + Math.sin(seconds / 170) * .15, 256), Math.sin(seconds / 390) * .18],
    cloudForm: [mix(.62, 1.35, cloudShape), mix(1.65, .78, cloudShape), mix(.10, .22, cloudShape), weatherSignal(seconds, 15831, 270)],
    waves: [Math.sin(seconds * .55), Math.cos(seconds * .55), Math.sin(seconds * .935), Math.cos(seconds * .935)],
    skyTint,
    weather: rain > .12 ? 'rain' : fog > .36 ? 'mist' : coverage > .72 ? 'overcast' : coverage > .32 ? 'cloudy' : 'clear',
  };
  const bow = rainbowConditions(world, cloudAt);
  world.rainbow = bow.strength;
  world.rainbowOptics = bow.uniform;
  return world;
}

function noise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = smooth(0, 1, x - ix), fy = smooth(0, 1, y - iy);
  const i = ((ix * 37 + iy * 57) & 255) * 4;
  return mix(mix(corners[i], corners[i + 1], fx), mix(corners[i + 2], corners[i + 3], fx), fy);
}
export function fbm(x, y) {
  let value = 0, amplitude = .5;
  for (let index = 0; index < 4; index += 1) {
    value += noise(x, y) * amplitude;
    const nx = 2 * x + y + 13;
    y = -x + 2 * y + 13;
    x = nx;
    amplitude *= .5;
  }
  return value;
}
export function cloudAt(x, uvY, aspect, world) {
  const h = Math.max(0, (uvY - SEA_LEVEL) / (1 - SEA_LEVEL));
  const cx = (x - .5) * aspect / (h * .6 + .18) * 1.4 * world.cloudForm[0] + world.cloudOffset[0];
  const cy = 1 / (h * .7 + .12) * 1.4 * world.cloudForm[1] + world.cloudOffset[1];
  const density = fbm(cx, cy) + (world.detail < .45 ? .5 : noise(cx * 3, cy * 3)) * .1;
  const threshold = .76 - world.coverage * .50;
  return smooth(threshold, threshold + world.cloudForm[2], density) * smooth(0, .055, h);
}
