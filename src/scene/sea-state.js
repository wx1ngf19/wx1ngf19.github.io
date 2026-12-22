import { SEA_LEVEL, sampleWind, smooth } from '../world/time.js?v=reverie-26';

const TAU = Math.PI * 2;

// Weather adds long-lived swell, including a tail after a squall has passed.
// Wind changes amplitudes, never elapsed time. Wrapping each phase separately
// keeps the GPU precise even months after the shared clock started.
export function seaForcing(world) {
  const { arrival = 0, peak = 0, clearing = 0 } = world.weatherStory ?? {};
  const t = world.seconds ?? 0;
  const offshore = world.coast?.swell ?? 0;
  const swell = .055 + .42 * offshore + ((world.gust?.[1] ?? .8) - .6) * .21
    + .86 * (world.anomaly?.tide ?? world.anomaly?.surge ?? 0)
    + .095 * arrival + .17 * peak + .15 * clearing + .13 * (world.rain ?? 0);
  return [swell, (.98 * t + .32 * Math.sin(t * .14)) % TAU,
    (1.61 * t + .21 * Math.sin(t * .26)) % TAU, (2.73 * t) % TAU];
}

// The same projected wave field as ocean.js, sampled at a fixed water-plane
// position in CSS pixels. Positive height rises towards the sky. The main
// front moves shoreward, the shorter wave crosses it at a different angle.
export function sampleSea(world, x, y, width, height, motion = 1) {
  const depth = Math.max(0, y / height + SEA_LEVEL - 1);
  const u = (x - .5 * width) / height * 2.3 / (depth + .13);
  const v = .96 / (depth + .047);
  const wind = sampleWind(world, x / width, y / height);
  const [swell, long, short] = seaForcing(world);
  const energy = Math.min(1, swell + .97 * wind) * (.38 + .62 * motion);
  const heading = Math.sin(world.gust?.[0] ?? 0);
  const bend = Math.sin(u * .91 + v * .31 + .72 * (world.waves?.[0] ?? 0))
    + .46 * Math.sin(u * 1.83 - v * .39 + (world.waves?.[3] ?? 1));
  const phase = v * 3.14 + u * (.47 + .41 * heading) + bend + long;
  const cross = v * 5.41 - u * (1.5 - .44 * heading) - .81 * bend + short;
  const a = Math.sin(phase), b = Math.sin(cross);
  const da = Math.cos(phase), db = Math.cos(cross);
  const amplitude = .18 + .82 * energy;
  return {
    energy, wind, phase, cross,
    height: amplitude * (.69 * a + .31 * b),
    slope: amplitude * (.7 * da - .3 * db),
    crest: energy * smooth(.49, .97, .84 * a + .16 * b),
    surge: energy * smooth(.26, .91, .8 * Math.sin(phase - .75) + .2 * Math.sin(cross - 1.1)),
  };
}
