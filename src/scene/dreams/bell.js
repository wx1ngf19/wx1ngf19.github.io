import { smooth } from '../../world/time.js?v=reverie-26';

// Concentric packets on a receding plane. Each strike sends a fresh
// compression ahead of two weaker troughs. The last front stops in flight.
export const bellSource = `
vec3 bellWater(vec3 color, vec2 p, float depth, float crest, float fleck) {
  float dt = uOmen.w;
  float z = .064 + depth;
  vec2 plane = vec2((p.x-uFocus.x)*.14 / z, .16/z-1.81);
  float r = length(plane);
  float wave = r - dt*.179;
  float rings = exp(-square(wave*3.3)) * smoothstep(0.,1.,dt) * (1.-smoothstep(8.,14.,dt));
  float phase = wave*42. + .47*fleck;
  float edge = max(0.,cos(phase));
  color *= 1.-.68*rings*(1.-edge);
  color += vec3(.63,.83,.98)*rings*edge*edge*(.12+.77*crest+.41*fleck);
  float path = exp(-square((p.x-uFocus.x)/(.083+depth)));
  float flare = smoothstep(19.,31.,uDream.w)*(1.-smoothstep(68.,83.,uDream.w));
  return color + vec3(.98,.53,.19)*path*flare*(.084+crest+.31*fleck);
}
`;

// A single optical pass over both layers bends the same island, stars,
// reflections, trees and shadows together. Only used between tolls 2–4.
const distortion = `
precision highp float;
varying vec2 vUv;
uniform sampler2D sea, land;
uniform vec4 lens;
uniform vec4 wave;

float sq(float v) { return v*v; }
float grain(float x) { return fract(sin(mod(x,213.)*35.14)*514.57); }
float yarn(float x) {
  float k = floor(x);
  return mix(grain(k),grain(k+1.),smoothstep(.0,1.,fract(x)));
}
vec3 scene(vec2 uv) {
  vec4 coast = texture2D(land,vec2(uv.x,1.-uv.y));
  return texture2D(sea,uv).rgb*(1.-coast.a) + coast.rgb;
}
void main() {
  float aspect = lens.x, force = lens.w;
  float time = wave.x, bend = wave.y, pulse = wave.z, motion = wave.w;
  vec2 center = lens.yz;
  vec2 p = vec2((vUv.x-.5)*aspect,vUv.y);
  vec2 d = p-center;
  float r = length(d);
  vec2 ray = d/max(.0001,r);
  float angle = atan(d.y,d.x+.000001);
  float scale = min(1., .46+aspect*.43);
  float ring = (.075 + .177*force + .062*bend + .009*pulse)*scale;
  float offset = r-ring;
  float u = offset / scale;
  float line = exp(-abs(u)*13.);
  float inner = 1.-smoothstep(-.021,.016,u);
  float side = sq(abs(vUv.x-.5)*2.);
  // Gate the lift at the frame edges to leave the shore attached.
  float y = p.y;
  float arch = (.94*side-.11) * bend * (.22+.78*motion);
  float shift = 1.68*arch;
  y = y / (1. + shift * (1.-y));
  vec2 q = vec2(p.x,y);
  float deflect = .041*line+.126*inner;
  float warp = force * (.31+.69*motion);
  q -= ray*deflect*scale*warp*smoothstep(.0,.14,r);
  vec2 uv = vec2(.5+q.x/aspect,q.y);
  vec3 color = scene(uv);
  float split = (.002+.009*pulse)*line*warp;
  vec2 rgb = ray*split/vec2(aspect,1.);
  color.r = scene(uv+rgb).r;
  color.b = scene(uv-rgb).b;
  color *= 1.-force*(.92*inner + .14);
  // A multitude of faint, concentric caustics forms one intensely bright
  // lip. Individual arcs drift along it until the instant time stops.
  float phase = angle*11. + time*.39;
  float bands = yarn(phase)*.74 + yarn(phase*4.1)*.38;
  float fire = yarn(phase*24.1 + u*158.);
  float ridge = u + .007*sin(angle*4.+time*.13) + .004*(bands-.5);
  float focus = exp(-abs(ridge)*291.) + .38*exp(-abs(ridge-.009)*530.);
  float shells = pow(max(.0,.5+.5*cos(174.*u + 29.*sqrt(abs(u)) - time*1.25)),10.);
  float threads = yarn(angle*128. + .23*time + 22.*ridge);
  float arc = (1.26*focus + line*(.12+.48*shells)) * (.21+.89*bands+.49*fire);
  float spokes = pow(threads,5.) * (.05+.63*bands) * exp(-abs(u)*6.);
  vec3 amber = mix(vec3(.37,.66,1.),vec3(1.,.49,.176),smoothstep(-.81,.58,sin(2.*angle+.7)));
  float horizon = smoothstep(.16,.30,y);
  color += (amber*(arc+spokes+.17*line) + vec3(1.,.91,.74)*focus*focus*.8) * force * horizon;
  color += vec3(.38,.55,.77)*pulse*.23*motion;
  gl_FragColor = vec4(color,1.);
}
`;

export function createBellLens(gl, compile, vertexSource, position) {
  const vertex = compile(gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl.FRAGMENT_SHADER, distortion);
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, position, 'aPosition');
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const location = key => gl.getUniformLocation(program, key);
  const lens = location('lens'), wave = location('wave');
  const sea = location('sea'), land = location('land');
  function texture() {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }
  const sky = texture(), coast = texture();
  const limit = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  let width = 0, height = 0;
  return {
    draw(ctx, w, h, event, motion) {
      if (Math.max(ctx.canvas.width, ctx.canvas.height) > limit) return;
      const { t, pose, hold, toll } = event;
      const force = smooth(19, 28, t) * (1 - smooth(68, 86, t));
      const bend = smooth(34, 43, t) * (1 - smooth(68, 79, t));
      const phase = event.local;
      gl.useProgram(program);
      gl.uniform4f(lens, w/h, pose[0], pose[1], force);
      gl.uniform4f(wave, phase * motion, bend, toll * (1 - hold), motion);
      gl.bindTexture(gl.TEXTURE_2D, sky);
      if (width !== gl.drawingBufferWidth || height !== gl.drawingBufferHeight) {
        width = gl.drawingBufferWidth;
        height = gl.drawingBufferHeight;
        gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, width, height, 0);
      } else gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, width, height);
      gl.uniform1i(sea, 0);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, coast);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ctx.canvas);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.uniform1i(land, 2);
      gl.activeTexture(gl.TEXTURE0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      ctx.clearRect(0, 0, w, h);
      return true;
    },
    destroy() {
      gl.deleteTexture(sky);
      gl.deleteTexture(coast);
      gl.deleteProgram(program);
    },
  };
}

// A thin shower arrives before the fourth stroke. Positions follow the
// local clock. Only the orientation of suspended drops listens to input.
export function drawStillRain(ctx, w, h, world, pointer, motion) {
  const { t, hold } = world.anomaly;
  const density = smooth(35, 49, t) * (1 - smooth(69, 80, t));
  if (!density) return;
  const size = Math.min(w,h);
  const seconds = world.seconds * (.25+.75*motion);
  const px = (.5+.5*pointer.x)*w, py = (.5-.5*pointer.y)*h;
  const count = Math.min(295, 82 + w*h/7300);
  for (let i=1; i<=count; i++) {
    const near = (i*.618034 % 1) ** 4;
    const cycle = i*.981 + seconds*(.37+.84*near);
    const f = cycle-Math.floor(cycle);
    const y = (f*1.09-.05)*h;
    const x = ((i*.4399 + Math.floor(cycle)*.613 % 1 + f*.058 + 1) % 1)*w;
    const r = Math.max(.74, size*(.00086+.0036*near));
    const direction = Math.atan2(py-y, px-x);
    const delta = Math.atan2(Math.sin(direction-1.51),Math.cos(direction-1.51));
    ctx.save();
    ctx.globalAlpha = density * (.34+.6*near) * (.49+.51*hold);
    ctx.translate(x,y);
    ctx.rotate(1.51 + delta*hold*motion);
    ctx.scale(r,r);
    ctx.lineWidth = .26;
    ctx.fillStyle = '#17405c83';
    ctx.strokeStyle = '#94dffe';
    ctx.beginPath();
    ctx.moveTo(-1.32-4*(1-hold),0);
    ctx.quadraticCurveTo(1.28,-1.48,1.36,0);
    ctx.quadraticCurveTo(1.28,1.48,-1.32-4*(1-hold),0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff2b9';
    ctx.beginPath();
    ctx.arc(.86,-.21,.37,0,Math.PI*2);
    ctx.fill();
    ctx.restore();
  }
}
