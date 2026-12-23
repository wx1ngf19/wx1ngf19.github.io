// Frame timing, not the user agent, controls cost. The first few frames
// protect input latency. Recover more slowly than we shed work.
export function createQuality() {
  const small = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 2;
  const levels = [
    { pixels: 195000, detail: .35, reflection: .55, dpr: 1 },
    { pixels: 360000, detail: .56, reflection: .40, dpr: 1.25 },
    { pixels: 590000, detail: .74, reflection: .32, dpr: 1.5 },
    { pixels: 800000, detail: .88, reflection: .27, dpr: 1.75 },
    { pixels: 1150000, detail: 1, reflection: .25, dpr: 2 },
  ];
  let level = small ? 0 : 1;
  let count = 0, elapsed = 0, stable = 0;
  return {
    get settings() { return levels[level]; },
    observe(delta) {
      if (delta <= 0 || delta > 1000) return false;
      count++;
      elapsed += delta;
      if (count < 18 && elapsed < 950) return false;
      const average = elapsed / count;
      count = elapsed = 0;
      const before = level;
      if (average > 48) {
        level = Math.max(0, level - 1);
        stable = 0;
      } else if (average < 38) {
        if (++stable >= (level < 2 ? 1 : 2)) {
          level = Math.min(small ? 3 : 4, level + 1);
          stable = 0;
        }
      } else stable = 0;
      return before !== level;
    },
  };
}
