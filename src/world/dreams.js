// Three eleven-day chapters form a single story. Every encounter and its
// aftermath can be reconstructed from the clock, even on a first visit.
const SPAN = 11;
const CYCLE = SPAN * 3;
const durations = {
  migration: 72, ocean: 70, mirror: 64, embers: 76, whale: 62, afternoon: 48, still: 40,
  depart: 72, return: 72, shade: 64, rift: 70, snow: 86, steps: 78, turn: 94,
  transit: 124, gravity: 82, observer: 84, abyss: 96, roche: 112,
  anchor: 106, pelagos: 116, bell: 104,
  lastlight: 108, harvest: 152, recursion: 108, perihelion: 103,
};
const encounters = ['transit', 'gravity', 'observer', 'abyss', 'roche', 'anchor', 'pelagos', 'bell',
  'lastlight', 'harvest', 'recursion', 'perihelion'];
const recurring = ['migration', 'ocean', 'mirror', 'embers', 'whale', 'afternoon', 'still'];

// These five scenes change the projection of the sky or sea. They can
// share a single shader since the calendar never overlaps two stories.
const projections = new Set(['ocean', 'mirror', 'rift', 'turn', 'departure']);
export const changesProjection = kind => projections.has(kind);

function sample(index, salt) {
  let bits = Math.imul(index ^ salt, 0x45d9f3b);
  bits = Math.imul(bits ^ bits >>> 16, 0x45d9f3b);
  return ((bits ^ bits >>> 16) >>> 0) / 4294967296;
}

function ease(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

// Every stride is coprime to twelve. An even entry and odd exit also
// prevent two successive chapters from choosing the same encounter.
function encounterAt(cycle) {
  const group = Math.floor(cycle / encounters.length);
  const step = [1, 5, 7, 11][Math.floor(sample(group, 23117) * 4)];
  const offset = 2 * Math.floor(sample(group, 29137) * 6);
  return encounters[((cycle - group * encounters.length) * step + offset) % encounters.length];
}
const firstHarvest = encounters.findIndex((_, i) => encounterAt(i) === 'harvest');

// Slow the entire landscape to rest, hold it for ten seconds, then rejoin
// the common clock with matching speed well before sunrise.
function suspendedTime(age) {
  if (age < 4) return age - age * age / 8;
  if (age <= 14) return 2;
  const u = (age - 14) / 26;
  return 2 + 26 * u * u * (2 - u) + 12 * ease(u);
}

// The fourth stroke slows the coast to rest. The bell itself keeps time.
// Match both the position and velocity of the shared clock at re-entry.
function bellTime(t) {
  if (t < 48 || t >= 102) return t;
  if (t < 54) return t - (t - 48) ** 2 / 12;
  if (t <= 68) return 51;
  const u = (t - 68) / 34;
  return 51 + 34 * u * u * (2 - u) + 17 * ease(u);
}

// Reconstruct the wake even when nobody was here to see its origin.
// Days of persistence depend on what is left behind.
const lifetimes = { anchor: 5, pelagos: 4, bell: 3, roche: 7, observer: 3, transit: 2, gravity: 5, abyss: 5,
  lastlight: 5, harvest: 6, recursion: 4, perihelion: 6 };
function aftermath(event, seconds, dayLength) {
  const { start, duration, kind, seed } = event;
  const age = seconds - start - duration;
  const lifetime = lifetimes[kind] * dayLength;
  if (age <= -12 || age >= lifetime) return null;
  const enter = kind === 'harvest' ? 1 : ease((age + 12) / 20);
  const fade = enter * (1 - ease((age / lifetime - .2) / .8));
  return { kind, seed, age, fade };
}

export function createDreamClock(dayLength, crossing, forecast) {
  let cycle, calendar, migrations, traces, previous;

  // One chapter in three for each tale. Search the actual gaps between
  // scenes: spring lasts from one morning through the following midnight.
  function seaTale(first) {
    const group = Math.floor(cycle / 3);
    const step = sample(group, 10531) < .5 ? 1 : 2;
    const kind = ['valley', 'spring', 'tomorrow'][((cycle - group * 3) * step) % 3];
    let best, score = -Infinity;
    for (let i = first + 8; i <= first + 25; i++) {
      const dawn = crossing(i, 1);
      const dusk = crossing(i + 1, -1);
      const start = kind === 'tomorrow' ? i * dayLength - 42 : dawn - 6;
      const end = kind === 'spring' ? (i + 1) * dayLength + 50
        : dawn + (kind === 'valley' ? 74 : 21);
      const conflicts = [calendar.get(i), calendar.get(i + 1)].filter(e =>
        e && e.start < end + 5 && e.start + e.duration > start - 5);
      // If there is no long enough opening, cede one ordinary recurrence.
      // Never move migrations, the island's journey or an encounter.
      if (conflicts.length > 1 || conflicts.some(e => !recurring.includes(e.kind) || e.kind === 'migration')) continue;
      const air = forecast(dawn + 6);
      const late = forecast(end - 45);
      const seed = sample(i, 85377);
      const fit = seed * .43 - air.rain - air.coverage - .35 * air.wind - air.eclipse
        - late.coverage - late.rain - 4 * conflicts.length;
      if (fit > score) {
        best = { kind, seed, start, dawn, dusk, end, replaced: conflicts[0]?.night };
        score = fit;
      }
    }
    if (!best) return;
    const { replaced, ...tale } = best;
    if (replaced != null) calendar.delete(replaced);
    return tale;
  }

  function reserve(kind, first, last) {
    let best, score = -Infinity;
    for (let night = first; night <= last; night++) {
      if (calendar.has(night)) continue;
      const seed = sample(night, 87121);
      const midnight = night * dayLength;
      let duration = durations[kind];
      let start = midnight - duration / 2 + (seed - .5) * 14;
      if (['whale', 'shade', 'rift', 'depart'].includes(kind)) {
        start = midnight - dayLength / 2 - duration / 2 + seed * 6;
      }
      if (kind === 'return') start = crossing(night, 1) - 52;
      if (kind === 'afternoon') start = crossing(night, -1) - 5;
      if (kind === 'steps') start = crossing(night, -1) - 33;
      if (kind === 'embers') start = crossing(night, 1) - duration - 7;
      if (kind === 'ocean') start = midnight - 18 + seed * 5;
      // This chapter starts 198.4 seconds before midnight on a 320s day.
      // The shadow reaches the cabin in daylight, even in winter.
      if (kind === 'transit') start = midnight - 194 + seed * 6;
      if (kind === 'gravity') start = midnight - dayLength / 2 - 28 + seed * 12;
      if (kind === 'abyss') start = midnight - dayLength / 2 - 26 + seed * 6;
      if (kind === 'anchor') start = midnight - 193 + seed * 5;
      if (kind === 'pelagos') start = midnight - 153 + seed * 8;
      if (kind === 'harvest') start = midnight - 39 + seed * 4;
      if (kind === 'recursion') start = crossing(night, -1) - 15;
      if (kind === 'perihelion') start = midnight + 16 + seed * 2;
      if (kind === 'departure') {
        start = crossing(night, -1) - 10;
        duration = crossing(night, 1) + 10 - start;
      }
      const { coverage, rain, wind, eclipse } = forecast(start + duration / 2);
      const calm = kind === 'mirror' || kind === 'steps' ? 1 - wind : 0;
      const darkness = kind === 'snow' ? 2 * Math.cos(night * Math.PI / 6) : 0;
      const fit = sample(night, 13873 + duration) * .62 + calm + darkness - coverage - rain - eclipse;
      if (fit > score) {
        best = { kind, night, start, duration, seed };
        score = fit;
      }
    }
    calendar.set(best.night, best);
    return best;
  }

  function plan(first) {
    calendar = new Map();
    migrations = [];
    const away = reserve('depart', first + 1, first + 3);
    const home = reserve('return', first + 5, first + 7);
    const shade = reserve('shade', first + 8, first + 10);
    const snow = reserve('snow', first + 11, first + 21);
    reserve('steps', first + 11, first + 21);
    reserve('rift', first + 11, first + 21);
    const voyage = cycle % 8 === 0 ? reserve('departure', first + 22, first + 24) : null;
    reserve('turn', first + 22, first + 32);
    reserve('rift', first + 22, first + 32);
    for (let start = first; start < first + CYCLE; start += SPAN) {
      for (const kind of recurring) {
        const event = reserve(kind, start, start + SPAN - 1);
        if (kind === 'migration') migrations.push(event);
      }
    }
    // Only use vacancies left by the original calendar. One encounter in
    // each 33-day cycle, with no new slots as the catalogue grows.
    const kind = encounterAt(cycle);
    const event = reserve(kind, first + SPAN, first + (kind === 'gravity' || kind === 'abyss' ? 21 : 32));
    traces = { away, home, snow, voyage, event, tale: seaTale(first), thaw: crossing(snow.night, 1),
      sprouting: crossing(shade.night + 2, 1), autumn: (first + 27) * dayLength };
  }

  function recallTale(tale, seconds) {
    if (!tale || seconds < tale.start - 12) return null;
    const valley = tale.kind === 'valley';
    const age = seconds - tale.end;
    const lifetime = (valley ? 3 : 1) * dayLength;
    if (age >= lifetime) return null;
    // Shore, ruins, small craft and the sound of surf share a water level.
    const ebb = valley ? ease((seconds - tale.start) / 30) * ease(-age / 29) : 0;
    const fade = ease((age + 16) / 16) * (1 - ease(age / lifetime));
    return { ...tale, ebb, fade };
  }

  function remember(seconds) {
    const { away, home, snow, voyage, thaw, sprouting, autumn, tale } = traces;
    const event = seconds < traces.event.start ? previous : traces.event;
    const phase = event => (seconds - event.start) / event.duration;
    const growth = ease((seconds - sprouting) / (dayLength * 2));
    const leaves = 1 - ease((seconds - autumn) / (dayLength * 3));
    return {
      tale: recallTale(tale, seconds),
      wake: aftermath(event, seconds, dayLength),
      // One permanent notch in the moving star field, never a growing
      // list of holes. Its first appearance follows the first collection.
      scar: cycle === firstHarvest ? ease((seconds - traces.event.start - 43) / 10)
        : Number(cycle > firstHarvest),
      flotsam: event.kind === 'gravity' || event.kind === 'abyss'
        ? ease((seconds - event.start - (event.kind === 'gravity' ? 56 : 82)) / 5)
        * (1 - ease((seconds - event.start - 2 * dayLength) / (3 * dayLength))) : 0,
      ridge: 1 - ease(phase(away)) + ease(phase(home)),
      bloom: ease((seconds - home.start + 20) / 20) * leaves,
      seed: ease((phase(home) - .74) / .25) * (1 - growth),
      sprout: growth * leaves,
      frost: ease((phase(snow) - .67) / .28) * (1 - ease((seconds - thaw) / 22)),
      shell: voyage ? ease((phase(voyage) - .935) / .04) * leaves : 0,
    };
  }

  return function dreamClock(elapsed) {
    // The boundary falls between the last glint of dawn and the noon whale.
    const night = Math.floor(elapsed / dayLength + .62);
    const index = Math.floor(night / SPAN);
    const next = Math.floor(night / CYCLE);
    if (next !== cycle) {
      if (cycle !== next - 1) {
        cycle = next - 1;
        plan(cycle * CYCLE);
      }
      previous = traces.event;
      cycle = next;
      plan(cycle * CYCLE);
    }
    // Each migration leaves the catalogue on a new bearing. Turn it while
    // the stars are gathered, then hold that bearing into the next cycle.
    const migration = migrations[index - cycle * 3];
    const turn = ease(((elapsed - migration.start) / migration.duration - .42) / .16);
    const bearing = (index % 8 + turn) * Math.PI / 4;
    const event = calendar.get(night);
    const until = traces.event.start - elapsed;
    let upcoming = until > 0 && until <= 120 ? traces.event.kind : null;
    if (!upcoming) {
      const next = event?.start > elapsed ? event : calendar.get(night + 1);
      if (next && next.start - elapsed <= 120 && changesProjection(next.kind)) upcoming = next.kind;
    }
    const clock = { seconds: elapsed, bearing, dream: null, memory: remember(elapsed), upcoming };
    // A faint time reversal at the same hour on later days. Stay clear of
    // other stories and of both ends of the calendar day.
    if (clock.memory.wake?.kind === 'bell') {
      const echo = elapsed - night * dayLength - 100;
      if (Math.abs(echo) < 4 && (!event || elapsed > event.start + event.duration + 30)) {
        const recoil = (1 + Math.cos(echo * Math.PI / 4)) * .5;
        clock.seconds -= 4 * recoil * clock.memory.wake.fade;
        clock.memory.wake.pulse = recoil;
      }
    }
    if (!event) return clock;
    const age = elapsed - event.start;
    const { kind, duration } = event;
    if (age < 0 || age >= duration + (kind === 'embers' ? 27 : 0)) return clock;
    const progress = Math.min(1, age / duration);
    const strength = ease(progress / .17) * ease((1 - progress) / .19);
    const dream = { ...event, age, progress, strength };
    if (kind === 'bell') {
      clock.seconds = event.start + bellTime(age);
      dream.silence = ease((age - 51) / 3) * (1 - ease((age - 68) / 4));
    }
    // The view from the boat and the sound from shore track the same distance.
    if (kind === 'departure') dream.offshore = ease((progress - .19) / .22) * ease((.90 - progress) / .18);
    if (kind === 'embers') dream.dew = ease((age - 61) / 15) * ease((103 - age) / 19);
    if (kind === 'still') {
      clock.seconds = event.start + suspendedTime(age);
      clock.memory = remember(clock.seconds);
      dream.silence = ease(age / 4) * ease((18 - age) / 4);
    }
    clock.dream = dream;
    return clock;
  };
}
