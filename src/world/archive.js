import { basin, STEPS, mix } from './basin.js?v=reverie-5';
import { evolve } from './traces.js?v=reverie-5';
import { flank } from '../scene/dreams/ridge.js?v=reverie-9';

// A single strip is shared by the sky pass, its reflection and the sea.
// RG hold the two evolved currents, B the sand, A the old basalt profile.
function strip(night, rule) {
  const count = 128;
  const data = new Uint8ClampedArray(count * 4);
  const dusk = night * STEPS - STEPS / 2;
  let contact = dusk;
  while (contact > dusk - 8 * STEPS && basin.weather(contact).ridge < .99) contact--;
  const bed = basin.atStep(contact);
  const sand = basin.atStep(dusk).a.sand;
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1);
    const x = u * (sand.length - 1), j = Math.min(Math.floor(x), sand.length - 2);
    data[4 * i] = 127.5 * (1 + rule.curve(u));
    data[4 * i + 1] = 127.5 * (1 + rule.branch(u));
    data[4 * i + 2] = 127.5 + 310 * mix(sand[j], sand[j + 1], x - j);
    data[4 * i + 3] = -flank(-182 + 342 * u, bed) * 4;
  }
  return new Uint8Array(data.buffer);
}

export function bakeNight(night) {
  const rule = evolve(night);
  return { night, pixels: strip(night, rule), curl: rule.curl, hue: rule.hue, angle: rule.angle };
}
