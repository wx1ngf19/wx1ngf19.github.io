import { smooth } from './time.js?v=reverie-24';
import { STEPS, basin, mix } from './basin.js?v=reverie-2';

const TAU = 2 * Math.PI;
const count = 32;
const clamp = x => Math.max(0, Math.min(1, x));

// Measure three spatial frequencies in four days of wind, runoff and tides.
// The phases preserve the order of the squalls, not just their total energy.
function spectrum(night, history) {
  const modes = [[0, 0], [0, 0], [0, 0]];
  let heat = 0, shear = 0;
  for (let i = 0; i < count; i++) {
    const w = history(night * STEPS - count - STEPS / 2 + i);
    const signal = w.transport + .63 * w.tide + .7 * w.gust + 2.4 * w.gale + w.rain;
    heat += w.heat / count;
    shear += w.transport / count;
    for (let j = 0; j < modes.length; j++) {
      const angle = TAU * (j + 1) * i / count;
      modes[j][0] += signal * Math.cos(angle) * 2 / count;
      modes[j][1] += signal * Math.sin(angle) * 2 / count;
    }
  }
  return { modes, heat, shear };
}

// A small grammar of bounded transforms. Exchanging the order of a fold
// and a shear changes the number and position of the returning filaments.
function trace(x, modes, genes) {
  let y = 0;
  for (let i = 0; i < modes.length; i++) {
    const t = TAU * x * (i + 1);
    y += modes[i][0] * Math.cos(t) + modes[i][1] * Math.sin(t);
  }
  for (const { op, amount, phase } of genes) {
    if (op === 0) y += amount * (x - .5);
    if (op === 1) y = Math.sin(y * (1.55 + amount) + phase) * .62 + .32 * y;
    if (op === 2) y += amount * .45 * Math.sin(x * TAU + phase + y);
    if (op === 3) y = Math.hypot(y + amount * .34, .06) * 1.4 - .34;
  }
  return Math.tanh(y * 1.52);
}

function assess(genes, modes, archive) {
  const line = Array.from({ length: count }, (_, i) => trace(i / (count - 1), modes, genes));
  let slope = 0, offset = 0;
  for (let i = 0; i < count; i++) {
    if (i) slope += (line[i] - line[i - 1]) ** 2;
    offset += line[i] / count;
  }
  const novelty = Math.min(1, ...archive.map(other =>
    line.reduce((sum, y, i) => sum + (y - other[i]) ** 2, 0) / count));
  const span = Math.max(...line) - Math.min(...line);
  const score = novelty - 1.25 * Math.abs(offset) - .50 * Math.abs(span - 1.24)
    - .7 * Math.abs(slope - .38);
  return { genes, line, score };
}

// Each new moon starts a lineage, with three warm-up nights. Replaying from
// this fixed origin gives adjacent nights the same parents on every client.
export function evolve(night, history = basin.weather) {
  const archive = [];
  let genes = [], sea;
  const start = Math.floor(night / 12) * 12 - 3;
  for (let n = start; n <= night; n++) {
    sea = spectrum(n, history);
    let seed = Math.imul(n, 97931) ^ 683531;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    let best = genes.length ? assess(genes, sea.modes, archive) : null;
    for (let i = 0; i < 8; i++) {
      const next = genes.slice();
      const index = Math.floor(random() * Math.min(5, next.length + 1));
      const change = { op: Math.floor(random() * 4), amount: 2 * random() - 1, phase: TAU * random() };
      if (next.length > 2 && i === 0) next.reverse();
      else if (next.length > 2 && i === 1) next.splice(Math.min(index, next.length - 1), 1);
      else next[index] = change;
      const candidate = assess(next, sea.modes, archive);
      if (!best || candidate.score > best.score) best = candidate;
    }
    archive.push(best.line);
    genes = best.genes;
  }
  // The relative phase of the two slowest modes gives a signed bend.
  // Weak or aligned modes leave long streamers instead of a tight curl.
  const [[x, y], [u, v]] = sea.modes;
  const bend = Math.tanh(6.6 * (x * v - y * u));
  return {
    curl: 3.1 * bend ** 3,
    hue: clamp(.5 + 1.9 * (sea.heat - .5) + .75 * sea.shear),
    angle: 1.18 * sea.shear + sea.modes[0][1],
    curve: x => trace(x, sea.modes, genes),
    branch: x => trace(x, sea.modes, genes.slice(0, -1)),
  };
}

// These are windows of visibility, not appointments in the dream calendar.
// Let the old phenomena and the quiet between them retain room to breathe.
export function traceLight(world) {
  const { night, moonlight, fog, rain, wind, coverage, altitude, phase, memory, coast } = world;
  const calm = 1 - smooth(.36, .86, wind);
  const clear = (1 - smooth(.29, .80, coverage)) * (1 - smooth(.08, .56, fog));
  const quiet = (1 - (world.dream?.strength || 0)) * (1 - rain);
  const absence = 1 - smooth(.02, .40, memory.ridge);
  const tide = (1 - .65 * moonlight) * night * (1 - fog) * quiet;
  const plankton = smooth(.21, .49, coast.food + coast.resonance * .11);
  const lagoon = tide * absence * (.26 + .74 * plankton) * (.60 + .40 * coast.resonance);
  const released = smooth(.027, .096, coast.storm + .38 * coast.rain + .27 * coast.erosion);
  const room = 1 - Math.max(world.aurora, world.wonder[1], world.rings.uniform[0], world.comet.veil);
  const sky = night * released * clear * quiet * room * (1 - .9 * moonlight) * (1 - .77 * lagoon);
  const inversion = smooth(.45, .72, coast.heat + .20 * world.humidity - .14 * wind);
  const dusk = phase > .5 ? smooth(-.105, -.018, altitude) * (1 - smooth(.07, .24, altitude)) : 0;
  const arc = dusk * clear * inversion * calm * quiet * (1 - world.eclipse.obscuration)
    * (1 - .85 * world.rings.uniform[0]);
  return [lagoon, sky, arc, mix(-1, 1, coast.heat)];
}
