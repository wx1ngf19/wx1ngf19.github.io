import{d as b}from"./chunk-7PCJS6NA.js";var g=`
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
`;function q(e,d,p,m,t,a){e.save(),e.translate(d,p),e.scale(m,t);let l=e.createRadialGradient(0,0,0,0,0,1);l.addColorStop(0,"#ffffdd"),l.addColorStop(.22,"#d6ffef87"),l.addColorStop(1,"#7de7fc00"),e.globalAlpha*=a,e.fillStyle=l,e.fillRect(-1,-1,2,2),e.restore()}function C(e,d,p,m){let{focus:[t,a,l,h],beam:n,lock:v,pose:s}=m;if(n<.001)return;let c=Math.hypot(h-a,l-t),o=s[2]*p,r=(.095-.046*v)*o;e.save(),e.globalCompositeOperation="lighter",e.globalAlpha=n,e.save(),e.translate(t,a),e.rotate(Math.atan2(a-h,t-l)+Math.PI/2);let i=e.createLinearGradient(0,0,0,c);i.addColorStop(0,"#d9fff868"),i.addColorStop(.57,"#91e5fb33"),i.addColorStop(1,"#76dfff13"),e.fillStyle=i;for(let f=1;f<=9;f++){let u=r*(.1+f*.17);e.globalAlpha=n*(.49-f*.047),e.beginPath(),e.moveTo(-o*.009,0),e.lineTo(-u,c),e.lineTo(u,c),e.lineTo(o*.009,0),e.fill()}e.restore(),q(e,t,a,o*.119,o*.096,.91),q(e,t,a,o*.024,o*.023,1),q(e,l,h,r*1.94,r*(.43+.97*v),.59),e.restore()}function x(e,d,p,m,t){let{t:a,seed:l}=m,h=b(10,20,a)*(1-b(49,66,a));if(h<.001)return;let n=Math.min(d,p),v=(.26+.007*(a-14))*d;e.save(),e.fillStyle="#001524";for(let s=1;s<=54;s++){let c=s*.618034%1,o=s*.4371%1,r=a*t,i=b(28-o*5,49-o*5,a),f=(.0015+c*.004)*n,u=v+n*((o-.5)*.29-.42*i+.026*Math.sin(r*.28+s)),w=p*(.56+.042*Math.sin(r*.17+l))+n*((s*.3823%1-.5)*(.077+.16*i)+.015*Math.sin(r*.58+s*2));e.save(),e.translate(u,w),e.rotate(.13*Math.sin(r*.74+s)+.31*(i-.33)),e.scale(f,f),e.globalAlpha=h*(.32+.54*c),e.beginPath(),e.ellipse(0,0,1,.3,0,0,Math.PI*2),e.moveTo(.68,0),e.lineTo(1.51,-.42),e.lineTo(1.47,.39),e.fill(),e.restore()}e.restore()}export{g as default,x as drawSchool,C as drawSounding};
