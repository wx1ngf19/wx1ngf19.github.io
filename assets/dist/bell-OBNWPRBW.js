import{f as i}from"./chunk-D26NVDSV.js";var I=`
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
`,S=`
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
`;function k(e,n,f,m){let l=n(e.VERTEX_SHADER,f),u=n(e.FRAGMENT_SHADER,S),t=e.createProgram();if(e.attachShader(t,l),e.attachShader(t,u),e.bindAttribLocation(t,m,"aPosition"),e.linkProgram(t),e.deleteShader(l),e.deleteShader(u),!e.getProgramParameter(t,e.LINK_STATUS))return e.deleteProgram(t),null;let o=a=>e.getUniformLocation(t,a),T=o("lens"),R=o("wave"),_=o("sea"),P=o("land");function E(){let a=e.createTexture();return e.bindTexture(e.TEXTURE_2D,a),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),a}let x=E(),r=E(),d=e.getParameter(e.MAX_TEXTURE_SIZE),s=0,c=0;return{draw(a,v,h,p,y){if(Math.max(a.canvas.width,a.canvas.height)>d)return;let{t:b,pose:U,hold:A,toll:w}=p,D=i(19,28,b)*(1-i(68,86,b)),L=i(34,43,b)*(1-i(68,79,b)),M=p.local;return e.useProgram(t),e.uniform4f(T,v/h,U[0],U[1],D),e.uniform4f(R,M*y,L,w*(1-A),y),e.bindTexture(e.TEXTURE_2D,x),s!==e.drawingBufferWidth||c!==e.drawingBufferHeight?(s=e.drawingBufferWidth,c=e.drawingBufferHeight,e.copyTexImage2D(e.TEXTURE_2D,0,e.RGB,0,0,s,c,0)):e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,s,c),e.uniform1i(_,0),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,r),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,a.canvas),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.uniform1i(P,2),e.activeTexture(e.TEXTURE0),e.drawArrays(e.TRIANGLES,0,3),a.clearRect(0,0,v,h),!0},destroy(){e.deleteTexture(x),e.deleteTexture(r),e.deleteProgram(t)}}}function G(e,n,f,m,l,u){let{t,hold:o}=m.anomaly,T=i(35,49,t)*(1-i(69,80,t));if(!T)return;let R=Math.min(n,f),_=m.seconds*(.25+.75*u),P=(.5+.5*l.x)*n,E=(.5-.5*l.y)*f,x=Math.min(295,82+n*f/7300);for(let r=1;r<=x;r++){let d=(r*.618034%1)**4,s=r*.981+_*(.37+.84*d),c=s-Math.floor(s),a=(c*1.09-.05)*f,v=(r*.4399+Math.floor(s)*.613%1+c*.058+1)%1*n,h=Math.max(.74,R*(86e-5+.0036*d)),p=Math.atan2(E-a,P-v),y=Math.atan2(Math.sin(p-1.51),Math.cos(p-1.51));e.save(),e.globalAlpha=T*(.34+.6*d)*(.49+.51*o),e.translate(v,a),e.rotate(1.51+y*o*u),e.scale(h,h),e.lineWidth=.26,e.fillStyle="#17405c83",e.strokeStyle="#94dffe",e.beginPath(),e.moveTo(-1.32-4*(1-o),0),e.quadraticCurveTo(1.28,-1.48,1.36,0),e.quadraticCurveTo(1.28,1.48,-1.32-4*(1-o),0),e.fill(),e.stroke(),e.fillStyle="#fff2b9",e.beginPath(),e.arc(.86,-.21,.37,0,Math.PI*2),e.fill(),e.restore()}}export{k as createBellLens,I as default,G as drawStillRain};
