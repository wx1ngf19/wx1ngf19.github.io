const TAU = Math.PI * 2;
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = (a, b, value) => { const t = clamp((value - a) / (b - a)); return t * t * (3 - 2 * t); };
const blend = (a, b, amount) => a.map((value, index) => value + (b[index] - value) * amount);
const color = values => `rgb(${values.map(value => Math.round(Math.max(0, Math.min(255, value)))).join(',')})`;

function random(index, seed) {
  let n = Math.imul(index ^ seed, 0x45d9f3b);
  n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}

/** A night's habits are selected at noon and remain continuous through midnight. */
export function cabinLife(world) {
  const seconds = world.seconds ?? 0;
  const days = seconds / 320;
  const nightIndex = Math.floor(days + .5);
  const nightTime = days - nightIndex;
  const frontSleep = -.035 + random(nightIndex, 42119) * .115;
  const sideSleep = frontSleep + .045 + random(nightIndex, 93713) * .065;
  // Physical night, rather than perceived brightness, keeps a daytime eclipse unlit.
  // The last scrap of daylight settles on the lower pane before the lamp wakes.
  const arrival = world.dream?.kind === 'afternoon' ? smooth(.805, .91, world.dream.progress) : 1;
  const available = clamp(world.houseLight ?? 0) * clamp(world.night ?? 0) * arrival;
  const vigil = world.dream?.kind === 'ocean' ? world.dream.strength : 0;
  const front = available * Math.max(vigil, 1 - smooth(frontSleep, frontSleep + .035, nightTime));
  const side = available * (1 - smooth(sideSleep, sideSleep + .045, nightTime))
    * (.28 + random(nightIndex, 38213) * .22);
  const curtain = Math.sin(seconds * .051 + random(nightIndex, 75133) * TAU)
    * (.20 + clamp(world.wind ?? 0) * .33);
  const lamp = Math.sin(seconds * .029 + random(nightIndex, 19139) * TAU);
  return {
    front, side, entry: Math.max(front * .80, side * .22),
    glow: Math.max(front, side * .48), curtain, lamp, nightIndex,
  };
}

function polygon(ctx, points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

/** Interior movement stays behind the glazing and its opaque timber mullions. */
export function drawCabinWindows(ctx, world, life, frame) {
  const daylight = clamp(world.daylight ?? 0);
  const base = blend([9, 21, 26], [44, 67, 69], daylight);
  ctx.save();
  ctx.beginPath(); ctx.rect(-34.5, -29.5, 21, 19); ctx.clip();
  ctx.fillStyle = color(base); ctx.fillRect(-34.5, -29.5, 21, 19);
  for (let pane = 0; pane < 4; pane += 1) {
    const x = pane % 2 ? -24 : -34.5;
    const y = pane > 1 ? -20 : -29.5;
    const nearLamp = .73 + (pane % 2 ? life.lamp : -life.lamp) * .11 + (pane > 1 ? .06 : 0);
    const light = life.front * nearLamp;
    const glass = ctx.createLinearGradient(x, y, x + 10.5, y + 9.5);
    glass.addColorStop(0, color(blend(base, [249, 206, 134], light)));
    glass.addColorStop(1, color(blend(base, [225, 155, 70], light * .88)));
    ctx.fillStyle = glass; ctx.fillRect(x, y, 10.5, 9.5);
  }
  // Two restrained linen edges bend from a fixed rail, rather than moving the frame.
  ctx.fillStyle = color(blend([13, 25, 27], [92, 101, 86], daylight));
  ctx.globalAlpha = .72;
  for (const side of [-1, 1]) {
    const x = side < 0 ? -34.5 : -13.5;
    const inward = -side;
    ctx.beginPath(); ctx.moveTo(x, -29.5);
    ctx.lineTo(x + inward * 3.1, -29.5);
    ctx.bezierCurveTo(x + inward * (2.7 + life.curtain), -24,
      x + inward * (1.8 + life.curtain * .8), -18, x + inward * 2.7, -10.5);
    ctx.lineTo(x, -10.5); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = `rgba(177,204,195,${daylight * .25 * (1 - life.front)})`;
  ctx.lineWidth = 2.3;
  ctx.beginPath(); ctx.moveTo(-34, -25); ctx.lineTo(-17, -30);
  ctx.moveTo(-33, -14); ctx.lineTo(-14, -22); ctx.stroke();
  ctx.restore();

  // A small second room sits entirely on the side wall's existing depth vector.
  const sideFrame = [[27, -32], [40, -36.93], [40, -19.93], [27, -15]];
  const sideGlass = [[28.5, -31.1], [38.5, -34.89], [38.5, -21.69], [28.5, -17.9]];
  polygon(ctx, sideFrame, frame);
  const nightGlass = blend([7, 18, 23], [34, 56, 59], daylight);
  const glass = ctx.createLinearGradient(29, -30, 38, -21);
  glass.addColorStop(0, color(blend(nightGlass, [228, 176, 96], life.side)));
  glass.addColorStop(1, color(blend(nightGlass, [203, 132, 62], life.side * .80)));
  polygon(ctx, sideGlass, glass);
  ctx.strokeStyle = frame; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(33.5, -33); ctx.lineTo(33.5, -19.8); ctx.stroke();
}
