import { smooth } from '../world/time.js?v=reverie-25';

// Three quiet partials and one band of surf. All pass through the existing
// nature control. There are no oscillators running between encounters.
export function createPressure(context, master, noise, target) {
  let voices;

  function source(node, tone) {
    const gain = context.createGain();
    const pan = context.createStereoPanner?.();
    gain.gain.value = 0;
    if (tone) node.connect(tone).connect(gain);
    else node.connect(gain);
    if (pan) gain.connect(pan).connect(master);
    else gain.connect(master);
    node.start();
    node.onended = () => {
      node.disconnect(); tone?.disconnect(); gain.disconnect(); pan?.disconnect();
    };
    return { node, gain: gain.gain, frequency: (tone ?? node).frequency, pan: pan?.pan };
  }

  function create() {
    const rumble = context.createBufferSource();
    rumble.buffer = noise;
    rumble.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = .72;
    return [source(rumble, filter), ...Array.from({ length: 3 }, () => source(context.createOscillator()))];
  }

  function release() {
    if (!voices) return;
    for (const voice of voices) {
      target(voice.gain, 0, .094);
      voice.node.stop(context.currentTime + .64);
    }
    voices = null;
  }

  function update(event) {
    if (!event) return release();
    const starting = !voices;
    voices ??= create();
    const { t, kind, strength } = event;
    function level(i, hz, gain, pan = 0, delay = .21) {
      const voice = voices[i];
      if (starting) voice.frequency.value = hz;
      else target(voice.frequency, hz, delay);
      target(voice.gain, gain * strength, delay);
      if (voice.pan) target(voice.pan, Math.max(-1, Math.min(1, pan)), delay);
    }
    if (kind === 'transit') {
      const { shadow, beam, scan, lock } = event;
      const pan = .85 - 1.55 * smooth(18, 108, t);
      const sweep = (1 - lock) * (scan * 1.6 - .8) - .67 * lock;
      const engine = 54 + 7 * pan + .7 * Math.sin(t * .42);
      level(0, 92 + 155 * shadow, .091 + .14 * shadow, pan);
      level(1, engine, .012 * shadow, pan - .2);
      level(2, engine * 1.019, .009 * shadow, pan + .2);
      level(3, 172 + sweep * 31 - 37 * lock, .005 * beam, sweep);
    } else if (kind === 'gravity') {
      const { lift, crash, mist } = event;
      const impact = smooth(55.1, 55.65, t) * (1 - smooth(55.7, 58.9, t));
      const air = 1 - smooth(44, 51, t);
      level(0, 180 + 2360 * mist, .24 * crash + .11 * mist, .3 - .46 * mist, .14);
      level(1, 94 - 53 * crash, .027 * impact, .08, .09);
      level(2, 148 + 90 * lift, .0043 * lift * air, -.46);
      level(3, 150 + 92 * lift, .0031 * lift * air, .42);
    } else if (kind === 'abyss') {
      const { ebb, knock, rise, surge } = event;
      level(0, 140 + 425 * knock + 1850 * surge, .066 * ebb + .23 * surge + .2 * knock, .2, .09);
      level(1, 42 + 41 * knock, .034 * knock + .006 * rise, .1, .047);
      level(2, 86 - 11 * rise + 25 * knock, .017 * knock + .008 * rise, -.26, .08);
      level(3, 129 - 16 * rise + 33 * knock, .008 * knock + .005 * rise, .42, .09);
    } else if (kind === 'roche') {
      const { tide, boom, pan } = event;
      level(0, 210 + 1190 * boom + 540 * tide, .21 * tide + .26 * boom, pan, .073);
      level(1, 47 + 35 * boom, .032 * boom + .004 * tide, pan, .06);
      level(2, 94 + 17 * boom, .013 * boom, pan, .085);
      level(3, 151 - 24 * tide, .004 * tide + .006 * boom, -.4 * pan);
    } else {
      const { still, iris, near } = event;
      const beat = (.5 + .5 * Math.sin(t * 1.93)) ** 7;
      const tone = 66 - near * 17;
      level(0, 140, .071 * still * (1 - near));
      level(1, tone, .009 * iris, -.26);
      level(2, tone * 1.011, .008 * iris, .26);
      level(3, 2.01 * tone, .006 * beat * iris);
    }
  }
  return { update, release };
}
