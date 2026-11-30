import { sampleWorld } from '../world/time.js?v=reverie-15';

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
  let layers;
  let timer = 0;
  let suspendTimer = 0;
  let enabled = false;
  let revision = 0;
  let birdSlot = -1;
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

    const length = Math.ceil(context.sampleRate * 6);
    const overlap = Math.ceil(context.sampleRate * .18);
    const buffer = context.createBuffer(1, length, context.sampleRate);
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

    function layer(high, lowpass, offset) {
      const source = context.createBufferSource();
      source.buffer = buffer;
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
      source.connect(highpass).connect(filter).connect(gain).connect(master);
      source.start(0, offset);
      return { gain: gain.gain, frequency: filter.frequency };
    }

    layers = {
      sea: layer(65, 950, 0),
      wind: layer(130, 650, 1.7),
      rain: layer(300, 2200, 3.2),
      fire: layer(90, 850, 4.6),
    };
  }

  function bird(world, slot) {
    if (world.daylight < .65 || world.rain > .08 || world.wind > .72 || chance(slot + 73) > .16) return;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const start = context.currentTime + .08;
    const frequency = 1700 + chance(slot + 91) * 500;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.18, start + .10);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * .93, start + .27);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(.0035, start + .06);
    envelope.gain.exponentialRampToValueAtTime(.00001, start + .30);
    oscillator.connect(envelope).connect(master);
    voices.add(oscillator);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); voices.delete(oscillator); };
    oscillator.start(start);
    oscillator.stop(start + .34);
  }

  function update() {
    if (!enabled || document.hidden || context.state !== 'running') return;
    const world = sampleWorld();
    const seconds = world.seconds;
    const wind = clamp(world.wind);
    const rain = clamp(world.rain);
    const tide = clamp(world.tide ?? .5);
    const swell = .5 + .5 * Math.sin(seconds * TAU / 10.6 + Math.sin(seconds * .041) * .7);
    const gust = .5 + .5 * Math.sin(seconds * .19 + Math.sin(seconds * .037) * 2);
    target(layers.sea.gain, .082 + wind * .045 + swell * (.037 + tide * .014), .8);
    target(layers.sea.frequency, 690 + wind * 440 + swell * 180);
    target(layers.wind.gain, .009 + wind * (.025 + gust * .018));
    target(layers.wind.frequency, 470 + wind * 700);
    target(layers.rain.gain, rain * .105);
    target(layers.fire.gain, clamp(world.fire) * (.012 + gust * .006) * (1 - rain * .8));
    const slot = Math.floor(seconds / 17);
    if (slot !== birdSlot) { birdSlot = slot; bird(world, slot); }
  }

  function rest() {
    clearInterval(timer);
    clearTimeout(suspendTimer);
    timer = 0;
    for (const voice of voices) voice.stop();
    voices.clear();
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
      timer = setInterval(update, 1000);
      target(master.gain, .32, 1.1);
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
