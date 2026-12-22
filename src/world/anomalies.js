import { smooth } from './time.js?v=reverie-27';

export const echoInterval = 2.36;
export const strikeTime = 49.6;
export const thunderDelay = 1.9;

function shower(t) {
  return .52 * smooth(44, 51, t) * (1 - smooth(54, 66, t));
}

// The roof and listener hear individual drops. Integrate the short shower
// for the soil so it cannot fall entirely between two slow coastal samples.
export function localRain(event, rain, interval = 0) {
  if (event?.rain === undefined) return rain;
  let amount = event.rain;
  if (interval && event.kind === 'recursion') {
    const steps = Math.ceil(interval / 2);
    amount = 0;
    for (let i = 0; i < steps; i++) {
      amount += shower(event.t + ((i + .5) / steps - .5) * interval) / steps;
    }
  }
  return rain * (1 - event.strength) + amount * event.strength;
}

// Render and audio each sample their own copy of the world clock.
export function applyLocalWeather(world, event) {
  if (!event) return;
  world.wind = Math.min(1, world.wind * event.wind);
  world.gust[3] *= event.wind;
  if (event.rain === undefined) return;
  world.coverage *= 1 - .94 * event.strength;
  world.rain = localRain(event, world.rain);
  if (event.kind === 'lastlight') {
    world.fire = (world.fire + (1 - world.fire) * event.strength) * (1 - event.coal);
  }
  if (event.kind === 'recursion') world.fire *= 1 - event.dark;
  if (event.kind === 'perihelion') world.fire *= 1 - event.size;
}

// The meteor train is silent in orbit. Each atmospheric entry has a light
// cue, then a pressure wave that takes longer to reach shore for distant ones.
export const entries = [
  [59, .72, 2.9], [67.5, .21, 2.1], [73, .53, 1.6], [76.4, .86, 3.1], [84, .42, 1.3],
];

function impulse(seconds, decay) {
  return seconds <= 0 ? 0 : smooth(0, .18, seconds) * Math.exp(-seconds * decay);
}

// All cues follow the event's age, including when a tab joins halfway through.
// The audio mix and the landscape sample these same envelopes independently.
export function anomalyAt(dream) {
  if (!dream) return null;
  const { kind, age: t, strength, seed } = dream;
  const span = (a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
  if (kind === 'lastlight') {
    const dark = span(30, 49, 84, 103);
    const coal = span(57, 63, 84, 92);
    const first = span(66, 70, 87, 108);
    const returnLight = smooth(69, 103, t);
    return { kind, t, strength, seed, dark, coal, first, returnLight, rain: 0,
      front: smooth(5, 49, t), wind: 1 - .99 * dark, hush: span(14, 48, 79, 103),
      silence: span(56, 62, 68, 79) };
  }
  if (kind === 'harvest') {
    const lattice = span(4, 29, 66, 98);
    const aperture = span(13, 34, 55, 80);
    const fleet = span(47, 70, 86, 109);
    const close = smooth(37, 55, t);
    return { kind, t, strength, seed, lattice, aperture, fleet, close, rain: 0,
      seal: smooth(88, 109, t), wind: 1 - .78 * lattice,
      hush: .87 * span(7, 26, 88, 113) };
  }
  if (kind === 'recursion') {
    const fold = span(3, 25, 79, 96);
    const dark = span(73, 81, 84, 94);
    const echo = span(84, 92, 101, 108);
    const flash = Math.exp(-Math.abs(t - strikeTime) * 3.4);
    return { kind, t, strength, seed, fold, dark, echo, flash, rain: shower(t),
      wind: 1 + .65 * fold - 1.46 * dark, hush: .4 * fold + .58 * dark,
      silence: .94 * dark };
  }
  if (kind === 'perihelion') {
    // Irradiance follows the apparent solid angle. The wet coast responds
    // later and continues to steam as the disc recedes.
    const light = span(3, 24, 85, 103);
    const size = span(14, 67, 71, 102);
    const heat = size * size;
    const steam = span(42, 72, 80, 103);
    const flare = span(56, 65, 66, 78);
    return { kind, t, strength, seed, light, size, heat, steam, flare, rain: 0,
      wind: 1 + 1.25 * heat, hush: .71 * light };
  }
  if (kind === 'anchor') {
    // The windlass slows at the end of each pitch. The next load reaches
    // the shore in water, then the delayed groan rolls over the trees.
    const turn = Math.max(0, t - 9) / 19;
    const travel = turn - Math.sin(turn * 2 * Math.PI) * .122;
    const pull = span(7, 23, 77, 93);
    let shock = 0, clang = 0;
    for (const stop of [28, 47, 66, 85]) {
      shock += impulse(t - stop, .72);
      clang += impulse(t - stop - 2.4, .46);
    }
    const strain = pull * (.59 - .41 * Math.cos(turn * 2 * Math.PI));
    return { kind, t, strength, seed, travel, strain, pull, shock, clang,
      tide: .63 * pull + .37 * shock, wind: 1 + strain + .87 * clang, hush: .74 * strength };
  }
  if (kind === 'pelagos') {
    const deep = span(1, 23, 94, 115);
    const screw = span(28, 63, 80, 99);
    const beam = span(49, 56, 79, 84);
    const lock = span(64, 72, 78, 86);
    return { kind, t, strength, seed, deep, screw, beam, lock,
      wind: 1 - .9 * deep, hush: .93 * deep };
  }
  if (kind === 'bell') {
    const stroke = Math.min(3, Math.max(0, Math.floor((t - 6) / 14)));
    const age = t - 6 - stroke * 14;
    const toll = impulse(age, .27);
    const hold = span(48, 54, 68, 74);
    return { kind, t, strength, seed, stroke, age, toll, hold,
      wind: 1 - .8 * strength, hush: .94 * strength };
  }
  if (kind === 'transit') {
    const shadow = span(13, 41, 92, 119);
    const beam = span(57, 62, 92, 97);
    // Sweep past the house and stop outside the frame. Then double back.
    const scan = 1.14 - 1.26 * smooth(59, 78, t);
    const lock = smooth(80, 86, t);
    return { kind, t, strength, seed, shadow, beam, scan, lock,
      wind: 1 - .94 * span(3, 14, 87, 108), hush: .76 * span(5, 14, 93, 118) };
  }
  if (kind === 'gravity') {
    // Free fall accelerates from rest. The distant water lands first and
    // the line of breaking white water travels towards the listener.
    const fall = Math.max(0, Math.min(1, (t - 51) / 4));
    const lift = smooth(15, 39, t) * (1 - fall * fall);
    const crash = span(54, 55.8, 56, 67);
    const mist = span(55, 58.8, 60, 79);
    return { kind, t, strength, seed, lift, crash, mist,
      wind: 1 - .89 * span(6, 24, 51, 55) + crash * 1.4, hush: .93 * span(17, 38, 53, 55) };
  }
  if (kind === 'observer') {
    const still = span(1, 7, 72, 83);
    const near = smooth(52, 66, t);
    return { kind, t, seed, strength, still, near,
      disc: span(7, 28, 70, 82), iris: span(21, 34, 66, 69),
      wind: 1 - .9 * still, hush: still * (.67 + .32 * near) };
  }
  if (kind === 'abyss') {
    const ebb = span(6, 31, 74, 86);
    const shaft = span(18, 37, 72, 81);
    const rise = span(57, 69, 71, 80);
    const surge = span(72, 80, 82, 94);
    let knock = 0;
    for (const beat of [39, 48, 57]) knock += impulse(t - beat, .89) * (.74 + (beat - 39) / 40);
    return { kind, t, seed, strength, ebb, shaft, rise, surge, knock,
      wind: 1 - .93 * ebb + surge * 1.3, hush: .96 * ebb * (1 - surge) };
  }
  if (kind === 'roche') {
    // Apparent radius scales as 1/d. For a fixed body the differential
    // acceleration across it therefore scales as the cube of that radius.
    const approach = 1 / (1 + 5.6 * (1 - smooth(1, 54, t)));
    const stress = approach ** 3;
    const fracture = smooth(.19, .97, stress);
    const spread = Math.max(0, t - 51) / 32;
    const tide = span(32, 64, 75, 108);
    let flash = 0, boom = 0, pan = 0;
    for (const [time, x, lag] of entries) {
      flash += impulse(t - time, 1.8);
      const wave = impulse(t - time - lag, .96);
      boom += wave;
      pan += wave * (x * 2 - 1);
    }
    return { kind, t, seed, strength, approach, stress, fracture, spread, tide,
      flash, boom, pan: pan / Math.max(.03, boom), light: span(0, 16, 80, 105),
      wind: 1 + .83 * tide, hush: .42 * span(18, 42, 49, 66) };
  }
  return null;
}
