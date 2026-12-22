import { anomalyAt, applyLocalWeather } from '../../world/anomalies.js?v=reverie-4';
import { smooth, projectSun } from '../../world/time.js?v=reverie-27';
import { cabinLayout } from '../camp.js?v=reverie-31';
import { createGaze } from './observer.js?v=reverie-4';
import { recursionPose } from './recursion.js?v=reverie-1';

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
      const aspect = width / height;
      const yaw = world.galaxyAngle * motion + world.cosmos[0];
      world.scar = [.153 * Math.cos(1 + yaw) * Math.min(1, aspect), .46 + .158 * Math.sin(1 + yaw),
        Math.min(.038, .053 * aspect), world.memory.scar];
      if (current?.kind === 'observer' && current.start !== world.dream?.start) eye.reset();
      current = event;
      pauseOrb((event?.kind === 'observer' && event.still > .81) || event?.hold > .98);
      if (!event) return;
      const { kind, t, strength, seed } = event;
      event.start = world.dream.start;
      world.anomaly = event;
      applyLocalWeather(world, event);
      world.lightning *= 1 - strength;
      world.rainbow *= 1 - strength;
      world.aurora *= 1 - strength;
      world.wonder[1] *= 1 - strength;
      if (event.rain !== undefined) {
        world.fog *= 1 - strength;
        world.climate[0] *= 1 - strength;
        world.climate[3] *= 1 - strength;
        world.moonlight *= 1 - strength;
      }
      if (kind === 'lastlight') {
        const x = (seed - .5) * .31 * Math.min(1, aspect);
        event.uniform = [9, event.front, event.returnLight, event.first];
        event.pose = [x, .61, strength, event.dark];
        world.houseLight *= 1 - event.dark;
        world.starLight *= 1 - event.dark;
      } else if (kind === 'harvest') {
        const scale = Math.min(.33, .381 * aspect);
        event.pose = [world.scar[0], world.scar[1], scale, event.close];
        event.uniform = [10, event.lattice, event.aperture, event.fleet];
        event.gaze = [event.seal, strength];
        world.starLight *= 1 - Math.max(.91 * event.lattice, event.fleet);
      } else if (kind === 'recursion') {
        event.uniform = [11, event.fold, event.flash * motion, event.dark];
        event.pose = recursionPose(event, aspect, motion);
        world.starLight *= 1 - event.fold;
        world.lightning += event.flash * motion * .65;
        world.wetness = Math.max(world.wetness, event.rain);
        world.houseLight *= 1 - event.dark;
      } else if (kind === 'perihelion') {
        const sun = projectSun(world, aspect);
        const x = (sun[0] - .5) * aspect;
        const rise = smooth(14, 65, t);
        const emerge = .065 + .44 * rise;
        const angle = (.19 - .24 * rise + .057 * (seed - .5)) * Math.min(1, aspect);
        const radius = .00584 + (.239 + .205 * Math.min(aspect, 1.55)) * event.size;
        event.pose = [x + (angle - x) * event.light, sun[1] + (emerge - sun[1]) * event.light, radius, seed];
        event.position = .5 + event.pose[0] / aspect;
        event.uniform = [12, event.light, event.heat, event.steam];
        event.gaze = [event.flare, motion];
        world.starLight *= 1 - event.light;
        world.houseLight *= 1 - event.size;
        world.wetness *= 1 - event.heat;
        world.daylight += (1 - world.daylight) * event.size;
      } else if (kind === 'anchor') {
        const size = Math.min(1, .48 + .47 * aspect);
        const lean = (.16 + .15 * seed) * Math.min(1, aspect);
        const x = (.09 + .07 * seed) * Math.min(1, aspect) ** 2 + .009 * Math.sin(t * .22) * motion;
        event.pose = [x, lean, size, event.travel];
        event.uniform = [6, strength, event.pull, event.shock * motion];
        event.gaze = [event.strain, event.clang];
        world.starLight *= 1 - strength;
        world.coverage *= 1 - strength * .52;
        world.fog *= 1 - strength * .8;
        world.wetness = Math.max(world.wetness, event.pull);
      } else if (kind === 'pelagos') {
        const cabin = cabinLayout(width, height);
        const scale = Math.min(1.2, .54 + aspect * .39);
        // The screw trails behind the ship. The inspection light is
        // bolted to a boss on the hull, just forward of the shaft.
        const x = (77 - t) * (.015 * aspect + .009)
          + (1 - smooth(12, 49, t)) * (1.13 + .98 * aspect)
          - smooth(84, 104, t) * (.29 * aspect + .28);
        const y = .59 + (seed - .5) * .08 - x * .105;
        const scan = 1.1 - .91 * smooth(51, 71, t) - .48 * smooth(77, 85, t);
        const target = scan * width * (1 - event.lock) + cabin.x * event.lock;
        event.focus = [width / 2 + height * (x - .32 * scale), height * (1 - y + .019 * scale),
          target, cabin.y - cabin.width * .29];
        event.pose = [x, y, scale, (target - width / 2) / height];
        event.uniform = [7, event.deep, event.screw, event.beam];
        event.gaze = [event.lock, motion];
        world.starLight *= 1 - event.deep;
        world.fog *= 1 - event.deep;
        world.coverage *= 1 - event.deep;
        world.rain *= 1 - event.deep;
      } else if (kind === 'bell') {
        event.local = world.seconds - world.dream.start;
        event.uniform = [8, strength, event.stroke, event.stroke === 3 ? event.local - 48 : event.age];
        event.pose = [(seed - .5) * .13 * aspect, .579, event.hold, event.toll * motion];
        world.coverage *= 1 - .95 * strength;
        world.fog *= 1 - strength;
        world.rain *= 1 - strength;
        world.moonlight *= 1 - .92 * strength;
      } else if (kind === 'transit') {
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
      } else if (kind === 'abyss') {
        // Tilt down towards the sound. Share the projected lip with the
        // sea shader, the wreck and the silhouette rising through the spray.
        const tilt = .49 * smooth(4, 30, t) * (1 - smooth(76, 95, t)) * (.80 + .20 * motion);
        const rx = Math.min(.43 * aspect, .87);
        const ry = Math.min(.233, rx * .46 + .062) * (.83 + .17 * motion);
        event.pose = [tilt, rx, ry, .085 + tilt * .48];
        event.uniform = [4, event.ebb, event.shaft, event.knock * motion];
        event.gaze = [event.rise, event.surge];
        world.starLight *= 1 - strength;
        world.rain *= 1 - strength;
        world.wetness = Math.max(world.wetness, event.surge);
      } else if (kind === 'roche') {
        const { approach, stress, light, fracture, spread, flash } = event;
        const radius = (.36 + .094 * Math.min(1.6, aspect)) * approach;
        const angle = .21 + seed * .22;
        const travel = -.28 * aspect * (1 - approach) + radius * spread * spread * 1.5;
        event.pose = [travel, .65 + travel * Math.sin(angle) * .65, radius, stress];
        event.gaze = [angle, flash * motion];
        event.position = .5 + travel / aspect;
        event.uniform = [5, light, fracture, spread];
        world.starLight *= 1 - .97 * light * approach;
        world.coverage *= 1 - light * .84;
        world.fog *= 1 - light * .86;
        world.rain *= 1 - light;
        world.wetness = Math.max(world.wetness, event.tide);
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
  if (event?.kind === 'lastlight') {
    const u = x / w, v = 1 - y / h;
    const d = .64 * u + .36 * v + .043 * Math.sin(6 * u + v * 3) - 1.12 + event.front * 1.33;
    return (1 - smooth(-.09, -.014, d)) + smooth(.43, .87, event.returnLight);
  }
  if (event?.kind === 'roche' && event.spread < .42) {
    const [cx, cy, size, stress] = event.pose;
    const dx = ((x - w * .5) / h - cx) / size, dy = (1 - y / h - cy) / size;
    const angle = event.gaze[0], c = Math.cos(angle), s = Math.sin(angle);
    const stretch = 1 + stress * .39;
    const r = Math.hypot((dx * c + dy * s) / stretch, (dy * c - dx * s) * Math.sqrt(stretch));
    return 1 - event.light * (1 - smooth(.02, .42, event.spread)) * (1 - smooth(1, 1.13, r));
  }
  if (event?.kind !== 'observer') return 1;
  const [cx, cy, size] = event.pose;
  const r = Math.hypot((x - w * .5) / h - cx, 1 - y / h - cy) / size;
  return 1 - event.disc * (1 - smooth(.96, prominent ? 1.05 : 1.23, r));
}
