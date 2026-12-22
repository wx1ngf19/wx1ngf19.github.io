import { smooth, SEA_LEVEL } from '../../world/time.js?v=reverie-27';
import { entries } from '../../world/anomalies.js?v=reverie-4';

// Project the surface back through the tidal stretch before sampling the
// crust. Each piece keeps its own geology when the plates pull apart.
export const rocheSource = `
vec3 rocheSky(vec3 skyColor, vec2 p, float aspect) {
  float t = uDream.w, visible = uOmen.y, split = uOmen.z, age = uOmen.w;
  float stress = uFocus.w;
  vec2 axis = rotation(-uGaze.x) * (p - uFocus.xy) / uFocus.z;
  float trail = axis.y + .059 * axis.x * axis.x * min(age, .68);
  float along = axis.x / (1.0 + age * 4.6);
  vec2 dust = vec2(along * 4.2, trail * 15.);
  float belts = fbm(dust + uStorySeed * 147.);
  float ash = fbm(dust * vec2(5.3, 6.1) + vec2(-t * .12, 0.));
  float tail = exp(-square(trail * 1.65)) * exp(-square(along * .96));
  vec3 ember = vec3(1., .213, .039);
  vec3 haze = ember * tail * (.22 + belts) * (.10 + ash * ash * 1.28)
    * smoothstep(.04,.52,age);
  if (age > .02) {
    // Each cell travels with the shearing dust. Only the brightest grains
    // catch the light, even in a dense stream.
    vec2 field = vec2(78. * along, 134. * trail);
    vec2 id = floor(field);
    float rock = hash(id + 19.);
    float spark = length(fract(field) - vec2(.18 + hash(id) * .64, .18 + hash(id + 3.) * .64));
    haze += vec3(1.,.6,.22) * tail * smoothstep(.02,.42,age) *
      exp(-square(spark * 6.)) * smoothstep(.52,.97,rock);
  }
  float stretch = 1. + stress * .39;
  vec2 q = vec2(axis.x / stretch, trail * sqrt(stretch));

  // Two irregular families of faults. Open up space along the orbit,
  // then let the separated plates drift transversely at different rates.
  float slip = age * age * .93;
  float gap = .28 + slip;
  float broken = .0;
  if (split > .001) {
    float jag = fbm(vec2(q.y * 4.8, along * 6.2) + uStorySeed * 27.);
    float shear = .17 * q.y + (jag - .51) * .44;
    float band = floor((q.x + shear) / gap + .5);
    float grain = hash(vec2(band, floor(uStorySeed * 91.)));
    q.x -= band * slip;
    q.y -= (grain - .5) * age * 1.53;
    float seam = abs(q.x + shear - band * .28) - .14;
    float joint = q.y + grain * .63 + (jag - .5) * .32;
    float block = floor(joint / (.51 + slip * .33) + .5);
    float across = (joint - block * (.51 + slip * .33));
    q.y -= block * slip * .33;
    float edge = max(seam, abs(across) - .255);
    broken = mix(-.12, edge + .006 * split + age * (.018 + grain * .039), smoothstep(.001,.26,split));
  }
  float rad = length(q);
  float rim = abs(rad - 1.);
  float hot = exp(-rim * 7.3) * (.42 + .47 * q.y - .24 * q.x);
  float halo = (max(0., hot) + exp(-rim * 2.91) * .28) * (1. - smoothstep(.0,.15,broken));
  vec3 back = skyColor + haze + ember * halo * (.25 + .38 * stress);
  back += vec3(.13,.026,.018) * stress * exp(-square((p.y - .22) * 3.6));
  if (rad < 1.07 && broken < .15) {
    float z = sqrt(max(.0, 1. - rad * rad));
    vec3 normal = vec3(q, z);
    vec2 sphere = rotation(.51) * vec2(q.x * .83 + .46 * z, q.y + .26 * z);
    vec2 rock = sphere * 4. + vec2(34. * uStorySeed - t * .018 * uMotion, 9.);
    float fold = fbm(rock);
    float crack = fbm(rock * 2.65 + fold * 2.6);
    float grain = fbm(rock * 12. + crack * 2.1);
    float fleck = noise(rock * 130.);
    float height = .64 * fold + .25 * crack + .08 * grain + .03 * fleck;
    float land = rad + (height - .44) * .024 + .09 * max(0.,age - .18) * (grain - .36);
    float facing = max(0., dot(normal, vec3(-.73, .61, -.32)) + .43 * (grain - .46));
    float trench = min(abs(height - .42), .019 + abs(crack - .54));
    float rockLight = (.26 + height) * (.38 + grain + fleck * .27);
    vec3 crust = vec3(.034,.020,.028) * (.48 + rockLight) + vec3(.58,.163,.056) * facing * rockLight;
    float lava = exp(-trench * 125.) + .25 * exp(-trench * 24.);
    lava *= smoothstep(.16,.77,crack + grain * .37) * (.28 + .87 * stress) * (.27 + fleck);
    float fissure = split * exp(-abs(broken) * 54.) * (.4 + grain) / (1. + age * .64);
    float heat = lava + fissure + .42 * split * exp(-trench * 44.) * grain;
    crust += ember * heat + vec3(1.,.68,.22) * heat * heat * .56;
    crust += vec3(1.,.36,.11) * pow(1. - z, 3.) * (.33 + facing * 1.82);
    crust += ember * (.49 + grain) * exp(-rim * 15.) * (.47 + facing);
    float cut = split > .001 ? max(land - 1., broken - .002) : land - 1.;
    float mask = 1. - smoothstep(-.002, .004, cut);
    back = mix(back, crust, mask);
    back += ember * (1. - mask) * exp(-abs(cut) * 65.) * (.24 + facing + .44 * fissure);
  }
  float mist = exp(-max(0., p.y - .205) * 8.);
  back += vec3(.16,.047,.017) * mist * stress;
  return mix(skyColor, back, visible);
}

// A broad travelling tidal bulge trails the passing body. Keep the top
// of the wave continuous with the same ocean and reflection pass below.
float rocheLift(float x, float aspect) {
  float t = uDream.w;
  float tide = smoothstep(32.,64.,t) * (1. - smoothstep(75.,108.,t));
  float dx = x / aspect - .076 - .006 * (t - 65.);
  float slope = exp(-square(dx * 3.64));
  float breakers = noise(vec2(x * 14., t * .5 * uMotion)) + .32 * noise(vec2(x * 81., t * 1.2 * uMotion));
  return tide * (.63 + .37 * uMotion) * (.005 + (.123 + .021 * breakers) * slope);
}
`;

const rand = n => (Math.sin(n * 43.23 + 14) * 9763.51 % 1 + 1) % 1;

// Inner material leads, outer material lags. First-order Kepler shear
// dθ = -1.5 n t dr/r, projected along the same curved axis as the plates.
// Cache launch coordinates, never integrate frame deltas or store a clock.
let plume;
function fragments(seed) {
  if (plume?.seed === seed) return plume.grains;
  const grains = Array.from({ length: 2100 }, (_, i) => {
    const j = i + 113 * seed;
    const side = rand(j) * 2 - 1;
    const z = (rand(j + 19) * 2 - 1) * Math.sqrt(1 - side * side);
    const orbit = side + .35 * (rand(j + 80) - .5);
    const size = i % 23 === 0 ? .009 + .051 * rand(j + 20) ** 3 : .0011 + .006 * rand(j + 9) ** 4;
    return { side, z, drift: -1.5 * orbit, start: rand(j + 21), size, spin: 2 * rand(j + 5) - 1 };
  });
  plume = { seed, grains };
  return grains;
}

function rubble(ctx, r, angle, heat) {
  ctx.save();
  ctx.rotate(angle);
  ctx.scale(r, r);
  ctx.fillStyle = '#1c1215';
  ctx.beginPath();
  ctx.moveTo(-1, -.36);
  ctx.lineTo(-.51, -.78);
  ctx.lineTo(.64, -.59);
  ctx.lineTo(1, .29);
  ctx.lineTo(.34, .72);
  ctx.lineTo(-.88, .54);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = heat ? '#ffbc66' : '#b8411b';
  ctx.beginPath();
  ctx.moveTo(-1, -.36);
  ctx.lineTo(-.51, -.78);
  ctx.lineTo(.64, -.59);
  ctx.lineTo(-.14, -.32);
  ctx.lineTo(-.68, .19);
  ctx.fill();
  ctx.restore();
}

function stream(ctx, h, w, event, motion) {
  const { pose: [cx, cy, radius], gaze: [angle], spread, seed, light } = event;
  const age = Math.max(0, (event.t - 46) / 32);
  const scale = radius * h;
  const c = Math.cos(angle), s = Math.sin(angle);
  const count = Math.floor(2100 * Math.min(1, w / 920) * (.48 + motion * .52));
  const grains = fragments(seed);
  for (let i = 0; i < count; i++) {
    const g = grains[i];
    const a = age - g.start * .29;
    if (a <= 0) continue;
    const x = g.side * 1.32 - g.drift * a * (2.6 + .9 * g.spin);
    const y = g.z * (.8 - .48 * smooth(0, 1.6, a)) - .059 * x * x * Math.min(spread, .68)
      + a * .23 * g.spin;
    const px = w * .5 + (cx + radius * (c * x - s * y)) * h;
    const py = (1 - cy - radius * (c * y + s * x)) * h;
    if (px < -.08 * w || px > 1.08 * w || py < -.08 * h || py > .79 * h) continue;
    const r = Math.max(.48, g.size * scale * (.81 + .4 * a));
    ctx.globalAlpha = smooth(0, .22, a) * light * (.84 + .15 * g.spin) * (1 - smooth(.51, .65, py / h));
    if (r < 2.6) {
      ctx.fillStyle = i % 4 === 0 ? '#211217' : i % 3 ? '#ff8a37' : '#ffe29a';
      ctx.fillRect(px, py, r * 1.4, r);
    } else {
      ctx.save();
      ctx.translate(px, py);
      rubble(ctx, r, g.spin * (4 + motion * a * 5), i % 3 === 0);
      ctx.restore();
    }
  }
}

function entry(ctx, w, h, dt, location, lag, seed, motion) {
  const size = Math.min(h, w * 1.45);
  const height = (.52 + (lag - 2) * .095) * h;
  const phase = Math.min(0, dt);
  const x = location * w + phase * .315 * size;
  const y = height + phase * .235 * size;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(.64);
  const strength = smooth(-2.12, -.23, dt) * (1 - smooth(-.03, .75, dt)) * (.35 + .65 * motion);
  ctx.globalAlpha = strength;
  ctx.globalCompositeOperation = 'lighter';
  const length = size * (.24 + lag * .097);
  const plume = ctx.createLinearGradient(-length, 0, 0, 0);
  plume.addColorStop(0, '#e93a0700');
  plume.addColorStop(.74, '#f9581655');
  plume.addColorStop(.96, '#ffbe6fca');
  plume.addColorStop(1, '#fff6d9');
  ctx.fillStyle = plume;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-length, -.016 * size);
  ctx.lineTo(-length, .016 * size);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-length, -.0014 * size, length, .0028 * size);
  for (let i = 0; i < 36; i++) {
    const f = (rand(i + seed) + (dt + 3) * motion) % 1;
    const r = .002 * size * (1 - f);
    ctx.fillRect(-f * length * .63, .063 * size * f * (rand(i) - .5), r * 4, r);
  }
  const burst = smooth(-.35, 0, dt);
  const width = (.06 + .24 * burst) * size;
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, width);
  glow.addColorStop(0, '#fffedb');
  glow.addColorStop(.06, '#ffc474d6');
  glow.addColorStop(.24, '#f64a1345');
  glow.addColorStop(1, '#84280000');
  ctx.fillStyle = glow;
  ctx.fillRect(-width, -width, width * 2, width * 2);
  // Short, fading condensation front, gone before its sound reaches shore.
  if (dt > 0) {
    const r = (.013 + dt * .17) * size;
    ctx.strokeStyle = '#ffdfa2';
    ctx.lineWidth = Math.max(1, .002 * size);
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = (.23 - .07 * i) * motion * (1 - smooth(.08, lag * .66, dt));
      ctx.beginPath();
      ctx.ellipse(0, 0, r * (1 - .04 * i), r * .91, 0, -2.0, 1.64);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawRoche(ctx, w, h, event, motion) {
  if (event.t < 46 || !event.light) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, (1 - SEA_LEVEL - .144 * event.tide) * h);
  ctx.clip();
  stream(ctx, h, w, event, motion);
  for (const [time, x, lag] of entries) {
    const dt = event.t - time;
    if (dt > -2.12 && dt < lag) entry(ctx, w, h, dt, x, lag, event.seed, motion);
  }
  ctx.restore();
}
