import { SEA_LEVEL, smooth } from '../../world/time.js?v=reverie-27';

const TAU = Math.PI * 2;

function sprite(makeCanvas, tint, point) {
  const canvas = makeCanvas();
  canvas.width = canvas.height = 48;
  const ctx = canvas.getContext('2d');
  const light = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
  light.addColorStop(0, point ? '#ffffff' : tint + 'a2');
  light.addColorStop(.13, point ? '#efffff' : tint + '88');
  light.addColorStop(.28, tint + (point ? '78' : '57'));
  light.addColorStop(1, tint + '00');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 48, 48);
  return canvas;
}

function shine(ctx, disk, x, y, r, depth) {
  ctx.drawImage(disk, x-r, y-depth, r*2, depth*2);
}

// A shared tidal field for the loose petals and the luminous plankton
// beneath them. Two broken arms spiral through a much wider bed of dust.
function current(random, seed) {
  const r = random() ** 1.36;
  const outer = random() < .24;
  const lane = random() < .52 ? Math.PI : 0;
  const scatter = (random()+random()+random()-1.5) * (outer ? 4 : .59);
  const a = lane + seed * 2.3 + r * 5.7 + scatter;
  const x = r * Math.cos(a);
  const y = r * Math.sin(a);
  return {
    x: .634 + x * .50,
    y: .906 + y * .084 - x * .05 + .005 * Math.sin(x*13) + .009 * (random()-.5),
    light: outer ? .33 : 1 - .58*r,
  };
}

// Minute flecks are baked once. Wider light pools sit under the dust
// instead of outlining the spiral with strokes.
function phosphor(makeCanvas, random, seed, mist, stars, w, h) {
  const canvas = makeCanvas();
  canvas.width = Math.min(1160, Math.round(w));
  canvas.height = Math.max(1, Math.min(280, Math.ceil(h * SEA_LEVEL)));
  const ctx = canvas.getContext('2d');
  ctx.globalCompositeOperation = 'lighter';
  const scale = Math.min(canvas.width/970, canvas.height/167);
  for (let i = 0; i < 3600; i++) {
    const {x, y, light} = current(random, seed);
    const u = canvas.width*x, v = canvas.height*(y-1+SEA_LEVEL)/SEA_LEVEL;
    const haze = i < 540;
    const r = scale * (haze ? 18+random()*63 : 1+random()**4 * 7);
    const palette = haze ? mist : stars;
    const color = random() < .17 ? 2 : i%2;
    ctx.globalAlpha = light * (haze ? .066 : .16 + .59*random());
    shine(ctx, palette[color], u, v, Math.max(1.6, r), Math.max(1.3, r*(haze ? .43 : .57)));
  }
  return canvas;
}

function drawCurrent(ctx, w, h, canvas, t, strength, motion) {
  const horizon = h * (1-SEA_LEVEL);
  const strips = Math.min(42, canvas.height);
  const dh = SEA_LEVEL*h/strips;
  ctx.save();
  ctx.globalAlpha *= strength;
  for (let j = 0; j < strips; j++) {
    const phase = j*.41;
    const x = (.009*Math.sin(phase*.47+t*.24) + .003*Math.cos(phase*2.16+t))*motion*w;
    const y0 = Math.floor(j*canvas.height/strips);
    const y1 = Math.floor((j+1)*canvas.height/strips);
    ctx.drawImage(canvas, 0, y0, canvas.width, y1-y0, x-.014*w, horizon+j*dh, w*1.028, dh);
  }
  ctx.restore();
}

function petals(random, seed, span) {
  return Array.from({ length: 870 }, (_, i) => {
    const shoreward = i%9 === 0;
    const depth = random();
    return {
      id: i, phase: random()*TAU, depth, shoreward,
      birth: 9 + random() ** 1.45 * (span * .62),
      duration: 15 + 20*random() + (shoreward ? 11 : 0),
      lift: .04 + .21 * random()**2 + (shoreward ? .16 : 0),
      x: shoreward ? -.15 + random()*.46 : .14 + .91*random(),
      y: shoreward ? 1.08 : .812 + depth*.19,
      eddy: current(random, seed),
    };
  });
}

// The same flake changes layer at touchdown. No particle state depends on
// frame count, the tab staying open or the resolution of the sky.
function scatter(ctx, field, world, w, h, motion, light, air) {
  const { age, gathering, depth, origin, stars, seed, mist, bloom } = light;
  const [tx, ty] = origin;
  const t = world.seconds;
  const size = Math.min(w, h);
  const unit = Math.max(.53, Math.min(1.46, size/820));
  const transport = world.coast?.current ?? 0;
  const count = Math.round(Math.min(1, w/1060+.23)*field.length);
  ctx.save();
  if (air && bloom) {
    ctx.globalAlpha *= bloom*.38;
    shine(ctx, mist[2], tx, ty+.015*size, .12*size, .067*size);
  }
  for (let i = 0; i < count; i++) {
    const p = field[i];
    const u = (age-p.birth)/p.duration;
    if (u <= 0 || (u<1) !== air || (!air && p.shoreward)) continue;
    const a = p.phase;
    const shimmer = .5 + .5*Math.sin(t*1.9+a*8);
    const r = unit*(.84+1.87*p.depth);
    if (air) {
      const arc = Math.sin(Math.PI*u);
      const reach = u*(1.35-.35*u);
      const wind = motion * arc * (.42+world.wind*.8);
      const trail = u*7 + a + seed + Math.sin(t*.43+a)*.27;
      const x = tx + (p.x*w-tx)*reach + size*(.063*wind*Math.sin(trail)+.034*Math.sin(a*8)*(1-u));
      const y = ty + (h*p.y-ty)*u*u - arc*size*p.lift
        + size*(.026*wind*Math.cos(trail*1.72)+.022*wind*Math.sin(t*.87+a)+.025*shimmer*(1-u));
      const radius = r * (.32+.67*u + (p.shoreward ? 1.36*arc : 0));
      ctx.globalAlpha = smooth(0, .07, u) * (.48+.41*shimmer);
      ctx.fillStyle = p.id%5 ? '#fffbee' : '#f9d9c7';
      const tilt = a + t*motion*(.75+p.depth);
      if (radius > 2.15) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(tilt);
        ctx.scale(radius, radius*(.22+.59*shimmer));
        ctx.beginPath();
        ctx.moveTo(-1, 0);
        ctx.bezierCurveTo(-.47, -.46, .57, -1.67, 1, -.23);
        ctx.quadraticCurveTo(.62, -.04, .92, .3);
        ctx.bezierCurveTo(.43, 1.3, -.55, .42, -1, 0);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.ellipse(x, y, radius, radius*(.18+.52*shimmer), tilt, 0, TAU);
        ctx.fill();
      }
    } else {
      const drift = (.021*Math.sin(a+age*.075) + .032*transport*(1-gathering))
        * motion * smooth(1, 1.65, u);
      const x = w * (p.x + (p.eddy.x-p.x)*gathering + drift);
      const y = h * (p.y+(p.eddy.y-p.y)*gathering + motion*.0025*Math.sin(t*.92+a+x*.036)*smooth(1, 1.1, u));
      if (y < (1-SEA_LEVEL)*h) continue;
      ctx.globalAlpha = (.47+.42*shimmer)*depth;
      if (gathering > .01) {
        ctx.globalAlpha *= gathering * (.37 + .63 * p.eddy.light);
        shine(ctx, stars[p.id%3], x, y, (1.7 + shimmer*1.7)*r, (.6 + .98*shimmer)*r);
      }
      if (gathering < .99) {
        ctx.globalAlpha = (.20+.43*shimmer) * (1-gathering);
        ctx.fillStyle = '#fff5e3';
        ctx.beginPath();
        ctx.ellipse(x, y, 1.19*r, r*.54, .28*Math.sin(a+t), 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function keepsake(ctx, terrain, layout, world) {
  const fade = world.memory.tale.fade;
  if (!fade) return;
  ctx.save();
  ctx.globalAlpha *= fade * (.32 + .58*world.daylight);
  ctx.fillStyle = `rgb(${255 - 67*world.night}, ${242 - 6*world.night}, ${224 + 31*world.night})`;
  for (let i = 0; i < 14; i++) {
    const x = layout.x + 39 + 58*Math.sin(i*27.1);
    const y = layout.y + 26 + i*2.2 + 6*Math.cos(i);
    ctx.beginPath();
    ctx.ellipse(x, y, 2.7, 1.25, .55*Math.sin(i*4), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function create({ start, dusk, end, seed }, { makeCanvas, seedOrigin }) {
  const generator = () => {
    let state = Math.floor(seed * 4294967296);
    return () => ((state = (Math.imul(state, 1664525)+1013904223) >>> 0)/4294967296);
  };
  const colors = ['#46dcff', '#7295ff', '#e7e8ff'];
  const mist = colors.map(c => sprite(makeCanvas, c, false));
  const stars = colors.map(c => sprite(makeCanvas, c, true));
  let field;
  let cache;
  return (world, w, h, motion) => {
    const t = world.seconds;
    const age = t-start;
    const depth = 1-smooth(end-40, end, t);
    if (!depth) {
      cache = field = undefined;
      return {ground: keepsake};
    }
    field ??= petals(generator(), seed, dusk-start);
    const bloom = smooth(0, 18, age)*(1-smooth(.44, .94, age/(dusk-start)));
    const gathering = smooth(dusk-18, dusk+49, t);
    const veil = smooth(dusk-2, dusk+44, t)*depth;
    const origin = seedOrigin(w, h, world, motion);
    const light = { age, gathering, depth, origin, stars, seed, mist, bloom };
    if (t >= dusk-24 && (cache?.w !== w || cache.h !== h)) {
      cache = { w, h, canvas: phosphor(makeCanvas, generator(), seed, mist, stars, w, h) };
    }
    return {
      veil, bloom, ground: keepsake,
      water(ctx) {
        if (veil) drawCurrent(ctx, w, h, cache.canvas, t, veil, motion);
        scatter(ctx, field, world, w, h, motion, light, false);
      },
      air: t < dusk+15 ? ctx => scatter(ctx, field, world, w, h, motion, light, true) : null,
    };
  };
}
