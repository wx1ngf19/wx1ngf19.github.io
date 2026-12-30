import { SEA_LEVEL, smooth } from '../../world/time.js?v=reverie-27';

const landing = 539;

function facet(ctx, color, ...points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function pool(ctx, x, y, rx, ry, color, tilt = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, tilt, 0, 2 * Math.PI);
  ctx.fill();
}

// Different sections share a grain and a broken front edge. Leave gaps
// where the silt has covered a slab or the next stone was carried away.
function slab(ctx, x, y, r, angle, grain) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(r, r);
  const edge = .36 + grain * .24;
  facet(ctx, '#192e32aa', -.69, .24, .18, edge, 1.1, .29, .97, -.19, -.8, -.1);
  facet(ctx, grain < .42 ? '#998f70' : '#b9a987',
    -1, -.12, -.2, -edge, .96, -.12, .81, .23, -.63, .26);
  facet(ctx, '#e6d3ac88', .13, -edge * .79, .96, -.12, .74, -.072);
  ctx.restore();
}

// Collapsed slate roofs and a pair of open arches. The waterline clips
// the actual masonry as the tide turns, rather than fading in silhouettes.
function ruin(ctx, kind, random) {
  if (kind === 'wall') {
    facet(ctx, '#4b6056', -23, 1, -23, -15, -14, -13, -12, -7, 0, -8, 4, -5, 22, -4, 24, 1);
    for (let i = 0; i < 14; i++) {
      const x = random()*40 - 20;
      pool(ctx, x, -3 + x*.13, 3 + random()*4, 1 + random()*3, '#7a7955');
    }
    return;
  }
  if (kind === 'tower') {
    facet(ctx, '#465553', -12, 1, -10, -39, -2, -37, 0, 1);
    facet(ctx, '#8c876e', -1, 1, -2, -37, 2, -35, 5, -40, 10, -39, 13, 1);
    for (let j = 0; j < 3; j++) {
      const y = -32 + j*12;
      ctx.fillStyle = '#374e4b';
      ctx.fillRect(2, y, 4, 7);
      pool(ctx, -8, y, 6, 1.7, '#656e4e');
    }
    pool(ctx, -4, -38, 9, 2, '#617048');
    pool(ctx, -4, -34, 2, 6, '#536747');
    return;
  }
  if (kind === 'arch') {
    for (const [x, y, r] of [[-17, -8, 12], [12, -14, 17]]) {
      for (const side of [-1, 1]) {
        const foot = x + side * r;
        facet(ctx, '#3e5250', foot-4, 2, foot-3, y, foot+4, y, foot+6, 1);
        ctx.fillStyle = '#8f886c';
        ctx.fillRect(foot+1, y, 3.4, -y);
      }
      for (let i = 0; i < 13; i++) {
        const a = Math.PI * i / 13, b = a + .25;
        const radius = r + 3.4 + random() * 2;
        const point = (angle, dist) => [x + Math.cos(angle) * dist, y - Math.sin(angle) * dist];
        facet(ctx, i < 4 ? '#727a64' : i < 10 ? '#a59b77' : '#55675b',
          ...point(a, r-3), ...point(a, radius), ...point(b, radius-.7), ...point(b, r-3));
        if (random() < .51) {
          const [px, py] = point(a, radius);
          pool(ctx, px, py, 2.8, 1.7, '#516548');
          pool(ctx, px-.5, py+2, .75, random()*5, '#425a44');
        }
      }
    }
    return;
  }
  const rise = 13 + random() * 9;
  facet(ctx, '#5d6a60', -23, 0, -23, -rise, 1, -rise, 2, 0);
  facet(ctx, '#968e70', 1, 0, 0, -rise, 10, -rise-11, 23, -rise, 24, 0);
  facet(ctx, '#354949', -25, 1-rise, -16, -rise-12, 10, -rise-12, 1, 2-rise, -8, -rise-3, -11, 2-rise);
  facet(ctx, '#546451', -17, -rise-13, 10, -rise-12, 6, -rise-7, -12, -rise-8, -14, -rise-5, -22, -rise-2);
  facet(ctx, '#b7a779', 9, -rise-12, 12, -rise-12, 25, -rise, 22, -rise);
  ctx.fillStyle = '#344846';
  ctx.fillRect(8, -12, 6, 12);
  ctx.fillRect(-18, -rise+4, 5, 6);
  ctx.fillRect(-7, -rise+4, 4, 6);
  for (let i = 0; i < 34; i++) {
    const x = random()*27 - 21, y = -rise - random()*10;
    pool(ctx, x - (y + rise)*.43, y, 1 + random()*3, 1.1, i%4 ? '#53684e' : '#8d925e');
    if (i%5 === 0) pool(ctx, x, 1-rise, .83, random()*7, '#435642');
  }
}

function bed(w, h, seed, world, { makeCanvas, shoreGeometry, ridgePose }) {
  const { frame, groundAt } = shoreGeometry(w, h);
  const horizon = h * (1 - SEA_LEVEL);
  // The rock bed is fixed at mean tide, independent of arrival time.
  const island = ridgePose(w, h, { ...world, tide: .5 }, 1);
  const foot = island.x - 59 * island.scale;
  const bottom = island.y;
  const start = frame.scale * landing;
  const bank = groundAt(start);
  const size = Math.min(w, h);
  const ratio = Math.min(2, 1410 / w, 1620 / h);
  const top = horizon - size * .063;
  const make = () => {
    const canvas = makeCanvas();
    canvas.width = Math.ceil(w * ratio);
    canvas.height = Math.ceil((h - top) * ratio);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, -top * ratio);
    return ctx;
  };
  let state = Math.round(seed * 4294967296);
  const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  const flats = make(), exposed = make();
  // Broad, water-worn terraces. The transparent channels between them
  // still reflect the moving sky and carry ripples all the way to shore.
  const shells = ['#62705a', '#92926c', '#b4a67d', '#55665c', '#b9b58b', '#344e4b'];
  for (let i = 0; i < 79; i++) {
    const p = random(), x = (.23 + .84 * random()) * w;
    const y = bottom + p * (h - bottom);
    const width = w * (.039 + .137 * random());
    const height = (h-bottom) * (.024 + .096 * random()) * (.6 + .8*p);
    const slope = (random()-.58)*.16;
    pool(flats, x, y, width, height, '#395753a0', slope);
    for (let j = 0; j < 31; j++) {
      const u = random()*2-1, dx = width * u;
      const dy = dx * slope + (random() - .55) * height * (1 - u*u);
      pool(flats, x+dx, y+dy, width * (.015 + .33*random()), height * (.06 + .41*random()),
        shells[Math.floor(random()*shells.length)] + (j < 12 ? '77' : '44'), slope);
    }
  }
  // The causeway meets the low saddle west of the summit.
  const walk = t => {
    const bend = Math.sin(t*6.28);
    const x = start + (foot-start)*(t + .063*bend);
    const y = bank + (bottom-bank)*(t - .064*bend + .026*Math.sin(t*12.56));
    return [x, y];
  };
  for (let j = 0; j <= 145; j++) {
    const t = j/145;
    const [x, y] = walk(t);
    const r = size*(.006+.019*(1-t));
    const spread = 1.4 + .43*Math.cos(t*33) + .66*Math.sin(t*14);
    pool(flats, x, y, r*2, r*.65, '#6b765d56');
    for (let k = 0; k < 15; k++) {
      const dx = (random()-.5)*r*5;
      const dy = (random()-.5)*r*2.2*spread - dx*.15;
      pool(flats, x+dx, y+dy, r*random(), r*random()*.27,
        shells[Math.floor(random()*shells.length)] + '77', -.06);
    }
  }
  // Sparse lighter stones are all that remains of the paving.
  for (let j = 0; j < 54; j++) {
    const t = (1-j/54)**1.33;
    const [x, y] = walk(t);
    const r = size*(.0021+.007*(1-t));
    if (random() > .19) {
      flats.globalAlpha = .39+random()*.48;
      slab(flats, x+(random()-.5)*r, y+(random()-.5)*r, r, -.29+random()*.47, random());
    }
  }
  flats.globalAlpha = 1;
  const village = [];
  // Coordinates are relative to the island's foot and the foreground
  // headland, so portrait views keep the same ancient crossing.
  const portrait = w < h;
  for (const [u, v, k, kind] of [
    [.34, .14, .53], [.39, .16, .48, 'wall'], [.51, .09, .34, 'tower'],
    [.67, .19, .50], [.78, .21, .58, 'wall'], [.82, .24, .54], [.87, .20, .44],
    [.22, .35, .66, 'tower'], [.29, .38, .78], [.85, .49, .74, 'wall'], [.90, .55, 1.03, 'tower'],
    [.96, .51, .71], [.69, .67, 1.42, 'arch'], [.60, .69, 1.08], [.80, .72, 1.03, 'wall'],
  ]) {
    const x = w * (portrait && u < .73 && v > .6 ? u-.28 : u);
    const y = bottom + v*(h-bottom);
    const r = size * .00124 * k;
    pool(flats, x-14*r, y+3*r, 44*r, 6*r, '#243c3e9a', -.09);
    pool(flats, x, y, 37*r, 6*r, '#576553');
    for (let j = 0; j < 25; j++) {
      pool(flats, x+(random()-.5)*75*r, y+(random()-.5)*11*r, random()*8*r, random()*3*r,
        shells[Math.floor(random()*shells.length)]);
    }
    const tile = makeCanvas();
    tile.width = 152;
    tile.height = 104;
    const ctx = tile.getContext('2d');
    ctx.translate(76, 94);
    ctx.scale((random()<.5 ? -2 : 2) * (.83 + random()*.18), 2);
    ruin(ctx, kind, random);
    village.push({ x, y, r, tile, threshold: .28 + random()*.16 + (1-v)*.39 });
  }
  village.sort((a, b) => a.y-b.y);
  return { w, h, flats, exposed, top, village, bottom };
}

function drawValley(ctx, cache, world, ebb, motion) {
  const { w, h, exposed, flats, top, village, bottom } = cache;
  const t = world.seconds;
  exposed.clearRect(0, top, w, h-top);
  exposed.drawImage(flats.canvas, 0, top, w, h-top);
  // A broad shoaling front advances over the shallows in both directions.
  exposed.globalCompositeOperation = 'destination-in';
  const edge = h - (h-bottom)*(ebb*1.44 - .20);
  const mask = exposed.createLinearGradient(0, edge-h*.034, 0, edge+h*.038);
  mask.addColorStop(0, 'transparent');
  mask.addColorStop(1, '#fff');
  exposed.fillStyle = mask;
  exposed.fillRect(0, top, w, h-top);
  exposed.globalCompositeOperation = 'source-over';
  for (const {x, y, r, tile, threshold} of village) {
    const lift = smooth(threshold-.32, threshold+.27, ebb);
    if (!lift) continue;
    const height = 47 * lift;
    const level = y + (1-lift)*r;
    exposed.drawImage(tile, 0, 0, 152, height*2, x-38*r, level-height*r, 76*r, height*r);
    for (let j = 0; j < 5 && lift<1; j++) {
      pool(exposed, x+(21*Math.sin(j*23+t*.13))*r, level+motion*Math.sin(t*1.4+j)*r,
        8*r, .72*r, '#cfdac399');
    }
  }
  exposed.globalCompositeOperation = 'source-atop';
  exposed.fillStyle = '#abc0b5';
  exposed.globalAlpha = .095 + world.fog*.40;
  exposed.fillRect(0, top, w, h-top);
  exposed.globalAlpha = .25 * world.twilight;
  exposed.fillStyle = '#ffca8c';
  exposed.fillRect(0, top, w, h-top);
  exposed.globalAlpha = 1;
  exposed.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.globalAlpha *= smooth(0, .39, ebb) * (.72+.26*world.daylight);
  ctx.drawImage(exposed.canvas, 0, top, w, h-top);
  // A shallow mist catches morning light in the gaps between the roofs.
  for (let j = 0; j < 7; j++) {
    const phase = t * .12 + j * 72;
    const x = w * (.18 + .134 * j + .04 * Math.sin(phase) * motion);
    const y = bottom + (h - bottom) * (.26 + .20 * Math.cos(j * 62.4));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w * .225, (h - bottom) * (.13 + .05*Math.sin(j)));
    const fog = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fog.addColorStop(0, '#fff0cf');
    fog.addColorStop(1, '#daeff600');
    ctx.fillStyle = fog;
    ctx.globalAlpha *= (.10 + .14 * world.twilight + .10*world.fog) * (.78 + .22*Math.sin(phase));
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  for (let j = 0; j < 158; j++) {
    const a = Math.sin(.67*t + j*133.37);
    const x = w * (j*.618034 % 1);
    const y = bottom + (h-bottom) * (j*.3712 % 1) + a * motion;
    ctx.fillStyle = '#fff1c6';
    ctx.globalAlpha = ebb * (.095+.095*a) * (.35+world.daylight*.65);
    ctx.fillRect(x, y, (.002+.008*(.5+.5*Math.sin(j)))*w, .91);
  }
  ctx.restore();
}

function oldRoad(ctx, terrain, layout, world, ebb) {
  const reveal = smooth(.38, .97, ebb);
  ctx.save();
  const start = layout.x - 7*layout.scale, end = landing;
  const base = layout.y + 10*layout.scale;
  for (let i = 1; i <= 23 && reveal; i++) {
    const s = i/23;
    const x = start + s * (end-start) + 4*Math.sin(i*67);
    const y = base + (terrain.groundAt(end)-base)*s + 43*Math.sin(s*Math.PI) + 5*Math.sin(s*11) + 4*Math.sin(i*137);
    ctx.globalAlpha = reveal * (.13 + .24*Math.sin(i*372.4)**2);
    if (i%5 !== 2) pool(ctx, x, y, 12, 3.4, '#76765a66');
    if (i%4 && i !== 9) slab(ctx, x, y, 12-s*4, .41*Math.cos(s*3.14), .5);
  }
  // A keystone, carried back above the wrack line when the sea returns.
  ctx.globalAlpha = world.memory.tale.fade * (.16+.79*world.daylight+.23*world.moonlight);
  const x = 494, y = terrain.groundAt(x)+19;
  pool(ctx, x-3, y+1, 15, 3, '#182826');
  facet(ctx, '#757766', x-10, y, x-7, y-10, x+4, y-14, x+10, y-7, x+8, y);
  facet(ctx, '#b1a686', x-7, y-10, x+4, y-14, x+10, y-7, x+1, y-8);
  facet(ctx, '#47554d', x+1, y-8, x+10, y-7, x+8, y, x-3, y);
  ctx.restore();
}

export function create({ seed }, coast) {
  let cache;
  return (world, w, h, motion) => {
    const { ebb } = world.memory.tale;
    if (!ebb) {
      cache = undefined;
      return { ground: (ctx, terrain, layout) => oldRoad(ctx, terrain, layout, world, 0) };
    }
    if (cache?.w !== w || cache.h !== h) cache = bed(w, h, seed, world, coast);
    return {
      ebb,
      water: ctx => drawValley(ctx, cache, world, ebb, motion),
      ground: (ctx, terrain, layout) => oldRoad(ctx, terrain, layout, world, ebb),
      ascent(ctx) {
        ctx.save();
        for (let i = 0; i < 19; i++) {
          const s = i/19;
          ctx.globalAlpha = smooth(.56, 1, ebb)*(.13+.24*Math.sin(i*27)**2);
          slab(ctx, -59+28*s+9*Math.sin(s*7), -s*51, 5-2.8*s, -.09, Math.sin(i)**2);
        }
        ctx.restore();
      },
    };
  };
}
