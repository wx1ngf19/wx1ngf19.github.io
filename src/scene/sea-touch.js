import { shoreGeometry } from './geometry/shore.js?v=reverie-8';

const TAU = Math.PI * 2;
const clamp = x => Math.max(0, Math.min(1, x));
function seeded(index, salt) {
  let n = Math.imul(index ^ salt, 0x45d9f3b);
  n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}

export function createSeaTouch() {
  const motes = [];
  let sequence = 0, last = null;
  const waterAt = (x, y, width, height) => x >= 0 && x <= width
    && y >= height * .795 + 3 && y < height
    && y < shoreGeometry(width, height).groundAt(x) - 3;

  function clear() {
    motes.length = 0;
    last = null;
  }

  function add(x, y, time, world, width, height) {
    if (![x, y, time, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return;
    if (!(world?.seaGlow > .07) || !(world.night > .7) || !waterAt(x, y, width, height)) return;
    if (last && time < last.time) clear();
    if (last && (time - last.time < .10 ||
      (time - last.time < 1.85 && Math.hypot(x - last.x, y - last.y) < 8))) return;
    last = { x, y, time };
    const scale = Math.max(.58, Math.min(1, Math.min(width, height) / 600));
    const wind = Number.isFinite(world.wind) ? world.wind : .3;
    const direction = Number.isFinite(world.gust?.[0]) ? world.gust[0] : .2;
    for (let index = 0; index < 6; index += 1) {
      const id = sequence++;
      const angle = seeded(id, 8513) * TAU;
      const speed = (5 + seeded(id, 7139) * 13) * scale;
      motes.push({ x: x / width, y: y / height, time,
        life: 1.25 + seeded(id, 11997) * .60,
        vx: Math.cos(angle) * speed + Math.sin(direction) * wind * 4,
        vy: Math.sin(angle) * speed * .32,
        radius: (.65 + seeded(id, 64997) * .65) * scale,
        phase: seeded(id, 52913) * TAU });
    }
    if (motes.length > 40) motes.splice(0, motes.length - 40);
  }

  function draw(ctx, width, height, time, world, motion) {
    if (![width, height, time, motion].every(Number.isFinite) || width <= 0 || height <= 0) return;
    if (motion <= .5 || !(world?.seaGlow > .07) || !(world.night > .7)) {
      clear();
      return;
    }
    for (let index = motes.length - 1; index >= 0; index -= 1) {
      const age = time - motes[index].time;
      if (age < 0 || age >= motes[index].life) motes.splice(index, 1);
    }
    if (!motes.length) return;
    const strength = (.32 + Math.sqrt(clamp(world.seaGlow)) * .68) * clamp((world.night - .65) / .25);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const mote of motes) {
      const age = time - mote.time;
      const x = mote.x * width + mote.vx * age + Math.sin(age * 2.8 + mote.phase) * age * .7;
      const y = mote.y * height + mote.vy * age + Math.sin(age * 3.2 + mote.phase) * age * .35;
      if (!waterAt(x, y, width, height)) continue;
      const fade = (1 - Math.exp(-age * 18)) * (1 - age / mote.life) ** 1.4;
      const alpha = strength * fade;
      const radius = mote.radius * (.80 + age * .16);
      ctx.fillStyle = `rgba(25, 112, 153, ${alpha * .11})`;
      ctx.beginPath();
      ctx.arc(x, y, radius * 2.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = `rgba(76, 177, 211, ${alpha * .42})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  return { add, draw, clear };
}
