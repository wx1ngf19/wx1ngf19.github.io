import { SEA_LEVEL, smooth } from '../../world/time.js?v=reverie-27';

// p.y measures projected distance *below* the moving horizon. The foamy
// shoreline crosses the shallows first on the way out, last on the way in.
export const abyssSource = `
vec3 drawdown(vec3 sea, vec2 p, float aspect) {
  float t = uDream.w, ebb = uOmen.y, openPit = uOmen.z, strike = uOmen.w;
  float surge = uGaze.y;
  float turn = smoothstep(0.0, .46, uFocus.x);
  float y = p.y, x = p.x - .055 * aspect;
  float glow = exp(-abs(y) * 9.0);
  vec3 light = vec3(.79,.85,.76);
  vec3 storm = vec3(.024,.106,.141) + sea * vec3(.24,.32,.33)
    + light * glow * .35 + strike * vec3(.023,.043,.055);
  if (y < 0. && turn > .001) {
    float bank = fbm(vec2((x + .003 * t * uMotion) * 4.1, -28. * y) + uStorySeed * 70.);
    float front = smoothstep(.015,.18, -y + (bank - .5) * .2);
    storm *= 1. - .69 * front;
    storm += vec3(.64,.65,.48) * exp(y * 23.) * (.25 + .3 * bank) * exp(-square(x));
  }
  sea = mix(sea, storm, turn * .96);
  if (y < -.15 || turn < .001) return sea;
  float flow = t * (.18 + .82 * uMotion);
  float spray = 0.0;
  if (surge > .001) {
    float vapor = fbm(vec2(x * 7.0 + flow * .21, y * 13.0 + flow * .72));
    spray = surge * smoothstep(-.08, .17, y + .26 * (vapor - .5))
      * (.54 + .58 * vapor);
  }
  if (y > 0.0 && ebb > .001) {
    vec2 q = vec2(x, y - uFocus.w) / uFocus.yz;
    float r = length(q);
    vec2 ground = vec2(p.x, .44) / (y + .108);
    vec2 stone = ground * vec2(8.2, 31.) + 91.0 * uStorySeed;
    float shelf = fbm(stone);
    float grit = noise(stone * 31.0);
    float fault = noise(q * 11.0 + uStorySeed * 20.);
    float relief = shelf * .82 + grit * .06 + fault * .12;
    float contour = y + (relief - .5) * min(.23, y * .66);
    float edge = contour - mix(.94, .042, ebb);
    float damp = smoothstep(.32, .39, relief);
    float bars = fract(6.0 * relief + 7.0 * ground.y);
    float shale = noise(stone * 7. + 2. * shelf);
    vec3 mud = vec3(.023,.046,.054) * (.32 + .91 * shale);
    mud += vec3(.14,.185,.17) * pow(1. - bars, 4.) * (.18 + .86 * grit);
    mud += light * (.083 * (grit - .23) + .04 * shale);
    mud = mix(vec3(.074,.183,.206) + light * .12 * grit, mud, damp);
    mud += vec3(.13,.26,.27) * exp(-square((relief - .36) * 56.)) * grit;
    mud = mix(mud, sea, .89 * exp(-y * 8.));
    float foam = exp(-abs(edge) * (90.0 - 65.0 * surge));
    sea = mix(sea, mud, smoothstep(-.003,.009,edge));
    sea += light * foam * (.33 + .36 * grit) * smoothstep(.01,.2,ebb);

    // Broken terraces around a collapsing shelf. Project the far and near
    // walls separately so the near lip hides everything below it.
    if (openPit > .001) {
      vec3 shallows = sea;
      float radius = .09 + .91 * openPit;
      float rim = r - radius + (fault - .5) * .086 + (shelf - .5) * .093;
      float xr = q.x / radius;
      float chord = sqrt(max(.001, 1. - xr * xr));
      float z = max(0., q.y / radius + chord);
      float vx = xr * (1.0 + .125 * z) + .012 * (fault - .5);
      float flutes = noise(vec2(vx * 71., z * 2.));
      float blocks = fbm(vec2(vx * 27., z * 4. + uStorySeed * 41.));
      float stratum = fract(blocks * 1.7 - z * 3.1 + fault * .15);
      float exposure = exp(-z * 3.4) * (.19 + .81 * chord);
      vec3 wall = vec3(.003,.009,.016) + vec3(.14,.23,.236) * exposure
        * (.16 + .46 * flutes + .75 * blocks + .46 * pow(stratum, 8.0));
      // Water accelerates as it falls. Equal texture steps in sqrt(height)
      // trace equal intervals in free fall. Separate streams leave dry ribs.
      float run = sqrt(z + .002);
      float lanes = noise(vec2(vx * 19. + 7.3, .7 * run + 21. * uStorySeed));
      float sprayLine = noise(vec2(vx * 270., run * 7.2 - flow * 2.7));
      float fall = smoothstep(.34, .78, lanes + .43 * flutes - .14);
      float veils = noise(vec2(vx * 128., run * 3.2 - flow * 1.6));
      float strands = (.23 + .55 * veils + .5 * sprayLine) * (.18 + .86 * fall);
      float tail = exp(-z * (4.6 - 3.1 * lanes)) * (1. - smoothstep(.52, 1.87, z));
      float far = smoothstep(-.1, .31, -q.y + .52 * chord);
      vec3 water = mix(vec3(.095,.39,.48), vec3(.78,.96,.90), exposure);
      wall += water * strands * tail * far * (.34 + .68 * chord);
      wall += vec3(.038,.17,.23) * exp(-square((z - .32) * 3.6)) * strands * far;
      float near = smoothstep(.05, .8, q.y);
      wall *= 1. - .87 * near;
      float breath = fbm(vec2(q.x * 3.2, q.y * 4.6 + flow * .26));
      wall += vec3(.043,.248,.31) * breath * breath * uGaze.x * (1. - near)
        * exp(-square((r - .65) * 4.1));
      float lip = exp(-abs(rim) * 37.);
      sea *= 1. - .55 * exp(-abs(rim) * 7.5);
      sea = mix(sea, wall, 1. - smoothstep(-.012,.009,rim));
      sea += vec3(.47,.86,.89) * lip * (.14 + .57 * far + .22 * fall) * (.34 + .83 * grit);
      // The three pressure fronts cross the pools and die in the shallows.
      float beat = min(2., max(0., floor((t - 39.) / 9.)));
      float dt = t - 39. - beat * 9.;
      float wave = (r - .47 - .44 * dt + .05 * fault);
      float wake = exp(-square(wave * 7.)) * (.42 + .28 * cos(wave * 88.));
      sea += vec3(.29,.76,.81) * wake * (1. - damp * .86) * smoothstep(.3,1.2,dt)
        * smoothstep(.92,1.06,r);
      sea += vec3(.04,.23,.31) * strike * exp(-abs(rim) * 3.0);
      sea = mix(shallows, sea, smoothstep(.001,.14,openPit));
    }
  }
  return mix(sea, vec3(.64,.80,.81), min(.95,spray));
}
`;

const random = i => (Math.sin(i * 29.87 + 213.1) * 7236.13 % 1 + 1) % 1;

function wreck(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#06121599';
  ctx.beginPath();
  ctx.ellipse(-3, 1, 56, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(.17);
  ctx.fillStyle = '#0c1c1e';
  ctx.strokeStyle = '#142326';
  ctx.lineWidth = 1.3;
  ctx.fill(new Path2D('M-56 -22 L-24 -16 L-17 -9 L-1 -12 L10 -6 L19 -12 L48 -14 L42 -8 L32 -1 L-24 4 L-43 -1 Z'));
  ctx.stroke(new Path2D('M-50 -20 Q-26 -31 -22 -67 Q-13 -35 15 -12 M-22 -67 Q-20 -32 -33 -12 M-6 -14 Q16 -16 22 -39 L42 -13'));
  ctx.strokeStyle = '#101f1e';
  ctx.lineWidth = 2.3;
  ctx.stroke(new Path2D('M-19 -11 L-23 -72 M-39 -50 L-10 -54 M16 -8 L23 -42 M16 -27 L31 -25 M-42 -17 L-74 -28'));
  for (let i = 0; i < 12; i++) ctx.fillRect(-42 + 7 * i, -12 - random(i) * 9, 1.8, 10);
  ctx.restore();
}

function remnants(ctx, w, h, event) {
  const [tilt, rx, ry, cy] = event.pose;
  const unit = Math.min(w, h);
  const depth = (1 - SEA_LEVEL - tilt + cy) * h;
  ctx.save();
  ctx.globalAlpha = smooth(.64, .96, event.ebb) * (1 - event.surge);
  wreck(ctx, .555 * w - .81 * rx * h, depth - .82 * ry * h, unit * .00138);
  // Half-buried pillars recede along the opposite shelf.
  ctx.translate(.555 * w + rx * h * .93, depth + ry * h * .71);
  ctx.scale(unit, unit);
  for (let i = 7; i >= 0; i--) {
    ctx.save();
    ctx.translate(-.023 * i, .019 * i);
    ctx.scale(1 + i * .12, 1 + i * .12);
    ctx.fillStyle = '#010b0e77';
    ctx.beginPath();
    ctx.ellipse(.002, .003, .019, .004, -.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate((random(i) - .6) * .31);
    const height = .009 + .035 * random(4 + i);
    ctx.fillStyle = '#101d21';
    ctx.fillRect(-.006, -height, .011, height);
    ctx.fillStyle = '#426468';
    ctx.fillRect(-.006, -height, .002, height);
    ctx.fillStyle = '#839696';
    ctx.fillRect(-.006, -height, .011, .0008);
    ctx.restore();
  }
  ctx.restore();
}

// The exposed part of the animal is a row of overlapping, swept plates.
// They all travel along one curved spine. The water shedding off each tip
// continues vertically, independent of the rake of the plate.
function leviathan(ctx, w, h, event, motion) {
  const { t, rise, seed, pose: [tilt, rx, ry, cy] } = event;
  const scale = Math.min(1, w / h * .98);
  const span = rx * h;
  const base = (1 - SEA_LEVEL - tilt + cy + .43 * ry) * h;
  ctx.save();
  ctx.translate(.555 * w, base);
  ctx.scale(span, scale * h);
  ctx.beginPath();
  ctx.moveTo(-.86,-1.4);
  ctx.lineTo(-.86,-.05);
  ctx.quadraticCurveTo(0,.082,.86,-.05);
  ctx.lineTo(.86,-1.4);
  ctx.clip();
  const slip = (t - 65) * .025 * motion;
  for (let i = 17; i >= -14; i--) {
    const s = i * .092 - slip;
    if (Math.abs(s) > .85) continue;
    const n = random(i + 9 * seed);
    const height = (.08 + (.29 + n * .335) * Math.exp(-s * s * 5.9)) * rise
      - Math.abs(s * s) * .2 - .025;
    if (height <= 0) continue;
    const lean = height * (.31 + random(i * 31 + seed) * .54);
    const width = .17 + height * .49;
    const apex = s + lean;
    ctx.save();
    ctx.translate(s, 0);
    const plate = new Path2D();
    plate.moveTo(-width * .57, .09);
    // Chipped leading edge, hooked tip and trailing concavity.
    for (let k = 0; k <= 32; k++) {
      const u = k / 32;
      const chip = (.04 + .053 * n) * (random(i * 37 + k) - .5) * Math.sqrt(1 - u);
      plate.lineTo(lean * u ** 3.7 - width * .46 * (1 - u) + chip, -height * u);
    }
    plate.bezierCurveTo(lean * .48, -.55 * height, width * .87, -.22 * height, .48 * width, .07);
    plate.closePath();
    const stone = ctx.createLinearGradient(0, -.06, lean, -height);
    stone.addColorStop(0, '#02080e');
    stone.addColorStop(.62, '#0a212b');
    stone.addColorStop(.91, '#19404a');
    stone.addColorStop(1, '#40747a');
    ctx.fillStyle = stone;
    ctx.fill(plate);
    ctx.clip(plate);
    for (let k = 0; k < 46; k++) {
      const u = (k + random(k + i)) / 46;
      ctx.beginPath();
      ctx.moveTo(width * (u - .47), .022);
      ctx.quadraticCurveTo(width * (.55 * u - .23), -height * (.52 + .16 * random(k + i)),
        lean * (.78 + u * .58), -height * (1 - u * .27));
      ctx.lineWidth = .001 + random(k + i * 31) * .009;
      ctx.strokeStyle = k % 4 ? '#020b14a6' : '#72bac328';
      ctx.stroke();
    }
    // A pulse runs under the plates a moment after the spine surfaces.
    const pulse = Math.exp(-(((t - 67.4) * .42 + s * 1.5) ** 2));
    for (let k = 0; k < 34; k++) {
      const u = .18 + (k + random(k + i)) * .019;
      const x = lean * u ** 3.7 - width * .39 * (1 - u);
      const y = -height * u;
      const lum = random(k * 91 + i) * pulse;
      const length = width * (.07 + .16 * lum);
      ctx.strokeStyle = `rgba(37,214,228,${.29 * lum})`;
      ctx.lineWidth = .0027;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + length * .58, y - height * .027, x + length, y - height * .145);
      ctx.stroke();
      ctx.fillStyle = `rgba(175,255,249,${lum})`;
      ctx.fillRect(x, y, .002 + .008 * lum, .0024);
    }
    ctx.strokeStyle = '#b4e3dc64';
    ctx.lineWidth = .003;
    ctx.stroke(plate);
    ctx.restore();
    if (height < .04) continue;
    // Thin rivulets break into droplets as they accelerate down the flanks.
    for (let j = 0; j < 59; j++) {
      const a = random(i * 27 + j);
      const f = (random(67 + i * 91 + j * 7) + t * (.56 + n * .17) * motion) % 1;
      const x = apex - (1 - a) * lean * .91;
      const y = -height * (.57 + .4 * a) * (1 - f * f);
      ctx.fillStyle = j % 3 ? '#7dc3ce36' : '#b3e2e37a';
      ctx.fillRect(x, y, .0013 + n * .0014, Math.min(-y, .008 + f * f * .042));
    }
  }
  ctx.restore();
  ctx.save();
  ctx.translate(.555 * w, base);
  ctx.scale(span, ry * h);
  for (let i = 0; i < 59; i++) {
    const x = (random(i) - .5) * 1.41;
    const age = (random(i + seed) + t * motion * .22) % 1;
    const y = .095 - x * x * .28 - .38 * age + .15 * (random(i + 2) - .5);
    const r = .09 + age * .24;
    const veil = ctx.createRadialGradient(x, y, 0, x, y, r);
    veil.addColorStop(0, i % 3 ? '#306c79b8' : '#0d3246b8');
    veil.addColorStop(1, '#34637500');
    ctx.save();
    ctx.globalAlpha *= .48 * Math.sin(age * Math.PI);
    ctx.fillStyle = veil;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
  }
  ctx.restore();
}

export function drawAbyss(ctx, w, h, event, motion) {
  if (event.ebb > .64) remnants(ctx, w, h, event);
  if (event.rise <= 0) return;
  ctx.save();
  ctx.globalAlpha = smooth(0, .38, event.rise) * (1 - event.surge);
  leviathan(ctx, w, h, event, motion);
  ctx.restore();
}
