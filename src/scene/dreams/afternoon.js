// Coordinates belong to the same fitted clearing as the cabin and hearth.
const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
function smooth(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function afternoon(cabin, dream) {
  const fold = smooth(.48, .8, dream.progress);
  const paneX = cabin.x - 19 * cabin.scale;
  const paneY = cabin.y - 15 * cabin.scale;
  return {
    paneX, paneY, fold,
    x: mix(cabin.x + 67 + dream.seed * 16, paneX, fold),
    y: cabin.y + 45 - fold * 12,
    radius: 125 - 114 * fold,
  };
}

function sunlight(ctx, x, y, radius, opacity, stretch = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, stretch);
  ctx.globalAlpha *= opacity;
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  light.addColorStop(0, '#ffed92');
  light.addColorStop(.38, 'rgba(255,191,65,.66)');
  light.addColorStop(1, 'rgba(237,115,19,0)');
  ctx.fillStyle = light;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();
}

// The ground clip is already active. Fixed stems catch and lose the light as
// its edge passes them, so the grass never slides across the clearing.
export function drawAfternoonGround(ctx, cabin, dream) {
  const { x, y, radius, fold } = afternoon(cabin, dream);
  const light = dream.strength * (1 - smooth(.7, .8, dream.progress));
  if (light < .001) return;
  ctx.save();
  ctx.globalAlpha *= light;
  ctx.globalCompositeOperation = 'screen';
  sunlight(ctx, x, y, radius * 1.25, .36, .31);
  for (let i = 0; i < 9; i++) {
    const dx = Math.sin(i * 2.4 + .3) * radius * .59;
    const dy = Math.cos(i * 1.7) * radius * .075 - dx * .04;
    const drift = Math.sin(dream.age * .4 + i) * 3;
    sunlight(ctx, x + dx + drift, y + dy, radius * (.22 + (i % 4) * .06), .28, .23);
  }
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 87; i++) {
    const gx = cabin.x - 45 + i * 2.65 + 6 * Math.sin(i * 2.6);
    const gy = cabin.y + 20 + (i * .618034 % 1) * 50 + Math.cos(i * 3.71) * 4;
    const distance = Math.hypot(gx - x, (gy - y) * 3.6) / radius;
    if (distance >= 1) continue;
    const sway = Math.sin(dream.age * 1.5 - gx * .03) * 1.8;
    const height = 3 + (i * .73205 % 1) ** 2 * 11;
    const tip = gx + sway + Math.cos(i * 4.2) * 4;
    ctx.globalAlpha = light * (1 - smooth(.21, 1, distance)) * (1 - fold);
    ctx.fillStyle = i % 4 ? '#575b2d' : '#848849';
    ctx.beginPath();
    ctx.moveTo(gx - 1, gy);
    ctx.quadraticCurveTo(gx - 1, gy - height * .6, tip, gy - height);
    ctx.quadraticCurveTo(gx + 1, gy - height * .45, gx + 1, gy);
    ctx.quadraticCurveTo(gx + 2, gy - height * .5, gx + sway + 5, gy - height * .54);
    ctx.lineTo(gx + 2, gy);
    ctx.fill();
    ctx.lineWidth = .85;
    ctx.strokeStyle = i % 3 ? '#eee98d' : '#c4c76a';
    ctx.beginPath();
    ctx.moveTo(gx, gy - height * .28);
    ctx.quadraticCurveTo(gx, gy - height * .65, tip, gy - height);
    ctx.stroke();
    if (height > 9 && i % 2 === 0) {
      ctx.fillStyle = '#fff0af';
      ctx.beginPath();
      ctx.ellipse(tip, gy - height, 1, 2.45, (tip - gx) * .13, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

function butterfly(ctx, x, y, age, wings) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(age * .72) * .39);
  sunlight(ctx, 0, 0, 19, .52 - wings * .28);
  const beat = .61 + Math.sin(age * 15.2 + Math.sin(age * 2)) * .39;
  if (wings > .01) {
    ctx.save();
    ctx.globalAlpha *= wings;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side * (.18 + .82 * beat), 1);
      ctx.fillStyle = '#fff9d7';
      ctx.beginPath();
      ctx.moveTo(0, 1);
      ctx.bezierCurveTo(1, -6, 11, -12, 10, -6);
      ctx.quadraticCurveTo(9.5, -.5, 5, 0);
      ctx.bezierCurveTo(10, 3, 4, 8, 0, 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.fillStyle = '#fff8bd';
  ctx.beginPath();
  ctx.ellipse(0, 0, 2 - 1.3 * wings, 2.1 + wings, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawAfternoonFlight(ctx, cabin, dream) {
  if (dream.strength < .001 || dream.progress >= .91) return;
  const { x, y, radius, fold, paneX, paneY } = afternoon(cabin, dream);
  const { progress, age, seed, strength } = dream;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha *= strength;
  sunlight(ctx, x, y - 27, radius * .88, .16 * (1 - fold), .67);
  for (let i = 0; i < 36; i++) {
    const phase = i * 2.4 + seed * TAU;
    const lift = (age * (.031 + i % 3 * .012) + i * .618034) % 1;
    const gather = smooth(.58 + (i % 6) * .02, .85, progress);
    const px = x + radius * .73 * Math.cos(phase) + Math.sin(age * .45 + phase) * 8;
    const py = y - lift * (43 + i % 8 * 6);
    const light = Math.sin(lift * Math.PI) * (.59 + .35 * Math.sin(age * 1.2 + i));
    ctx.globalAlpha = light * strength * (1 - smooth(.78, .86, progress));
    ctx.fillStyle = '#ffe794';
    ctx.beginPath();
    ctx.arc(mix(px, paneX, gather), mix(py, paneY, gather) - Math.sin(gather * Math.PI) * 15,
      .55 + (i % 4) * .25, 0, TAU);
    ctx.fill();
  }
  const flight = age * .60 + seed * TAU;
  const approach = smooth(.62, .84, progress);
  const dx = Math.sin(flight) * radius * .83;
  const lift = 38 + 20 * Math.sin(flight * 1.65) + 5 * Math.cos(age * 1.8);
  const wings = (1 - smooth(.45, .77, Math.abs(dx) / radius)) * (1 - approach);
  ctx.globalAlpha = strength * (1 - smooth(.84, .91, progress));
  butterfly(ctx, mix(x + dx, paneX, approach),
    mix(y - lift, paneY, approach) - Math.sin(approach * Math.PI) * 31, age, wings);
  sunlight(ctx, paneX, paneY, 31, smooth(.74, .84, progress) * .65);
  ctx.restore();
}
