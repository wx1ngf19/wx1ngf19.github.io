const TAU = 2 * Math.PI;
function random(i) {
  const v = Math.sin(i * 71.313 + 8.21) * 31554.51;
  return v - Math.floor(v);
}

// Leaves and splinters lift from the actual bank. A few branches stranded by
// the breaking wave remain accessible to the shared clock on later visits.
export function drawDebris(ctx, terrain, world, motion) {
  const event = world.anomaly;
  const fallen = world.memory.flotsam;
  ctx.save();
  if (fallen) {
    ctx.globalAlpha *= fallen;
    for (let i = 0; i < 27; i++) {
      const x = 277 + random(i + 5) * 333;
      const y = terrain.groundAt(x) + 14 + 25 * random(i + 11);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(.3 + .46 * Math.sin(i * 5.4));
      const length = 4 + random(i + 1) ** 6 * 36;
      ctx.lineWidth = 1.15 + length * .092;
      for (const [ink, offset] of [['#0a1819ab', 2.1], ['#866f50', 0], ['#b8a580', -1]]) {
        ctx.strokeStyle = ink;
        if (offset === -1) ctx.lineWidth *= .32;
        ctx.beginPath();
        ctx.moveTo(-length * .43, offset); ctx.lineTo(0, offset - 1);
        ctx.lineTo(length * .57, offset);
        if (length > 19) {
          ctx.moveTo(0, offset - 1); ctx.lineTo(7, offset - 6);
          ctx.lineTo(12, offset - 7);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  if (event?.kind === 'gravity' && motion > .5 && event.t > 4 && event.t < 56) {
    for (let i = 0; i < 107; i++) {
      const x = 245 + random(i) * 397;
      const y = terrain.groundAt(x) + 8 + random(i + 1) * 38;
      const t = event.t;
      const u = Math.max(0, Math.min(1, (t - 4 - random(i + 12) * 16) / 19));
      const fall = Math.max(0, (t - 51.3) / (2.9 + random(i + 18)));
      const air = u * u * (3 - 2 * u) * Math.max(0, 1 - fall * fall);
      if (air < .001) continue;
      const height = 53 + 415 * random(i + 31);
      const size = .7 + random(i + 2) ** 3 * 4;
      ctx.save();
      ctx.translate(x + (115 + Math.sin(t * .30 + i) * 51) * air, y - height * air);
      ctx.rotate(air * (i % 5 - 2) + t * .38);
      ctx.globalAlpha = .87 * Math.min(1, air * 12);
      ctx.fillStyle = i % 3 === 0 ? '#b18a4c' : '#374331';
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * (.18 + .34 * Math.abs(Math.sin(t + i))), 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}
