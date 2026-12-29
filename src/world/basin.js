import { DAY_SECONDS, WORLD_EPOCH, sampleWorld, smooth } from './time.js?v=reverie-27';
import { anomalyAt, localRain } from './anomalies.js?v=reverie-4';

// One fixed transect from the clearing to the point. Three soil levels retain
// different high-water marks. No simulation step depends on a browser frame.
export const BANKS = 28;
export const LEVELS = 3;
export const STEPS = 8;
export const INTERVAL = DAY_SECONDS / STEPS;
const HISTORY = 24 * STEPS;
const TAU = Math.PI * 2;
const clamp = x => Math.min(1, Math.max(0, x));
export const mix = (a, b, t) => a + (b - a) * t;

export function islandGrowth(world) {
  const { season, wetness, warmth, memory, seconds } = world;
  const days = seconds / DAY_SECONDS;
  const wave = .5 + .5 * Math.sin(days * 1.43 + .8 * Math.cos(days * .53));
  const returning = world.dream?.kind === 'return' ? 1 : memory.seed;
  const spring = smooth(.07, .24, season) * (1 - smooth(.27, .44, season));
  const copper = smooth(.51, .72, season) * (1 - smooth(.79, .95, season));
  const leaves = smooth(.14, .87, memory.bloom);
  const bare = Math.max(world.cold * (1 - returning), 1 - leaves);
  const bloom = leaves * Math.max(returning, spring * (.65 + wave * .35),
    smooth(.58, .98, wave) * warmth * (.32 + wetness * .46));
  const frost = Math.max(memory.frost, world.frost, world.cold * (.17 + .47 * wetness));
  const fruit = smooth(.37, .54, season) * (1 - smooth(.62, .78, season))
    * leaves * (1 - bloom) * (1 - returning);
  return { bloom, copper, bare, frost, wave, returning, spring, fruit };
}

// The two deep currents drift against the 27-day seasons. Low pressure is
// a proxy inferred from the front, not a second independent weather roll.
function forcing(w) {
  const day = w.seconds / DAY_SECONDS;
  const event = anomalyAt(w.dream);
  const wake = w.memory.wake;
  // The stroke moves water first. The wake then drives a weakening return
  // current through the same sand and seed transport as ordinary weather.
  const scour = wake?.kind === 'anchor' || wake?.kind === 'abyss' ? wake.fade : 0;
  const runup = event?.tide ?? event?.surge ?? event?.mist ?? 0;
  const shade = event?.deep ?? event?.shadow ?? (wake?.kind === 'harvest' ? .14 * wake.fade : 0);
  const light = w.daylight * (1 - .84 * shade);
  const scorch = event?.heat ?? (wake?.kind === 'perihelion' ? .58 * wake.fade : 0);
  const deep = .5 + .29 * Math.sin(TAU * day / (19 * Math.SQRT2))
    + .21 * Math.cos(TAU * day / (7 * Math.sqrt(3)));
  const pressure = clamp(.42 * w.coverage + .23 * w.wind + .35 * w.weatherStory.peak);
  const transport = .48 * Math.sin(w.gust[0] * 3) + .63 * (deep - .5) + .32 * (w.tide - .5)
    + .31 * runup - .28 * scour;
  const heat = clamp(.39 * w.warmth + .34 * deep + .27 * light * (1 - .5 * w.coverage) + .62 * scorch);
  const gale = smooth(.43, .88, pressure) * (.54 + .46 * w.wind);
  const rain = localRain(event, w.rain, INTERVAL);
  const seed = w.memory.bloom * islandGrowth(w).bloom * (.16 + .84 * w.wind) * (1 - .7 * rain);
  return { heat, transport, gale, seed, ridge: w.memory.ridge, tide: w.tide, rain,
    gust: w.wind, light, moisture: w.humidity * (1 - .76 * scorch), deep, swell: .53 * runup + .16 * scour };
}

function remember(map, key, capacity, value) {
  if (map.size >= capacity) map.delete(map.keys().next().value);
  map.set(key, value);
  return value;
}

const roots = Array.from({ length: BANKS }, (_, i) => ({
  shelter: .52 + .27 * Math.sin(i * .94) + .19 * Math.cos(i * 1.71),
  slope: .07 * Math.cos(i * 1.38) + .05 * Math.sin(i * .59),
}));

// Rebuild a bounded past from the common clock, including on first visit or
// after sleep. Snapshots are immutable once published. Two neighbours suffice
// for playback, and a small rolling cache avoids sampling old weather twice.
export function createBasin(read = sampleWorld) {
  const samples = new Map(), snapshots = new Map();
  function weather(step) {
    if (samples.has(step)) return samples.get(step);
    return remember(samples, step, HISTORY * 2, forcing(read(WORLD_EPOCH + step * INTERVAL * 1000)));
  }

  function lead(k) {
    return .26 * weather(k + 5).gale + .53 * weather(k + 8).gale + .21 * weather(k + 12).gale;
  }

  function snapshot(step) {
    if (snapshots.has(step)) return snapshots.get(step);
    const sand = new Float32Array(BANKS);
    const soil = new Float32Array(BANKS * LEVELS);
    const seeds = new Float32Array(soil.length);
    const flowers = new Float32Array(soil.length);
    let heat = .5, rain = 0, storm = 0, food = 0, erosion = 0, current = 0;
    let cargo = 0;
    for (let k = step - HISTORY + 1; k <= step; k++) {
      const w = weather(k);
      // Swell outruns this same front by ~a day. A dispersive lead and a
      // longer trailing tail can reach the shore even if local wind is weak.
      const remote = lead(k);
      const surf = clamp(.45 * w.gust + .31 * remote + .24 * w.gale + w.swell);
      heat += (w.heat - heat) * .067;
      rain += (w.rain - rain) * .088;
      storm += (w.gale - storm) * .058;
      current += (w.transport - current) * .19;
      erosion = erosion * .971 + .029 * surf * surf;
      food += (clamp(3.7 * rain + .8 * surf + .32 * heat) - food) * .069;
      // Seeds take time to cross the sound. The tide decides how much cargo
      // strands, and the previous current determines which bay receives it.
      cargo = cargo * .91 + weather(k - 6).seed * .088;
      const runup = .69 * w.tide + .38 * surf;
      const landing = cargo * smooth(.39, .78, runup);
      cargo -= landing * .30;
      const centre = .5 + .38 * current + .28 * Math.sin(k * .081 + 3 * w.deep);
      const water = clamp(w.rain * 2.6 + .21 * w.moisture + .10 * (1 - w.light));
      let incoming = 0;
      for (let i = 0; i < BANKS; i++) {
        const { shelter, slope } = roots[i];
        const bed = sand[i], next = sand[i + 1] ?? bed;
        // Paired flux across a shared edge: deposition downstream costs
        // the same amount upstream. Ends are closed, exposed bars relax.
        const flow = .19 * current * surf;
        const flux = i === BANKS - 1 ? 0 : .092 * (bed - next)
          + flow * (1 + (flow > 0 ? bed : next) - shelter * .49);
        sand[i] = .964 * bed + incoming - flux;
        incoming = flux;
        const exposed = runup - .08 * sand[i] + slope;
        const dx = (i / (BANKS - 1) - centre) * 5.8;
        const drift = landing * Math.max(0, 1 - dx * dx) ** 2;
        for (let level = 0; level < LEVELS; level++) {
          const j = i * LEVELS + level;
          const high = .49 + level * .152;
          const salt = smooth(high - .08, high + .12, exposed);
          const deposit = Math.max(0, 1 - Math.abs(exposed - high) * 5);
          const damp = soil[j] += (water * (.67 + shelter * .5) - soil[j]) * (.17 - .08 * heat);
          const germination = smooth(.21, .47, damp) * smooth(.25, .69, heat) * (1 - salt);
          const bud = seeds[j] * germination * .18;
          seeds[j] = clamp(seeds[j] * (.978 - salt * .08) + drift * deposit * (.27 + shelter) - bud);
          const loss = .027 + .22 * salt * surf + .10 * (1 - smooth(.09, .27, damp));
          flowers[j] = clamp(flowers[j] * (1 - loss) + bud * (1 - flowers[j]));
        }
      }
    }
    const swell = lead(step);
    return remember(snapshots, step, 16, { tide: weather(step).tide, sand, flowers, rain, heat, food, current, storm, erosion, swell });
  }

  function at(seconds) {
    const u = seconds / INTERVAL, step = Math.floor(u), t = u - step;
    const a = snapshot(step), b = snapshot(step + 1);
    const value = key => mix(a[key], b[key], t);
    const heat = value('heat'), food = value('food'), storm = value('storm');
    const tide = value('tide');
    const swell = value('swell');
    const resonance = .5 + .5 * Math.cos(TAU * (tide + value('erosion') * .84 - heat * .34));
    return { a, b, t, heat, food, storm, swell, resonance, erosion: value('erosion'),
      rain: value('rain'), current: value('current') };
  }

  // Only complete, deterministic samples cross the worker boundary.
  function restore(first, frames) {
    frames.forEach((frame, i) => {
      if (!snapshots.has(first + i)) remember(snapshots, first + i, 16, frame);
    });
  }

  return { at, atStep: step => at(step * INTERVAL), weather, snapshot, restore };
}

export const basin = createBasin();
