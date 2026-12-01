const clamp = x => Math.max(0, Math.min(1, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mod = (x, n) => ((x % n) + n) % n;
function seeded(index, salt) {
  let n = Math.imul(index ^ salt, 0x45d9f3b);
  n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}

// One crossing takes several shared days. The hidden interval between voyages
// is long enough for the next vessel to enter from a different distant bearing.
export function voyageAt(seconds, daySeconds = 320) {
  const period = daySeconds * 10.8;
  const episode = Math.floor(seconds / period);
  const elapsed = mod(seconds, period) - daySeconds * (.68 + seeded(episode, 47119) * .34);
  const duration = daySeconds * (5.9 + seeded(episode, 12617) * .45);
  const progress = clamp(elapsed / duration);
  const direction = seeded(episode, 37139) > .5 ? 1 : -1;
  const distance = Math.sin(progress * Math.PI) ** 1.8;
  const active = elapsed >= 0 && elapsed < duration;
  const fade = smooth(.012, .065, progress) * (1 - smooth(.935, .988, progress));
  return {
    episode, elapsed, duration, progress, direction, active,
    x: direction > 0 ? -.10 + progress * 1.20 : 1.10 - progress * 1.20,
    depth: .006 + distance * (.027 + seeded(episode, 95401) * .006),
    approach: distance,
    fade: active ? fade : 0,
    speed: direction * 1.20 / duration,
    phase: seeded(episode, 62131) * Math.PI * 2,
  };
}
