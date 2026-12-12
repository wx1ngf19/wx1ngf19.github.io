import { sampleWind, smooth } from './time.js?v=reverie-23';

// Arrival can stay high for over a minute. Cloud and moisture close the
// distance while it holds, then the first local drops bring the front ashore.
// The shader and the listener use the same position, measured from mid-frame.
export function rainFront(world) {
  const { arrival = 0, peak = 0, clearing = 0, drip = 0 } = world.weatherStory ?? {};
  const rain = world.rain ?? 0;
  const veil = world.dream?.kind === 'rift' ? 1 - world.dream.strength : 1;
  const strength = Math.max(arrival, peak, smooth(0, .06, rain), clearing * drip * .38) * veil;
  if (strength < .001) return [0, 0, 0, 0];
  const air = smooth(.23, .69, world.coverage ?? 0) * smooth(.53, .73, world.humidity ?? 0);
  const contact = smooth(.001, .105, rain);
  const reach = (.55 * air + .45 * contact) * (1 - .24 * clearing);
  const source = (world.climate?.[1] ?? .5) - .5;
  const incoming = source * (1 - smooth(.22, .92, reach));
  const trailing = .075 * Math.cos(world.gust?.[0] ?? 0) - source * 1.10;
  const passing = Math.max(clearing, (1 - arrival) * peak * .22);
  const center = incoming + (trailing - incoming) * passing;
  return [strength, reach, center, sampleWind(world, .5 + center, .80)];
}

// Small irregular impacts, reconstructed from the clock so the first taps
// heard from the cabin coincide with the specks breaking on its roof.
export const TAP_INTERVAL = .34;
const random = n => {
  const v = Math.sin(n * 79.13 + 8.7) * 12791.389;
  return v - Math.floor(v);
};
export function roofTap(slot, rain) {
  const onset = smooth(.0001, .009, rain);
  if (onset < .01 || random(slot) > onset * (.42 + .52 * smooth(0, .28, rain))) return null;
  const distance = .06 + .86 * random(slot + 47);
  return {
    time: (slot + .15 + .70 * random(slot + 113)) * TAP_INTERVAL,
    // Narrow the far end of the patch to keep it clear of the chimney.
    slope: (.10 + .78 * random(slot + 19)) * (1 - .87 * distance),
    distance,
    strength: onset * (.62 + .38 * random(slot + 61)),
  };
}
