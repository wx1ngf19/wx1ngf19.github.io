const clamp = x => Math.max(-1, Math.min(1, x));
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function seeded(index, salt) {
  let n = Math.imul(index ^ salt, 0x45d9f3b);
  n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}

function overlap(distance, sun, moon) {
  if (distance >= sun + moon) return 0;
  if (distance <= moon - sun) return 1;
  const d2 = distance * distance, s2 = sun * sun, m2 = moon * moon;
  const a = Math.acos(clamp((d2 + s2 - m2) / (2 * distance * sun)));
  const b = Math.acos(clamp((d2 + m2 - s2) / (2 * distance * moon)));
  const lens = Math.sqrt(Math.max(0, (-distance + sun + moon) * (distance + sun - moon)
    * (distance - sun + moon) * (distance + sun + moon)));
  return Math.max(0, Math.min(1, (s2 * a + m2 * b - lens * .5) / (Math.PI * s2)));
}

// A deliberately compressed fictional orbit: occasional new-moon transits
// occur around local noon. Circle overlap drives light, rather than a timer fade.
export function solarEncounter(days, daySeconds) {
  const orbit = Math.round((days - .5) / 12);
  const center = orbit * 12 + .5 + (seeded(orbit, 85139) - .5) * .085;
  const age = (days - center) * daySeconds;
  const x = age * .00052 + age ** 3 * .00000012;
  const y = .00022 + seeded(orbit, 97213) * .00024;
  const radius = .0132;
  const eligible = seeded(orbit, 43117) > .72;
  const obscuration = eligible && Math.abs(age) < 40 ? overlap(Math.hypot(x, y), .011, radius) : 0;
  const totality = smooth(.992, 1, obscuration);
  return { center, offset: [x, y], radius, obscuration, totality,
    light: 1 - .90 * obscuration ** 3, orbit };
}

export function sunsetFlash(days, altitude, coverage, fog) {
  const day = Math.floor(days);
  if (days - day < .5 || seeded(day, 71393) < .79) return 0;
  return Math.exp(-(((altitude + .0135) / .007) ** 2))
    * (1 - smooth(.14, .43, coverage)) * (1 - smooth(.04, .24, fog));
}
