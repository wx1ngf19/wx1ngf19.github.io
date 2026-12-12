import { DAY_SECONDS, SEA_LEVEL, projectSun, smooth } from '../../world/time.js?v=reverie-23';

// The Forked Feather returns every nine of this coast's 27-day years.
// Its two plumes and the radiant of its old stream share one ephemeris.
const TAU = 2 * Math.PI;
const PERIOD = 9 * 27;
const PERIHELION = 110;
const CROSSING = 20;
const inactive = { strength: 0, shower: 0, veil: 0, uniform: [0, 0, 0, 0] };

export function cometAt(world) {
  const days = world.seconds / DAY_SECONDS;
  const elapsed = days - PERIHELION;
  const age = elapsed - Math.round(elapsed / PERIOD) * PERIOD;
  const crossing = Math.abs(age - CROSSING);
  if (Math.abs(age) >= 10 && crossing >= 2.6) return inactive;

  const { dream } = world;
  const quiet = dream && dream.kind !== 'still' ? 1 - dream.strength : 1;
  const clear = quiet * (1 - smooth(.65, .91, world.coverage)) * (1 - smooth(.40, .69, world.fog))
    * (1 - .34 * world.moonlight) * (1 - world.eclipse.obscuration);
  const turn = TAU * (days - Math.floor(days));
  if (crossing < 2.6) {
    const shower = (1 - smooth(0, 2.6, crossing)) * world.night * clear;
    return { ...inactive, shower, veil: smooth(.01, .19, shower), turn };
  }

  // E - e sin(E) = M. Project an inclined ellipse with the focus offset,
  // so the angular sweep accelerates and the dust fan opens at perihelion.
  const e = .78, mean = TAU * age / PERIOD;
  let anomaly = mean / (1 - e);
  for (let i = 0; i < 5; i++) {
    anomaly -= (anomaly - e * Math.sin(anomaly) - mean) / (1 - e * Math.cos(anomaly));
  }
  const r = 1 - e * Math.cos(anomaly);
  const near = (1 - e) / r;
  const transverse = Math.sqrt(1 - e * e) * Math.sin(anomaly) / r;
  const x = .48 - .17 * transverse + .14 * Math.sin(turn);
  const y = .46 + .10 * Math.cos(turn) + .075 * transverse - .19 * (1 - near);
  const light = near ** 3 * (1 - smooth(7, 10, Math.abs(age)));
  const contrast = world.night + (1 - world.night)
    * (.33 * world.twilight + .115 * smooth(.73, .97, light));
  const strength = light * contrast * clear;
  return { strength, shower: 0, veil: smooth(.01, .18, strength), uniform: [x, y, near, strength] };
}

// In the sky pass so gaps in the cloud deck, lunar occlusion and the sea
// reflection all see precisely the same filaments. Units below are tail lengths.
export const cometSource = `
uniform vec4 uComet;
vec3 returningComet(vec2 p, float aspect) {
  vec2 head = vec2((uComet.x - 0.5) * aspect, uComet.y);
  vec2 solar = head - vec2((uSun.x - 0.5) * aspect, uSun.y);
  float separation = length(solar);
  if (separation < 0.02) return vec3(0.0);
  vec2 away = solar / separation;
  float span = min(min(1.08, 0.74 * aspect + 0.09), (1.12 - head.y) / max(0.1, away.y));
  span *= pow(uComet.z, 1.55);
  vec2 q = (p - head) / span;
  float along = dot(q, away);
  float across = dot(q, vec2(away.y, -away.x));
  float s = max(0.0, along);
  float lag = s * (0.10 + 0.33 * s);
  if (along < -0.15 || along > 1.03 || across < -0.15 || across > lag + 0.15 + 0.21 * s)
    return vec3(0.0);

  // A turquoise gas coma, hot unresolved centre and diffuse outer envelope.
  float pixel = 1.0 / (span * uResolution.y);
  float r = length(q);
  float core = max(0.0046, pixel * 1.45);
  vec3 light = vec3(1.55, 1.50, 1.37) * exp(-square(r / core));
  light += vec3(0.98, 0.94, 0.83) * exp(-r * 178.0);
  light += vec3(0.26, 0.74, 0.66) * (exp(-r * 58.0) + 0.14 * exp(-r * 23.0))
    * (1.0 - smoothstep(0.09, 0.15, r));

  float launch = smoothstep(-0.004, 0.026, along);
  if (launch > 0.0) {
    // Charged gas is swept straight out. Wave fronts travel down the spine
    // and pull fine, branching threads away from the brighter axial jet.
    vec2 wind = uWaves.xy * uMotion;
    float ripple = dot(wind, vec2(cos(22.0 * s), -sin(22.0 * s)));
    float gas = across - s * (0.006 * ripple + 0.004 * sin(41.0 * s + wind.y));
    if (abs(gas) < 0.11) {
      float width = 0.005 + s * 0.017;
      float jet = gas / width;
      float knots = noise(vec2(s * 8.2 + ripple * 0.22, jet * 2.7 + s * 1.3));
      float ray = exp(-square(jet)) * (0.47 + 0.56 * knots);
      ray += exp(-square(jet * 0.37)) * (0.16 + 0.09 * knots);
      float thread = max(0.0014 + 0.0025 * s, pixel);
      float split = s * (0.039 + 0.007 * ripple);
      float strands = exp(-square((gas - split) / thread)) * 0.36
        + exp(-square((gas + split * 0.73) / thread)) * 0.24
        + exp(-square((gas + 0.004 * ripple) / thread)) * 0.53;
      float ion = launch * (1.0 - smoothstep(0.32, 1.03, s)) * exp(-1.25 * s);
      light += (vec3(0.10, 0.41, 0.97) * ray + vec3(0.36, 0.71, 1.0) * strands) * ion;
    }

    // Heavier grains retain orbital momentum. Sample in a widening, curved
    // fan so the striae diverge from the nucleus and fray at their far ends.
    float dust = (across - lag) / (0.009 + 0.106 * s);
    if (abs(dust) < 3.0 && s < 0.98) {
      float drift = dot(uSkyFlow.zw, vec2(0.42, 0.27)) * uMotion;
      float sheets = noise(vec2(s * 3.7 - drift, dust * 3.4 + s * 0.7));
      float grains = noise(vec2(s * 6.2 + 11.0, dust * 17.0 + sheets * 0.74));
      float folds = noise(vec2(s * 1.8, dust * 7.5 + s + 4.0));
      float veil = exp(-square(dust * 0.73)) * (0.18 + 0.30 * sheets);
      float plume = exp(-square((dust + 0.29) * 1.39)) * (0.41 + 0.23 * folds);
      float jets = exp(-square((dust + 0.58) * 7.0)) * 0.23
        + exp(-square((dust - 0.39 - s * 0.20) * 5.7)) * 0.14;
      float fade = launch * exp(-1.53 * s) * (1.0 - smoothstep(0.34, 0.98, s));
      light += vec3(1.0, 0.80, 0.54) * veil * fade;
      light += vec3(1.0, 0.92, 0.77) * (plume + jets) * (0.76 + 0.40 * grains) * fade;
    }
  }
  return light * uComet.w * smoothstep(0.02, 0.12, separation)
    * smoothstep(${SEA_LEVEL}, ${SEA_LEVEL + .09}, p.y);
}
`;

function random(key) {
  const n = Math.sin(key * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function halo(ctx, x, y, radius, color) {
  const bloom = ctx.createRadialGradient(x, y, 0, x, y, radius);
  bloom.addColorStop(0, 'white');
  bloom.addColorStop(.15, `rgba(${color},.55)`);
  bloom.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = bloom;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawShower(ctx, width, height, world, cloudAt, comet) {
  const t = world.seconds;
  const unit = Math.min(height, width * 1.32);
  const rx = width * (.48 + .14 * Math.sin(comet.turn));
  const ry = height * (.30 - .10 * Math.cos(comet.turn));
  const secondsPerSlot = .132;
  const current = Math.floor(t / secondsPerSlot);
  // Reconstruct only grains still ablating. Parallel trajectories converge
  // on a common radiant, with foreshortened tracks near the vanishing point.
  for (let i = current - 10; i <= current; i++) {
    const key = i * 23;
    const age = t - (i + random(key) * .95) * secondsPerSlot;
    const duration = .57 + random(key + 1) * .72;
    if (age < 0 || age >= duration || random(key + 2) > comet.shower) continue;
    const u = age / duration;
    const a = -.48 + random(key + 3) * (Math.PI + .96);
    const dx = Math.cos(a), dy = Math.sin(a);
    const distance = .07 + random(key + 4) * .32;
    const speed = (.32 + distance) * (.20 + random(key + 5) * .43);
    const reach = unit * (distance + speed * u);
    const trail = unit * speed * Math.min(u, .35 + random(key + 6) * .27);
    const x = rx + dx * reach, y = ry + dy * reach;
    if (x < 0 || x > width || y < 0 || y > height * (1 - SEA_LEVEL)) continue;
    const flash = random(key + 7) ** 4;
    const visible = smooth(0, .20, u) * (1 - smooth(.58, 1, u))
      * smooth(SEA_LEVEL, SEA_LEVEL + .12, 1 - y / height)
      * (1 - cloudAt(x / width, 1 - y / height, width / height, world)) ** 2;
    const opacity = visible * (.44 + .55 * flash) * Math.sqrt(comet.shower);
    if (opacity < .005) continue;
    const tailX = x - trail * dx, tailY = y - trail * dy;
    const gradient = ctx.createLinearGradient(x, y, tailX, tailY);
    gradient.addColorStop(0, '#fffde7');
    gradient.addColorStop(.14, '#a5e9ff');
    gradient.addColorStop(.48, 'rgba(121,172,255,.53)');
    gradient.addColorStop(1, 'rgba(255,185,115,0)');
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tailX, tailY);
    ctx.globalAlpha = opacity * .13;
    ctx.lineWidth = 3.4 + 3 * flash;
    ctx.stroke();
    ctx.globalAlpha = opacity;
    ctx.lineWidth = .75 + flash;
    ctx.stroke();
    halo(ctx, x, y, 2.4 + 6 * flash, '165,224,255');
  }
}

// A smaller set of curved streamers keeps the visitor visible if the WebGL
// context is lost. The two gradients sample cloud transmission independently.
function canvasComet(ctx, width, height, world, cloudAt, comet) {
  const [x, y, near, strength] = comet.uniform;
  const aspect = width / height;
  const [sx, sy] = projectSun(world, aspect);
  const dx = (x - sx) * aspect, dy = y - sy;
  const separation = Math.hypot(dx, dy);
  if (separation < .02) return;
  const span = Math.min(1.08, .74 * aspect + .09, (1.12 - y) / Math.max(.1, dy / separation))
    * near ** 1.55;
  const scale = span * height;
  const brightness = strength * smooth(.02, .12, separation);
  ctx.translate(x * width, (1 - y) * height);
  ctx.rotate(Math.atan2(-dy, dx));
  for (const dust of [true, false]) {
    const glow = ctx.createLinearGradient(0, 0, scale, 0);
    const rgb = dust ? '255,223,178' : '83,163,255';
    for (let j = 0; j <= 16; j++) {
      const s = j / 16;
      const lag = dust ? s * (.10 + .33 * s) : 0;
      const cx = x + span * (dx * s + dy * lag) / (separation * aspect);
      const cy = y + span * (dy * s - dx * lag) / separation;
      const alpha = (1 - cloudAt(cx, cy, aspect, world)) ** 2 * (1 - smooth(.28, 1, s)) * Math.exp(-1.6 * s);
      glow.addColorStop(s, `rgba(${rgb},${alpha})`);
    }
    ctx.strokeStyle = glow;
    for (let j = -14; j <= 14; j++) {
      const fan = j / 14;
      ctx.globalAlpha = brightness * (dust ? .058 : .043) * Math.exp(-2 * fan * fan);
      ctx.lineWidth = Math.max(.8, scale * (dust ? .015 : .004) * (.55 + random(j) * .9));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const slope = dust ? .10 + fan * .17 : fan * .047;
      ctx.quadraticCurveTo(.5 * scale, slope * .5 * scale, scale, (slope + (dust ? .33 : 0)) * scale);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = brightness * (1 - cloudAt(x, y, aspect, world)) ** 2;
  halo(ctx, 0, 0, Math.max(6, scale * .048), '103,226,209');
  halo(ctx, 0, 0, Math.max(3, scale * .014), '255,241,204');
}

export function drawComet(ctx, width, height, world, motion, cloudAt, webgl = false) {
  const comet = world.comet ?? cometAt(world);
  const shower = comet.shower > .001 && motion > .5;
  if (!shower && (webgl || comet.strength < .001)) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height * (1 - SEA_LEVEL));
  ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  if (shower) drawShower(ctx, width, height, world, cloudAt, comet);
  else canvasComet(ctx, width, height, world, cloudAt, comet);
  ctx.restore();
}
