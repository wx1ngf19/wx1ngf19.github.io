// Assign one of each encounter to a suitable coast day. Four days in each
// eleven are left empty. The whole calendar is recoverable from the epoch.
const SPAN = 11;
const durations = {
  migration: 72, ocean: 70, mirror: 64, embers: 76, whale: 62, afternoon: 48, still: 40,
};

function sample(index, salt) {
  let bits = Math.imul(index ^ salt, 0x45d9f3b);
  bits = Math.imul(bits ^ bits >>> 16, 0x45d9f3b);
  return ((bits ^ bits >>> 16) >>> 0) / 4294967296;
}

function ease(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

// Slow the entire landscape to rest, hold it for ten seconds, then rejoin
// the common clock with matching speed well before sunrise.
function suspendedTime(age) {
  if (age < 4) return age - age * age / 8;
  if (age <= 14) return 2;
  const u = (age - 14) / 26;
  return 2 + 26 * u * u * (2 - u) + 12 * ease(u);
}

export function createDreamClock(dayLength, crossing, forecast) {
  let block, calendar, migration;

  function plan(firstNight) {
    calendar = new Map();
    for (const [kind, duration] of Object.entries(durations)) {
      let best, score = -Infinity;
      for (let night = firstNight; night < firstNight + SPAN; night++) {
        if (calendar.has(night)) continue;
        const seed = sample(night, 87121);
        const midnight = night * dayLength;
        let start = midnight - duration / 2 + (seed - .5) * 14;
        if (kind === 'whale') start = midnight - dayLength / 2 - duration / 2 + (seed - .5) * 8;
        if (kind === 'afternoon') start = crossing(night, -1) - 5;
        if (kind === 'embers') start = crossing(night, 1) - duration - 7;
        if (kind === 'ocean') start = midnight - 18 + seed * 5;
        const { coverage, rain, wind, eclipse } = forecast(start + duration / 2);
        const calm = kind === 'mirror' ? 1 - wind : 0;
        const fit = sample(night, 13873 + duration) * .62 + calm - coverage - rain - eclipse;
        if (fit > score) {
          best = { kind, night, start, duration, seed };
          score = fit;
        }
      }
      calendar.set(best.night, best);
      if (kind === 'migration') migration = best;
    }
  }

  return function dreamClock(elapsed) {
    // The boundary falls between the last glint of dawn and the noon whale.
    const night = Math.floor(elapsed / dayLength + .62);
    const index = Math.floor(night / SPAN);
    if (index !== block) {
      block = index;
      plan(index * SPAN);
    }
    // Each migration leaves the catalogue on a new bearing. Turn it while
    // the stars are gathered, then hold that bearing into the next cycle.
    const turn = ease(((elapsed - migration.start) / migration.duration - .42) / .16);
    const bearing = (index % 8 + turn) * Math.PI / 4;
    const event = calendar.get(night);
    const clock = { seconds: elapsed, bearing, dream: null };
    if (!event) return clock;
    const age = elapsed - event.start;
    const { kind, duration } = event;
    if (age < 0 || age >= duration + (kind === 'embers' ? 27 : 0)) return clock;
    const progress = Math.min(1, age / duration);
    const strength = ease(progress / .17) * ease((1 - progress) / .19);
    const dream = { ...event, age, progress, strength };
    if (kind === 'embers') dream.dew = ease((age - 61) / 15) * ease((103 - age) / 19);
    if (kind === 'still') {
      clock.seconds = event.start + suspendedTime(age);
      dream.silence = ease(age / 4) * ease((18 - age) / 4);
    }
    clock.dream = dream;
    return clock;
  };
}
