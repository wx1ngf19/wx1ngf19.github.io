import { smooth } from '../../world/time.js?v=reverie-26';

// A second surface seen from below. Project ripples towards a vanishing
// line, then refract the hull and the turning screw through the same field.
export const pelagosSource = `
vec3 upperSea(vec3 skyColor, vec2 p, float aspect) {
  float t = uDream.w, deep = uOmen.y;
  float flow = t * (.24 + .76 * uMotion);
  float h = p.y - .205;
  vec2 sea = vec2(p.x, .68) / (h + .34);
  vec2 swell = sea * vec2(4.,6.) + vec2(flow*.066,flow*.037);
  float ripple = fbm(swell);
  float swell2 = fbm(swell*2.9 + ripple*2.8 - vec2(.1,.06)*flow);
  float crest = abs(swell2-.52 + .25*(ripple-.5));
  float braid = exp(-crest*33.) + .39*exp(-crest*9.);
  float lens = smoothstep(.04,.78,h);
  float column = (p.x-.31*aspect)/(1.49-p.y) + .03*ripple;
  float rays = noise(vec2(column*17.+flow*.12,3.))+.48*noise(vec2(column*68.,flow*.21));
  float sun = exp(-square((column+.063)*1.7));
  vec3 seaColor = mix(vec3(.006,.048,.088),vec3(.018,.385,.462),lens*(.26+ripple));
  vec3 white = vec3(.52,1.,.91);
  seaColor += white * lens * (.15+.76*sun) * (braid*.41 + .47*swell2);
  seaColor += vec3(.21,.60,.72) * (1.-lens) * exp(-square((h-.08)*9.))*.35;
  vec2 d = (p-uFocus.xy) / uFocus.z;
  d += vec2(swell2-.48,ripple-.47) * (.002+.008*lens) * uMotion;
  vec2 q = vec2(d.x,d.y + d.x*.105);
  float lengthToBow = (1.52*aspect+.76)/uFocus.z;
  float bow = smoothstep(-lengthToBow,-lengthToBow+.85,q.x);
  float overhang = smoothstep(-.86,.04,q.x);
  float keel = -.143 + .415 * overhang + .35*(1.-bow);
  float top = .585 - .29 * square(max(q.x+.37,0.)) - .24*(1.-bow);
  float prow = q.x+lengthToBow - .088*square((q.y-.42)*4.3);
  float edge = min(min(q.y-keel,top-q.y),min(.27-q.x-.42*(q.y-.2),prow));
  float skeg = min(.043+.042*q.y-abs(q.x-.196+q.y*.11),min(q.y+.195,.342-q.y));
  float shaft = min(.032 - abs(q.y),min(-q.x,q.x+.75));
  float bracket = min(.046 - abs(q.x+.358+q.y*.33),min(q.y+.024,.234-q.y));
  float shell = max(edge,max(skeg,max(shaft,bracket)));
  float aa = .94/(uResolution.y*uFocus.z);
  float hull = smoothstep(-aa,aa,shell);
  vec2 metal = vec2(q.x,(q.y-keel)*.66);
  metal.y += .17*q.x;
  float scales = plate(metal*vec2(8.,27.));
  float ribs = plate(metal*vec2(33.,84.));
  float stripe = exp(-square((q.y-keel-.017)*326.));
  vec3 iron = vec3(.009,.033,.046)*(.43+.69*scales+.44*ribs);
  iron += vec3(.066,.158,.15) * (exp(-abs(shell)*118.) + .43*stripe);
  iron += vec3(.13,.59,.61) * smoothstep(.19,.55,q.y) * (.3+scales) * (.1+.55*braid);
  float lights = exp(-square((q.y-keel-.044)*317.)) * step(.87,fract(q.x*29.));
  iron += vec3(1.,.69,.29)*lights*step(0.,edge);
  seaColor = mix(seaColor,iron,hull);

  // Skewed, twisted blades accelerate water aft. Helical filaments wind
  // downstream, with their pitch set by the same shaft speed.
  float spin = flow*1.02;
  vec2 screw = vec2(q.x * 1.49,q.y) / .251;
  float radius = length(screw);
  float bearing = atan(screw.y,screw.x+.00001);
  float spiral = bearing - spin - .78*radius*radius;
  float path = fract(spiral*.795775+.5) - .5;
  float breadth = .319 * sqrt(max(0.,1.-square((radius-.476)*1.91)));
  float edgeB = min((breadth-abs(path))*radius,1.-radius);
  float blade = smoothstep(-aa*3.,aa*3.,edgeB);
  float shine = exp(-abs(edgeB)*61.) * (.58+.42*cos(bearing-1.3));
  float face = smoothstep(-.31,.38,path) * (.35+.32*sin(bearing-.3));
  vec3 bronze = vec3(.011,.024,.029) + vec3(.153,.116,.049) * face;
  bronze += vec3(.56,.91,.77) * shine + vec3(.15,.39,.42) * face * braid * .43;
  float hub = length((q-vec2(.023,0.))*vec2(.71,1.));
  float boss = smoothstep(-aa,aa,.049-hub);
  float shaftLight = exp(-square((hub-.041)*420.)) + .23*smoothstep(.005,.04,q.y);
  bronze = mix(bronze,vec3(.023,.045,.048)+vec3(.38,.31,.16)*shaftLight,boss);
  float solid = max(blade,boss);
  seaColor = mix(seaColor,bronze,solid);
  float aft = max(0.,q.x);
  float wake = smoothstep(.025,.21,aft)*exp(-aft*1.56);
  float tip = sin(spin-aft*23.);
  float v = q.y/(.26+.13*aft) + .17*(swell2-.47);
  float thread = exp(-abs(v-tip)*25.) + exp(-abs(v+.75*tip)*35.);
  float cavitation = noise(vec2(107.*(q.x-flow*.046),221.*q.y));
  float foam = smoothstep(.38,.84,cavitation+.26*ripple);
  seaColor += white * foam * (wake*(.22*exp(-v*v)+.6*thread)
    + .35*exp(-abs(radius-1.)*34.)*step(.1,path)) * (1.-solid) * (1.-.73*hull) * uOmen.z;
  float shadow = max(hull,solid);
  seaColor += vec3(.22,.61,.69) * (rays*.87) * (.12+.56*sun) *
    (.17 + .83*lens) * (1.-shadow*.83);
  seaColor = mix(seaColor,vec3(.007,.067,.091),.52*exp(-h*4.));
  return mix(skyColor,seaColor,deep);
}
`;

function halo(ctx, x, y, rx, ry, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  aura.addColorStop(0, '#ffffdd');
  aura.addColorStop(.22, '#d6ffef87');
  aura.addColorStop(1, '#7de7fc00');
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = aura;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

export function drawSounding(ctx, width, height, event) {
  const { focus: [x, y, target, aim], beam, lock, pose } = event;
  if (beam < .001) return;
  const reach = Math.hypot(aim-y, target-x);
  const scale = pose[2] * height;
  const spread = (.095 - .046 * lock) * scale;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = beam;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(y-aim,x-target)+Math.PI/2);
  const light = ctx.createLinearGradient(0,0,0,reach);
  light.addColorStop(0,'#d9fff868');
  light.addColorStop(.57,'#91e5fb33');
  light.addColorStop(1,'#76dfff13');
  ctx.fillStyle = light;
  for (let i=1; i<=9; i++) {
    const radius = spread * (.1 + i*.17);
    ctx.globalAlpha = beam * (.49 - i*.047);
    ctx.beginPath();
    ctx.moveTo(-scale*.009,0);
    ctx.lineTo(-radius,reach);
    ctx.lineTo(radius,reach);
    ctx.lineTo(scale*.009,0);
    ctx.fill();
  }
  ctx.restore();
  halo(ctx,x,y,scale*.119,scale*.096,.91);
  halo(ctx,x,y,scale*.024,scale*.023,1);
  halo(ctx,target,aim,spread*1.94,spread*(.43+.97*lock),.59);
  ctx.restore();
}

// A small school crosses beneath the keel. The leading edge of the
// pressure wave splits it, with a delay from the front to the tail.
export function drawSchool(ctx, width, height, event, motion) {
  const { t, seed } = event;
  const opacity = smooth(10, 20, t) * (1 - smooth(49, 66, t));
  if (opacity < .001) return;
  const size = Math.min(width, height);
  const cx = (.26 + .007 * (t - 14)) * width;
  ctx.save();
  ctx.fillStyle = '#001524';
  for (let i = 1; i <= 54; i++) {
    const z = i * .618034 % 1;
    const lead = i * .4371 % 1;
    const time = t * motion;
    const scatter = smooth(28 - lead * 5, 49 - lead * 5, t);
    const s = (.0015 + z * .004) * size;
    const x = cx + size * ((lead-.5)*.29 - .42*scatter + .026*Math.sin(time*.28+i));
    const y = height*(.56+.042*Math.sin(time*.17+seed))
      + size*((i*.3823%1-.5)*(.077+.16*scatter)+.015*Math.sin(time*.58+i*2));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(.13*Math.sin(time*.74+i)+.31*(scatter-.33));
    ctx.scale(s, s);
    ctx.globalAlpha = opacity * (.32+.54*z);
    ctx.beginPath();
    ctx.ellipse(0,0,1,.30,0,0,Math.PI*2);
    ctx.moveTo(.68,0);
    ctx.lineTo(1.51,-.42);
    ctx.lineTo(1.47,.39);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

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
