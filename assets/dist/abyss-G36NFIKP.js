import{e as P,f as z}from"./chunk-BK5L6QP5.js";var O=`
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
`,r=e=>(Math.sin(e*29.87+213.1)*7236.13%1+1)%1;function G(e,u,l,i){e.save(),e.translate(u,l),e.scale(i,i),e.fillStyle="#06121599",e.beginPath(),e.ellipse(-3,1,56,6,0,0,Math.PI*2),e.fill(),e.rotate(.17),e.fillStyle="#0c1c1e",e.strokeStyle="#142326",e.lineWidth=1.3,e.fill(new Path2D("M-56 -22 L-24 -16 L-17 -9 L-1 -12 L10 -6 L19 -12 L48 -14 L42 -8 L32 -1 L-24 4 L-43 -1 Z")),e.stroke(new Path2D("M-50 -20 Q-26 -31 -22 -67 Q-13 -35 15 -12 M-22 -67 Q-20 -32 -33 -12 M-6 -14 Q16 -16 22 -39 L42 -13")),e.strokeStyle="#101f1e",e.lineWidth=2.3,e.stroke(new Path2D("M-19 -11 L-23 -72 M-39 -50 L-10 -54 M16 -8 L23 -42 M16 -27 L31 -25 M-42 -17 L-74 -28"));for(let p=0;p<12;p++)e.fillRect(-42+7*p,-12-r(p)*9,1.8,10);e.restore()}function Q(e,u,l,i){let[p,b,q,S]=i.pose,k=Math.min(u,l),L=(1-P-p+S)*l;e.save(),e.globalAlpha=z(.64,.96,i.ebb)*(1-i.surge),G(e,.555*u-.81*b*l,L-.82*q*l,k*.00138),e.translate(.555*u+b*l*.93,L+q*l*.71),e.scale(k,k);for(let d=7;d>=0;d--){e.save(),e.translate(-.023*d,.019*d),e.scale(1+d*.12,1+d*.12),e.fillStyle="#010b0e77",e.beginPath(),e.ellipse(.002,.003,.019,.004,-.16,0,Math.PI*2),e.fill(),e.rotate((r(d)-.6)*.31);let y=.009+.035*r(4+d);e.fillStyle="#101d21",e.fillRect(-.006,-y,.011,y),e.fillStyle="#426468",e.fillRect(-.006,-y,.002,y),e.fillStyle="#839696",e.fillRect(-.006,-y,.011,8e-4),e.restore()}e.restore()}function F(e,u,l,i,p){let{t:b,rise:q,seed:S,pose:[k,L,d,y]}=i,W=Math.min(1,u/l*.98),T=L*l,C=(1-P-k+y+.43*d)*l;e.save(),e.translate(.555*u,C),e.scale(T,W*l),e.beginPath(),e.moveTo(-.86,-1.4),e.lineTo(-.86,-.05),e.quadraticCurveTo(0,.082,.86,-.05),e.lineTo(.86,-1.4),e.clip();let A=(b-65)*.025*p;for(let o=17;o>=-14;o--){let n=o*.092-A;if(Math.abs(n)>.85)continue;let v=r(o+9*S),t=(.08+(.29+v*.335)*Math.exp(-n*n*5.9))*q-Math.abs(n*n)*.2-.025;if(t<=0)continue;let f=t*(.31+r(o*31+S)*.54),h=.17+t*.49,D=n+f;e.save(),e.translate(n,0);let c=new Path2D;c.moveTo(-h*.57,.09);for(let a=0;a<=32;a++){let s=a/32,m=(.04+.053*v)*(r(o*37+a)-.5)*Math.sqrt(1-s);c.lineTo(f*s**3.7-h*.46*(1-s)+m,-t*s)}c.bezierCurveTo(f*.48,-.55*t,h*.87,-.22*t,.48*h,.07),c.closePath();let M=e.createLinearGradient(0,-.06,f,-t);M.addColorStop(0,"#02080e"),M.addColorStop(.62,"#0a212b"),M.addColorStop(.91,"#19404a"),M.addColorStop(1,"#40747a"),e.fillStyle=M,e.fill(c),e.clip(c);for(let a=0;a<46;a++){let s=(a+r(a+o))/46;e.beginPath(),e.moveTo(h*(s-.47),.022),e.quadraticCurveTo(h*(.55*s-.23),-t*(.52+.16*r(a+o)),f*(.78+s*.58),-t*(1-s*.27)),e.lineWidth=.001+r(a+o*31)*.009,e.strokeStyle=a%4?"#020b14a6":"#72bac328",e.stroke()}let E=Math.exp(-(((b-67.4)*.42+n*1.5)**2));for(let a=0;a<34;a++){let s=.18+(a+r(a+o))*.019,m=f*s**3.7-h*.39*(1-s),w=-t*s,g=r(a*91+o)*E,R=h*(.07+.16*g);e.strokeStyle=`rgba(37,214,228,${.29*g})`,e.lineWidth=.0027,e.beginPath(),e.moveTo(m,w),e.quadraticCurveTo(m+R*.58,w-t*.027,m+R,w-t*.145),e.stroke(),e.fillStyle=`rgba(175,255,249,${g})`,e.fillRect(m,w,.002+.008*g,.0024)}if(e.strokeStyle="#b4e3dc64",e.lineWidth=.003,e.stroke(c),e.restore(),!(t<.04))for(let a=0;a<59;a++){let s=r(o*27+a),m=(r(67+o*91+a*7)+b*(.56+v*.17)*p)%1,w=D-(1-s)*f*.91,g=-t*(.57+.4*s)*(1-m*m);e.fillStyle=a%3?"#7dc3ce36":"#b3e2e37a",e.fillRect(w,g,.0013+v*.0014,Math.min(-g,.008+m*m*.042))}}e.restore(),e.save(),e.translate(.555*u,C),e.scale(T,d*l);for(let o=0;o<59;o++){let n=(r(o)-.5)*1.41,v=(r(o+S)+b*p*.22)%1,t=.095-n*n*.28-.38*v+.15*(r(o+2)-.5),f=.09+v*.24,h=e.createRadialGradient(n,t,0,n,t,f);h.addColorStop(0,o%3?"#306c79b8":"#0d3246b8"),h.addColorStop(1,"#34637500"),e.save(),e.globalAlpha*=.48*Math.sin(v*Math.PI),e.fillStyle=h,e.fillRect(n-f,t-f,f*2,f*2),e.restore()}e.restore()}function j(e,u,l,i,p){i.ebb>.64&&Q(e,u,l,i),!(i.rise<=0)&&(e.save(),e.globalAlpha=z(0,.38,i.rise)*(1-i.surge),F(e,u,l,i,p),e.restore())}export{O as default,j as drawAbyss};
