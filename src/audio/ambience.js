import { basin } from '../world/basin.js?v=reverie-5';
import { sampleWorld, sampleWind, smooth } from '../world/time.js?v=reverie-27';
import { rainFront, TAP_INTERVAL, roofTap, eaveDrop } from '../world/rainfront.js?v=reverie-5';
import { sampleSea } from '../scene/sea-state.js?v=reverie-6';
import { tidalRockLayout } from '../scene/tidal-secrets.js?v=reverie-8';
import { foregroundFrame, shoreComposition } from '../scene/geometry/shore.js?v=reverie-8';
import { anomalyAt, applyLocalWeather } from '../world/anomalies.js?v=reverie-4';
import { createPressure } from './pressure.js?v=reverie-4';

const TAU = Math.PI * 2;
const clamp = value => Math.max(0, Math.min(1, value));
const chance = value => {
  const wave = Math.sin(value * 127.1 + 311.7) * 43758.5453;
  return wave - Math.floor(wave);
};

// Original, deliberately quiet textures. No recordings or audio requests.
export function createAmbience(button) {
  if (!button) return;
  const label = button.querySelector('.nature-state');
  let context;
  let master;
  let layers, surroundings, pressure;
  let timer = 0;
  let suspendTimer = 0;
  let enabled = false;
  let revision = 0;
  let birdSlot = -1;
  let tapSlot = -1;
  const lastDrip = [-Infinity, -Infinity, -Infinity];
  let tapNoise;
  const voices = new Set();

  function show(state) {
    const names = { off: 'Off', on: 'On', starting: 'Starting', resting: 'Resting', error: 'Unavailable' };
    button.dataset.state = state;
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-busy', String(state === 'starting'));
    button.setAttribute('aria-label', enabled ? 'Pause nature sounds' : 'Enable nature sounds');
    button.title = enabled ? 'Pause nature sounds' : 'Enable nature sounds';
    label.textContent = names[state];
  }

  function target(parameter, value, decay = 1.2) {
    const now = context.currentTime;
    parameter.cancelScheduledValues(now);
    parameter.setTargetAtTime(value, now, decay);
  }

  function makeGraph() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error('Web Audio unavailable');
    context = new Audio({ latencyHint: 'playback' });
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    surroundings = context.createGain();
    surroundings.connect(master);

    const length = Math.ceil(context.sampleRate * 6);
    const overlap = Math.ceil(context.sampleRate * .18);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    tapNoise = buffer;
    pressure = createPressure(context, master, buffer, target);
    const data = buffer.getChannelData(0);
    const tail = new Float32Array(overlap);
    let low = 0;
    let lower = 0;
    let seed = 19870921;
    for (let index = 0; index < length + overlap; index += 1) {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      const white = (seed >>> 0) / 2147483648 - 1;
      low = low * .97 + white * .03;
      lower = lower * .997 + white * .003;
      const sample = Math.max(-1, Math.min(1, low * 2.2 + lower * 3 + white * .06));
      if (index < length) data[index] = sample;
      else tail[index - length] = sample;
    }
    // Continue the tail across the boundary, then ease back into the head.
    for (let index = 0; index < overlap; index += 1) {
      const blend = .5 - .5 * Math.cos(Math.PI * index / (overlap - 1));
      data[index] = tail[index] * (1 - blend) + data[index] * blend;
    }

    // A separate bed of soft, irregular snaps keeps the fire distinct from surf.
    // Generate it once; the loop needs no extra timers or audio worklets.
    const fireBuffer = context.createBuffer(1, length, context.sampleRate);
    const fireData = fireBuffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) fireData[index] = data[index] * .18;
    for (let snap = 0; snap < 23; snap += 1) {
      const start = Math.floor(chance(snap + 201) * (length - context.sampleRate * .08));
      const duration = Math.floor(context.sampleRate * (.012 + chance(snap + 377) * .035));
      const strength = .16 + chance(snap + 509) * .17;
      for (let index = 0; index < duration; index += 1) {
        const attack = Math.min(1, index / (context.sampleRate * .0015));
        const envelope = attack * Math.exp(-index / duration * 5);
        fireData[start + index] += (chance(index + snap * 9751) * 2 - 1) * strength * envelope;
      }
    }

    function layer(high, lowpass, offset, texture = buffer) {
      const source = context.createBufferSource();
      source.buffer = texture;
      source.loop = true;
      source.playbackRate.value = 1 - offset * .013;
      const highpass = context.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = high;
      highpass.Q.value = .45;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpass;
      filter.Q.value = .4;
      const gain = context.createGain();
      gain.gain.value = 0;
      const pan = context.createStereoPanner?.();
      source.connect(highpass).connect(filter).connect(gain);
      if (pan) gain.connect(pan).connect(surroundings);
      else gain.connect(surroundings);
      source.start(0, offset);
      return { gain: gain.gain, frequency: filter.frequency, pan: pan?.pan };
    }

    layers = {
      sea: layer(65, 950, 0),
      wind: layer(220, 1700, 1.7),
      rain: layer(300, 2200, 3.2),
      fire: layer(180, 2350, 4.6, fireBuffer),
      wash: layer(450, 2600, 2.32),
    };
  }

  function bird(world, slot) {
    const warmth = world.warmth ?? .5;
    if (world.daylight < .65 || world.rain > .08 || world.wind > .72 || (world.eclipseLight ?? 1) < .30
      || (world.weatherStory?.arrival ?? 0) > .45 || (world.weatherStory?.peak ?? 0) > .25
      || chance(slot + 73) > .14 + warmth * .17) return;
    const start = context.currentTime + .08;
    const frequency = 1550 + chance(slot + 91) * 550;
    const peak = (.008 + chance(slot + 193) * .003) * (.86 + warmth * .14);
    const notes = chance(slot + 251) > .27 ? 2 : 1;
    for (let note = 0; note < notes; note += 1) {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      const when = start + note * (.20 + chance(slot + 337) * .10);
      const pitch = frequency * (note ? .88 + chance(slot + 419) * .10 : 1);
      const duration = .17 + chance(slot + note + 557) * .07;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(pitch * .95, when);
      oscillator.frequency.exponentialRampToValueAtTime(pitch * 1.12, when + .04);
      oscillator.frequency.exponentialRampToValueAtTime(pitch * .90, when + duration);
      envelope.gain.setValueAtTime(0, when);
      envelope.gain.linearRampToValueAtTime(peak * (note ? .78 : 1), when + .025);
      envelope.gain.exponentialRampToValueAtTime(.00001, when + duration);
      oscillator.connect(envelope).connect(surroundings);
      voices.add(oscillator);
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); voices.delete(oscillator); };
      oscillator.start(when);
      oscillator.stop(when + duration + .03);
    }
  }

  // Pick a brief resonant tap out of the same noise as the rain. Schedule
  // slightly ahead on the existing ambience timer, never replay missed taps.
  function patter(seconds, rain, cabinX) {
    if (rain < .0001 || rain > .24) return;
    // The clock can jump when the tab wakes. Examine only the taps within
    // earshot of the current frame, allowing for the device's output delay.
    const audible = seconds + Math.min(.25, context.outputLatency || 0);
    const first = Math.floor(audible / TAP_INTERVAL);
    const last = Math.floor((audible + .32) / TAP_INTERVAL);
    if (tapSlot > last) tapSlot = first - 1;
    for (let slot = Math.max(first, tapSlot + 1); slot <= last; slot++) {
      const tap = roofTap(slot, rain);
      if (!tap || tap.time < audible || tap.time > audible + .32) continue;
      tapSlot = slot;
      soundTap(tap, rain, cabinX, context.currentTime + tap.time - audible);
    }
  }

  function runoff(world, cabinX) {
    const audible = world.seconds + Math.min(.25, context.outputLatency || 0);
    for (let i = 0; i < 3; i++) {
      const drop = eaveDrop(world, i, audible);
      if (!drop || drop.hit === lastDrip[i] || drop.hit < audible || drop.hit > audible + .28) continue;
      lastDrip[i] = drop.hit;
      soundTap({ strength: drop.weight * .36, slope: .08 + i * .17, distance: .17 + i * .28 },
        world.rain, cabinX, context.currentTime + drop.hit - audible);
    }
  }

  function soundTap(tap, rain, cabinX, when) {
    const source = context.createBufferSource();
    source.buffer = tapNoise;
    const tone = context.createBiquadFilter();
    tone.type = 'bandpass';
    tone.frequency.value = 950 + 1680 * tap.slope;
    tone.Q.value = 2.4;
    const envelope = context.createGain();
    const peak = .23 * tap.strength * (1 - smooth(.06, .24, rain));
    envelope.gain.setValueAtTime(0, when);
    envelope.gain.linearRampToValueAtTime(peak, when + .003);
    envelope.gain.exponentialRampToValueAtTime(.00001, when + .125);
    source.connect(tone).connect(envelope);
    const pan = context.createStereoPanner?.();
    if (pan) {
      pan.pan.value = (cabinX - .5) * 1.5;
      envelope.connect(pan).connect(surroundings);
    } else envelope.connect(surroundings);
    voices.add(source);
    source.onended = () => {
      source.disconnect(); tone.disconnect(); envelope.disconnect(); pan?.disconnect(); voices.delete(source);
    };
    source.start(when, tap.distance * 5, .13);
  }

  function update() {
    if (!enabled || document.hidden || context.state !== 'running') return;
    const world = sampleWorld();
    world.coast = basin.at(world.seconds);
    const seconds = world.seconds;
    const event = anomalyAt(world.dream);
    applyLocalWeather(world, event);
    pressure.update(event);
    target(surroundings.gain, 1 - (event?.hush ?? 0), .43);
    const silence = event?.silence ?? world.dream?.silence ?? 0;
    target(master.gain, .32 * (1 - silence), silence > 0 ? .23 : 1.1);
    // Listen from the same clearing as the trees and fire, while the distant
    // surf follows the wind front further out to sea. No independent gust LFO.
    const width = Math.max(1, innerWidth), height = Math.max(1, innerHeight);
    const frame = foregroundFrame(width, height);
    const clearingX = shoreComposition.fire.x * frame.scale / width;
    const wind = sampleWind(world, clearingX, 1);
    const sea = sampleSea(world, width * .66, height * .89, width, height);
    const rain = clamp(world.rain);
    const [shower, reach, center, crosswind] = rainFront(world);
    const tide = clamp(world.tide ?? .5);
    const gust = clamp(world.gust?.[3] ?? wind);
    const dream = world.dream;
    const offshore = dream?.offshore ?? 0;
    const fold = dream?.kind === 'turn' ? dream.strength : 0;
    const snow = Math.max(dream?.kind === 'snow' ? dream.strength : 0,
      .25 * world.snowpack + .42 * world.snowfall);
    const p = dream?.progress ?? 0;
    const leaving = dream?.kind === 'depart';
    const wake = leaving ? smooth(.08, .28, p) * (1 - smooth(.42, .73, p))
      : dream?.kind === 'return' ? smooth(.1, .43, p) * (1 - smooth(.65, .82, p)) : 0;
    // Listen to the same three impact points, with a soft decay after the
    // front passes. Distant waves keep rolling when high tide covers the reef.
    let rocks = 0;
    if (tide < .32) for (const rock of tidalRockLayout(shoreComposition, tide)) {
      const water = frame.y + rock.water * frame.scale;
      const wave = sampleSea(world, rock.x * frame.scale, water, width, height);
      rocks = Math.max(rocks, rock.exposure * (.79 * wave.crest + .33 * wave.surge));
    }
    const ebb = world.memory.tale?.ebb ?? 0;
    const refill = ebb && seconds > world.memory.tale.end - 29 ? 4 * ebb * (1 - ebb) : 0;
    const wash = offshore * (.38 + .62 * sea.surge) + wake * .83 + rocks * (1 - offshore) * (1 - fold) * .81;
    const surf = .048 + .042 * world.coast.swell + sea.energy * .037 + (.5 + .5 * sea.height) * (.018 + tide * .011);
    target(layers.sea.gain, surf * (1 + .24 * offshore + .21 * wake - .48 * snow - .68 * ebb), .55);
    target(layers.sea.frequency, 680 - 280 * world.coast.swell + sea.energy * 460 + sea.crest * 245 + offshore * 320 - fold * 340 - ebb * 230, .35);
    target(layers.wash.gain, wash * .045 * (1 - ebb) + refill * .026, .18);
    target(layers.wash.frequency, 1500 + 1300 * wash, .2);
    if (layers.sea.pan) {
      target(layers.fire.pan, (clearingX - .5) * 1.3);
      target(layers.wash.pan, offshore ? .19 * Math.sin(seconds * .33)
        : wake ? (leaving ? .42 + .4 * p : -.8 + 1.42 * smooth(.05, .74, p))
          : (shoreComposition.width * .34 * frame.scale / width - .5) * 1.4);
      target(layers.sea.pan, .16 * (1 - offshore) + .37 * fold * Math.sin(p * TAU));
      target(layers.wind.pan, .32 * Math.sin(world.gust[0] + seconds * .17) + center * shower * .76);
      target(layers.rain.pan, center * 1.92 + crosswind * reach * .10 * Math.sin(world.gust[2]), .62);
    }
    target(layers.wind.gain, (.014 + wind * (.055 + gust * .032)) * (1 - .67 * snow));
    target(layers.wind.frequency, 1100 + wind * 850);
    target(layers.rain.frequency, 960 + reach * 3200 + crosswind * 410, .66);
    target(layers.rain.gain, rain * .105 + shower * (.016 + reach * .041), .67);
    if (rain > 0 && !offshore && !fold) patter(seconds, rain, clearingX * .48);
    if (world.weatherStory.drip > .015 && !offshore && !fold) runoff(world, clearingX * .48);
    target(layers.fire.gain, clamp(world.fire) * (.075 + wind * .026) * (1 - rain * .8)
      * (1 - offshore) ** 2 * (1 - fold * .94));
    const slot = Math.floor(seconds / 13);
    if (slot !== birdSlot) {
      birdSlot = slot;
      if (!event) bird(world, slot);
    }
  }

  function rest() {
    clearInterval(timer);
    clearTimeout(suspendTimer);
    timer = 0;
    for (const voice of voices) voice.stop();
    voices.clear();
    pressure?.release();
    if (!context) return;
    target(master.gain, 0, .12);
    suspendTimer = setTimeout(() => {
      if (!enabled || document.hidden) void context.suspend().catch(() => {});
    }, 800);
  }

  async function start() {
    const current = ++revision;
    clearTimeout(suspendTimer);
    show('starting');
    try {
      if (!context) makeGraph();
      await context.resume();
      if (current !== revision || !enabled || document.hidden) return;
      if (context.state !== 'running') throw new Error('Audio is suspended');
      clearInterval(timer);
      update();
      timer = setInterval(update, 180);
      show('on');
    } catch {
      if (current !== revision) return;
      enabled = false;
      rest();
      show('error');
    }
  }

  button.addEventListener('click', () => {
    enabled = !enabled;
    if (enabled) void start();
    else { revision += 1; rest(); show('off'); }
  });
  document.addEventListener('visibilitychange', () => {
    if (!enabled) return;
    if (document.hidden) { revision += 1; rest(); show('resting'); }
    else void start();
  });
  show('off');
}
