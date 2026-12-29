import { SEA_LEVEL, smooth } from '../world/time.js?v=reverie-27';
import { makeCanvas } from './canvas.js';

// Project sunlight onto the two tangent vectors of the panorama at the
// moon. The clock sets the illuminated fraction, the sky sets its tilt.
export function lunarLight(world, aspect) {
  const [mx, my, phase] = world.moon;
  const [right, forward, up, focal] = world.solarView;
  const x = (mx - .5) * aspect, y = my - SEA_LEVEL, k = 2 * focal;
  const d = 2 * (x * right + y * up + k * forward) / (k * k + x * x + y * y);
  const dx = right - x * d, dy = up - y * d;
  const scale = Math.abs(Math.sin(phase)) / Math.max(.00001, Math.hypot(dx, dy));
  return [dx * scale, dy * scale, -Math.cos(phase)];
}

// Retain a small, stable albedo map even when the full sky drops to a
// lower resolution. Only the disc is composited at foreground resolution.
const size = 64;
let surface;
function makeDisc() {
  const canvas = makeCanvas();
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  const relief = [];
  for (let i = 0; i < size * size; i++) {
    const x = (i % size + .5) * 2 / size - 1;
    const y = 1 - (Math.floor(i / size) + .5) * 2 / size;
    const r = x * x + y * y;
    if (r >= 1) continue;
    const grain = Math.sin(29 * x + 4 * Math.cos(y * 17)) * Math.sin(33 * y - 8 * x);
    const basin = (u, v, a, b) => Math.exp(-(((x-u)/a) ** 2 + ((y-v)/b) ** 2));
    const sea = basin(-.32,.32,.41,.35) + basin(-.56,-.13,.28,.33)
      + basin(.36,.14,.29,.24) + basin(.28,.47,.21,.19) + basin(.7,.26,.15,.15);
    const tone = 1 - .23 * sea + .064 * grain + .05 * Math.sin(13 * x - 7 * y + grain);
    relief.push([i * 4, x, y, Math.sqrt(1 - r), tone]);
    image.data[i * 4 + 3] = 255 * (1 - smooth(.90, 1, r));
  }
  return { canvas, ctx, image, relief };
}

export function drawMoon(ctx, width, height, world, scene) {
  const [u, v] = world.moon;
  // Leave occultations, severe refraction and the mountain mask in WebGL.
  if (world.anomaly || scene.fold || scene.crossing || world.rings.uniform[0] > .001) return;
  const clear = smooth(.3, .96, world.moonThrough) * (1 - smooth(.09, .48, world.fog));
  const opacity = clear * smooth(SEA_LEVEL + .055, SEA_LEVEL + .11, v) * world.night;
  if (opacity < .015) return;
  surface ??= makeDisc();
  const [a,b,c] = world.lunarLight;
  const { canvas, ctx: paint, relief, image } = surface;
  const stamp = Math.round(a * 120) + 256 * Math.round(b * 120) + 65536 * Math.round(c * 120);
  if (stamp !== surface.stamp) {
    const pixels = image.data;
    const earth = 11 + 13 * (1 - c);
    for (const [i, x, y, z, tone] of relief) {
      const n = x*a + y*b + z*c;
      const sun = smooth(-.038, .075, n) * (83 + 123 * Math.sqrt(Math.max(0, n)));
      const light = tone * (earth + sun);
      pixels[i] = light;
      pixels[i+1] = light + 6;
      pixels[i+2] = light * .91 + 14;
    }
    paint.putImageData(image, 0, 0);
    surface.stamp = stamp;
  }
  const r = height * .01;
  ctx.save();
  ctx.globalAlpha = opacity * .90;
  ctx.drawImage(canvas, u * width - r, (1 - v) * height - r, 2 * r, 2 * r);
  ctx.restore();
}
