import { smooth } from './time.js?v=reverie-24';

// All cues follow the event's age, including when a tab joins halfway through.
// The audio mix and the landscape sample these same envelopes independently.
export function anomalyAt(dream) {
  if (!dream) return null;
  const { kind, age: t, strength, seed } = dream;
  const span = (a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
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
  return null;
}
