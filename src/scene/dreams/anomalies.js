import { anomalyAt } from '../../world/anomalies.js?v=reverie-1';
import { smooth } from '../../world/time.js?v=reverie-24';
import { cabinLayout } from '../camp.js?v=reverie-28';
import { createGaze } from './observer.js?v=reverie-1';

export function createAnomalies(root) {
  const eye = createGaze();
  let current = null;
  function pauseOrb(value) {
    if (value !== root.hasAttribute('data-observed')) root.toggleAttribute('data-observed', value);
  }
  return {
    clear() { current = null; eye.reset(); pauseOrb(false); },
    point(x, y) {
      if (current?.kind === 'observer') eye.point(current.t, x, y);
    },
    prepare(world, width, height, motion) {
      const event = anomalyAt(world.dream);
      if (current?.kind === 'observer' && current.start !== world.dream?.start) eye.reset();
      current = event;
      pauseOrb(event?.kind === 'observer' && event.still > .81);
      if (!event) return;
      const { kind, t, strength, seed } = event;
      const aspect = width / height;
      event.start = world.dream.start;
      world.anomaly = event;
      world.wind = Math.min(1, world.wind * event.wind);
      world.gust[3] *= event.wind;
      world.lightning *= 1 - strength;
      world.rainbow *= 1 - strength;
      world.aurora *= 1 - strength;
      world.wonder[1] *= 1 - strength;
      if (kind === 'transit') {
        const cabin = cabinLayout(width, height);
        const origin = (.625 + (77 - t) * .010 * (.78 + .22 * motion)) * width;
        const target = event.scan * width * (1 - event.lock) + cabin.x * event.lock;
        const aim = cabin.y - cabin.width * .27;
        const ascent = .78 * smooth(94, 122, t);
        event.focus = [origin, (.27 + .051 * seed - ascent) * height, target, aim];
        event.uniform = [1, event.shadow, event.beam, strength];
        event.pose = [(origin - width / 2) / height, 1 - event.focus[1] / height, (target - width / 2) / height, 0];
      } else if (kind === 'observer') {
        const { cx, cy, radius, gaze } = eye.pose(event, aspect, motion);
        event.pose = [cx, cy, radius, event.near];
        event.gaze = gaze;
        event.uniform = [2, event.disc, event.iris, event.still];
        world.coverage *= 1 - .8 * event.disc;
        world.fog *= 1 - .9 * event.disc;
        world.rain *= 1 - event.disc;
        world.houseLight *= 1 - .97 * event.near * event.still;
      } else {
        event.lift *= .66 + .34 * motion;
        event.uniform = [3, event.lift, event.crash * (.5 + .5 * motion), event.mist];
        world.rain *= 1 - smooth(5, 17, t) * (1 - smooth(56, 69, t));
        world.wetness = Math.max(world.wetness, event.mist);
      }
    },
  };
}

// The canvas stars have to disappear over the same disc that occludes
// the WebGL moon. Bright stars survive a little longer at the limb.
export function stellarMask(event, x, y, w, h, prominent) {
  if (event?.kind !== 'observer') return 1;
  const [cx, cy, size] = event.pose;
  const r = Math.hypot((x - w * .5) / h - cx, 1 - y / h - cy) / size;
  return 1 - event.disc * (1 - smooth(.96, prominent ? 1.05 : 1.23, r));
}
