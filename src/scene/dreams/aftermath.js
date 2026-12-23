import { smooth } from '../../world/time.js?v=reverie-27';
import { shoreGeometry } from '../geometry/shore.js?v=reverie-8';

// Residual wakes use the original bearing, seed and age, including on a
// first visit after the encounter. Glass bubbles and stranded timbers
// live on the foreground canvas, the other traces in the reflected sky.
const marks = { transit: 1, observer: 2, abyss: 4, roche: 5, anchor: 6, bell: 8,
  lastlight: 9, harvest: 10, perihelion: 12 };
const quiet = [0, 0, 0, 0];

export function wakeState(world) {
  const wake = world.memory.wake;
  const mark = marks[wake?.kind];
  if (!mark) return quiet;
  const shade = 1 - .92 * (world.dream?.strength ?? 0);
  const brightness = wake.fade * shade * (wake.kind === 'bell' ? wake.pulse ?? 0 : 1);
  return [mark, brightness, wake.seed, wake.age];
}

export const aftermathSource = `
uniform vec4 uAfter;
uniform vec4 uScar;

float hexRadius(vec2 p) {
  p = abs(p);
  return max(p.y,dot(p,vec2(.8660254,.5)));
}

vec3 newborn(vec2 q, float bloom) {
  float r = length(q);
  vec2 axes = abs(rotation(.19)*q);
  float spikes = exp(-min(axes.x,axes.y)*1490. - r*15.);
  float core = exp(-r*650.)*3. + .72*exp(-r*108.);
  return vec3(1.,.83,.58)*(core+spikes*.94) + vec3(.3,.58,.97)*bloom*exp(-r*11.);
}

vec3 lingeringSky(vec2 p, float aspect, float night) {
  float seed = uAfter.z, age = uAfter.w;
  if (uAfter.x == 12.) {
    float h = max(0.,p.y-.205);
    float wind = age * .012;
    float streak = fbm(vec2(p.x*3.+wind,h*23.+seed*17.));
    float dust = exp(-h*6.) * smoothstep(.16,.87,streak) * (.12+.85*uWorld.z+.33*uWorld.x);
    return vec3(.87,.172,.046)*dust*uAfter.y;
  }
  float air = uAfter.y * (night + uWorld.z*.23);
  if (air < .001) return vec3(0.);
  if (uAfter.x == 9.) {
    vec2 point = vec2((seed-.5)*.31*min(1.,aspect),.61);
    return air * newborn(p-point,.12) * (.8+.16*cos(age*.48));
  }
  if (uAfter.x == 5.) {
    // Sheared grains from the fractured moon. Gaps open between the
    // filaments while the fastest pieces pull ahead of the dust.
    float x = p.x;
    float axis = .21 + seed*.22;
    float orbit = .619 + .066*sin(age*.008) + sin(axis)*x - .23*x*x;
    float z = (p.y-orbit) / (.025+.024*exp(-age*.002));
    if (abs(z) > 3.) return vec3(0.);
    float d = x-age*.0027;
    float cloud = fbm(vec2(d*5.,z*4.));
    float thread = exp(-square((z-.46)*11.)) + .67*exp(-square((z+.25)*19.));
    float gap = smoothstep(.01,.11,abs(z-.12));
    float dust = exp(-z*z)*gap*(.11+.52*cloud*cloud);
    float rocks = pinpricks(vec2(d-.0014*age,p.y-orbit),142.)*exp(-z*z);
    vec3 copper = mix(vec3(.47,.66,.89),vec3(1.,.47,.16),.57+.37*sin(x*3.+age*.005));
    return air * (copper * (dust+.29*thread*cloud) + vec3(.96,.75,.52)*rocks);
  }
  if (uAfter.x == 2.) {
    vec2 eye = vec2(.18*sin(seed*27.+age*.011)*min(aspect,1.),.60+.095*sin(age*.014));
    float r = length(p-eye);
    float blink = pow(max(0.,cos(age*.21)),6.);
    return vec3(1.,.205,.049) * air * (.46+.54*blink) * (exp(-r*65.)*.54+exp(-r*620.));
  }
  if (uAfter.x == 1.) {
    // A distant, vanishing line of running lights on the old course.
    vec2 q = p-vec2((.5-fract(age*.004))*aspect,.32+.071*seed);
    float train = exp(-square(q.x*9.)) * exp(-square((q.y+.118*q.x)*638.));
    float lamp = pow(.5+.5*cos(q.x*209.),9.);
    return vec3(1.,.62,.28)*air*lamp*train*.84;
  }
  return vec3(0.);
}

vec3 lingeringSea(vec3 color, vec2 p, float aspect, float depth, float chop, float crest, float fleck) {
  float seed = uAfter.z, age = uAfter.w;
  if (uAfter.x == 8.) {
    float r = length(vec2(p.x, (depth-.061)*4.));
    float wake = exp(-r*3.)*max(0.,sin(103.*r-3.*age+chop));
    return color+vec3(.29,.56,.71)*wake*uAfter.y;
  }
  if (uAfter.x != 6. && uAfter.x != 4.) return color;
  float scale = min(1.,aspect);
  float x = p.x - (uAfter.x == 6. ? (.09+.07*seed)*scale*scale : 0.);
  vec2 q = vec2(x/scale + .014*chop,(depth-.048)*5.1);
  float r = length(q);
  float a = atan(q.y,q.x+.00001);
  float eddies = cos(3.*a + r*84. + age*.58);
  float turn = exp(-square(r*5.6));
  float churn = turn * smoothstep(.29,.93,eddies) * (.22+.71*fleck);
  float seam = 0.;
  if (uAfter.x == 6.) {
    float track = abs(q.x + depth*(1.24+seed) + .042*sin(depth*34.+age*.06));
    seam = exp(-square((track-.021-depth*.18)/(.014+.14*depth))) * smoothstep(.026,.081,depth);
  }
  float storm = uAfter.y*(1.-.59*uSkyFlow.x)*smoothstep(.001,.02,depth);
  vec3 foam = mix(vec3(.093,.27,.31),vec3(.41,.69,.72),uWorld.x);
  return color*(1.-.61*turn*storm)+storm*foam*(.59*churn+seam*(.075+.16*fleck+.35*crest));
}
`;

// The closest, fastest bubbles are sparsest. Their little inverted
// reflections keep rising for several days after the surface closes.
export function drawBubbles(ctx, w, h, world, motion) {
  const event = world.anomaly;
  const wake = world.memory.wake;
  const deep = event?.deep ?? 0;
  const after = wake?.kind === 'pelagos' ? wake.fade : 0;
  if (deep + after < .001) return;
  const seconds = world.seconds * (.38 + .62*motion);
  const size = Math.min(w,h);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 1; i <= 126; i++) {
    const z = (i*.618034 % 1) ** 3;
    const k = seconds * (.044 + .086*z) + i*.717;
    const u = k - Math.floor(k);
    const x = w * ((i*.3817 + Math.floor(k)*.137 % 1 + 1) % 1)
      + size * (.019*Math.sin(5*u+i) + .035*u);
    const y = h * (.792 - u*.83);
    const r = Math.max(.75, size*(.00085 + .0053*z));
    ctx.globalAlpha = Math.min(1,deep + (i<35 ? after*.80 : 0))
      * smooth(0,.14,u) * (1-smooth(.9,1,u)) * (.3+.52*z);
    ctx.strokeStyle = '#cffff8';
    ctx.lineWidth = Math.max(.45,r*.18);
    ctx.beginPath();
    ctx.arc(x,y,r,3.45,5.22);
    ctx.stroke();
    ctx.strokeStyle = '#093a4d';
    ctx.beginPath();
    ctx.arc(x,y,r,.55,2.78);
    ctx.stroke();
  }
  ctx.restore();
}

// The last pool of firelight shrinks to a coal. Clear just the canvas
// silhouettes, leaving the new star and its reflection free to reappear.
export function drawBlackout(ctx, w, h, event) {
  if (!event.dark) return;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = event.dark;
  if (event.kind === 'lastlight') {
    const { fire } = shoreGeometry(w, h);
    const r = fire.size * (6.2 - 4.8 * event.coal);
    const light = ctx.createRadialGradient(fire.x, fire.y, 0, fire.x, fire.y, r);
    light.addColorStop(0, `rgba(0,0,0,${event.coal})`);
    light.addColorStop(.28, `rgba(0,0,0,${.05+.95*event.coal})`);
    light.addColorStop(1, '#000');
    ctx.fillStyle = light;
  } else ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// A single missing cell follows the same bearing in the procedural band
// and the much brighter point-star catalogue on the foreground canvas.
export function cellTransmission(scar, x, y, w, h) {
  if (!scar?.[3]) return 1;
  const dx = Math.abs((x-w*.5)/h-scar[0]), dy = Math.abs(1-y/h-scar[1]);
  const r = Math.max(dy, .8660254*dx+.5*dy)/scar[2];
  return 1 - scar[3]*(1-smooth(.97,1.07,r));
}
