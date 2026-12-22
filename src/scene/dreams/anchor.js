// Each link is a round bar swept around two straights and two semicircles.
// Successive planes turn a quarter turn. Resolve both front depths at a
// crossing so the far leg actually passes through the neighbouring eye.
export const anchorSource = `
vec4 chainBar(vec2 p, float id, float angle) {
  if (id > .1 || abs(p.y) > .404 || abs(p.x) > .25) return vec4(-1.);
  float cs = cos(angle), sn = sin(angle);
  vec2 q = vec2(abs(p.x), max(0., abs(p.y)-.164));
  float a = atan(q.y * cs, q.x + .00001);
  vec2 ab = vec2(cs, 1.) * .166;
  // Two closest-point corrections on the foreshortened turn.
  for(int i=0;i<2;i++) {
    vec2 arm = vec2(cos(a),sin(a));
    vec2 tangent = ab * vec2(-arm.y,arm.x);
    a = clamp(a + dot(q - ab*arm,tangent) / dot(tangent,tangent),0.,1.570796);
  }
  vec2 rail = ab * vec2(cos(a),sin(a));
  vec2 normal = (q-rail) * sign(p) / .064;
  float r = length(normal);
  float z = sign(p.x) * sn * rail.x / cs + .064 * sqrt(max(0.,1.-r*r));
  return vec4(r < 1.05 ? z : -1., normal, r);
}

vec3 chainSky(vec3 skyColor, vec2 p) {
  float t = uDream.w, weight = uOmen.y;
  float y = p.y - .205;
  float x = p.x - uFocus.x;
  float pitch = .532;
  float a = uFocus.y;
  vec2 q = rotation(a) * vec2(x,y) / uFocus.z;
  float v = q.y - pitch * uFocus.w + .405;
  float id = floor(v / pitch);
  float twist = .47 + .091 * sin(.163*t) * uMotion;
  float angle = twist - 1.570796 * mod(id,2.);
  vec4 nearBar = chainBar(vec2(q.x,v-id*pitch), id, angle);
  vec4 farBar = chainBar(vec2(q.x,v-(id+1.)*pitch), id+1., angle + (mod(id,2.)-.5)*3.141593);
  vec4 bar = nearBar.x >= farBar.x ? nearBar : farBar;
  vec2 air = vec2(x * 3.6 - .043 * t, y * 7.5);
  float tear = exp(-square(q.x*3.)) * smoothstep(.09,.46,y) * uOmen.z;
  air.y -= tear * (.86+.69*uGaze.x);
  float cloud = fbm(air + uStorySeed * 17.);
  float wisp = fbm(air * vec2(2.1,3.8) + cloud * 2.3 - t * .04);
  float back = exp(-square((y - .26) * 2.8) - square((x + .32) * 1.45));
  vec3 haze = mix(vec3(.10,.185,.202),vec3(1.,.69,.41),back);
  vec3 bank = mix(vec3(.029,.079,.106),haze,clamp(cloud + .5*wisp - .11,0.,1.));
  bank += vec3(.97,.59,.34) * back * smoothstep(.46,.79,cloud) * .44;
  vec3 scene = mix(skyColor, bank, .89);
  if (bar.x > -.5) {
    vec3 n = vec3(bar.yz,sqrt(max(0.,1.-bar.w*bar.w)));
    vec2 metal = vec2(q.x,v);
    float scale = fbm(metal * 34. + n.xy * 1.7);
    float rust = fbm(metal * 152. + 3.8*scale);
    float salt = noise(metal * 490. + rust * 4.);
    float scar = noise(metal*vec2(200.,11.) + n.x * 1.6);
    float pits = smoothstep(.25,.76, .52*scale + .36*rust + .21*scar);
    float sun = max(0.,dot(n,vec3(-.91,.35,.21)));
    float rim = pow(max(0.,1.-n.z),1.6);
    float wet = pow(max(0.,dot(n,vec3(-.71,.26,.652))),19.);
    float weld = exp(-abs(abs(fract(v/pitch+.5)-.5)-.147)*180.);
    vec3 iron = mix(vec3(.026,.053,.061),vec3(.192,.084,.037),pits);
    iron *= (.14 + 1.52*sun) * (.18 + .74*scale + .76*salt + .32*scar);
    iron += vec3(.82,.61,.37) * (sun*rim*.9 + wet*.36 + weld*.14) * (rust + .27*salt);
    iron += vec3(.20,.36,.41) * max(n.x,0.) * (.74*rim + .28*scar*scar);
    iron *= .5 + .5*smoothstep(.0,.095,abs(nearBar.x-farBar.x));
    float edge = bar.w + (rust-.47)*.067 + (salt-.5)*.021;
    float aa = .96/(uResolution.y*.064*uFocus.z);
    scene = mix(scene,iron,1.-smoothstep(1.-aa,1.+aa,edge));
  }
  // Streams fall vertically in the world frame as the link rises on an
  // incline. Break the sheets into ropes, then into spray near the water.
  float flow = t * (.45 + .55 * uMotion);
  float tx = x/uFocus.z - a*.24 + .006*sin(17.*y+flow) + .003*(cloud-.5);
  float sheet = noise(vec2(tx*102.,y*3.+flow*1.9));
  float spray = noise(vec2(tx*440.,sqrt(max(y,0.))*6.+flow*4.));
  float hanging = smoothstep(.09,.20,uFocus.w*pitch-y/uFocus.z);
  float fall = exp(-square(tx/.19)) * exp(-y*3.4) * hanging;
  vec3 brine = vec3(.65,.8,.78);
  scene += brine * fall * (.065 + smoothstep(.39,.95,sheet)*(.19+.82*spray*spray));
  float torn = smoothstep(.43,.82,.71*cloud+.42*wisp);
  float scud = torn * (.35+.56*smoothstep(.32,.76,y)) * (1.-.69*tear);
  float spindrift = exp(-y*(8.+17.*(1.-cloud))) * (.33 + .76*wisp + .46*uOmen.w);
  float ceiling = smoothstep(.57,.85,y+.12*cloud);
  float closing = smoothstep(76.,94.,t) * (1.32 + cloud);
  float veil = clamp(max(scud,ceiling)+spindrift+closing,0.,1.);
  scene = mix(scene,mix(bank,brine,.47+.36*wisp),veil*.86);
  scene = mix(scene,bank,smoothstep(.28,1.45,closing));
  return mix(skyColor,scene,weight);
}

vec3 chainSea(vec3 color, vec2 p, float depth, float crest, float chop, float lace) {
  float x = p.x-uFocus.x;
  float r = length(vec2(x,depth*4.3)) + .014*chop;
  float t = uDream.w;
  float longWave = mod(t-9.,19.)*.059;
  float wall = exp(-square((r-longWave)*13.)) * smoothstep(.0,.11,longWave)
    * (1.-smoothstep(.69,1.08,longWave)) * uOmen.z;
  float plume = exp(-square(x / (.275*uFocus.z + depth))) * exp(-depth*41.);
  float light = exp(-square((x+.35+depth*chop)/.26));
  vec3 water = color*vec3(.48,.55,.56);
  water += vec3(.88,.48,.21) * light * (.07+.63*crest+.12*lace);
  water += vec3(.58,.71,.69) * (wall*(.12+.68*crest+.41*lace) +
    plume*(.42+.31*lace+.32*uGaze.x)*uOmen.z);
  return mix(color,water,uOmen.y);
}
`;

// Parabolic jets thrown clear of the two sides of the rising link.
export function drawSpindrift(ctx, width, height, event, motion) {
  const { t, pull, shock, pose: [x,, scale] } = event;
  if (pull <= .002) return;
  const size = Math.min(1, width / height);
  ctx.save();
  ctx.translate(width * .5 + height * x, height * .795);
  ctx.scale(height, height);
  ctx.fillStyle = '#e1e6d8';
  for (let i = 1; i <= 260 * size; i++) {
    const key = i * .618034 % 1;
    const side = i % 2 === 0 ? 1 : -1;
    const f = (key + t * (.39 + .29 * key) * (.32 + .68 * motion)) % 1;
    const dx = side * scale * (.04 + .16 * (i * .413 % 1) + .14 * f);
    const dy = (.046 + .046 * shock) * (i * .733 % 1) * f * (f - 1) * 4;
    ctx.globalAlpha = pull * (.2 + .5 * key) * Math.sin(Math.PI * f);
    ctx.fillRect(dx, dy, .0008 + key * .0017, .0012 + key * .0025);
  }
  ctx.restore();
}
