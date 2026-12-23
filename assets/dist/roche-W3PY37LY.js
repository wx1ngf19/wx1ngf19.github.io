import{f as P}from"./chunk-RARHAX2Z.js";import{e as L,f as d}from"./chunk-D26NVDSV.js";var D=`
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
`,p=e=>(Math.sin(e*43.23+14)*9763.51%1+1)%1,C;function A(e){if(C?.seed===e)return C.grains;let t=Array.from({length:2100},(i,a)=>{let r=a+113*e,n=p(r)*2-1,m=(p(r+19)*2-1)*Math.sqrt(1-n*n),f=n+.35*(p(r+80)-.5),o=a%23===0?.009+.051*p(r+20)**3:.0011+.006*p(r+9)**4;return{side:n,z:m,drift:-1.5*f,start:p(r+21),size:o,spin:2*p(r+5)-1}});return C={seed:e,grains:t},t}function O(e,t,i,a){e.save(),e.rotate(i),e.scale(t,t),e.fillStyle="#1c1215",e.beginPath(),e.moveTo(-1,-.36),e.lineTo(-.51,-.78),e.lineTo(.64,-.59),e.lineTo(1,.29),e.lineTo(.34,.72),e.lineTo(-.88,.54),e.closePath(),e.fill(),e.fillStyle=a?"#ffbc66":"#b8411b",e.beginPath(),e.moveTo(-1,-.36),e.lineTo(-.51,-.78),e.lineTo(.64,-.59),e.lineTo(-.14,-.32),e.lineTo(-.68,.19),e.fill(),e.restore()}function R(e,t,i,a,r){let{pose:[n,m,f],gaze:[o],spread:q,seed:v,light:z}=a,M=Math.max(0,(a.t-46)/32),T=f*t,h=Math.cos(o),g=Math.sin(o),j=Math.floor(2100*Math.min(1,i/920)*(.48+r*.52)),b=A(v);for(let c=0;c<j;c++){let s=b[c],l=M-s.start*.29;if(l<=0)continue;let u=s.side*1.32-s.drift*l*(2.6+.9*s.spin),w=s.z*(.8-.48*d(0,1.6,l))-.059*u*u*Math.min(q,.68)+l*.23*s.spin,y=i*.5+(n+f*(h*u-g*w))*t,k=(1-m-f*(h*w+g*u))*t;if(y<-.08*i||y>1.08*i||k<-.08*t||k>.79*t)continue;let S=Math.max(.48,s.size*T*(.81+.4*l));e.globalAlpha=d(0,.22,l)*z*(.84+.15*s.spin)*(1-d(.51,.65,k/t)),S<2.6?(e.fillStyle=c%4===0?"#211217":c%3?"#ff8a37":"#ffe29a",e.fillRect(y,k,S*1.4,S)):(e.save(),e.translate(y,k),O(e,S,s.spin*(4+r*l*5),c%3===0),e.restore())}}function E(e,t,i,a,r,n,m,f){let o=Math.min(i,t*1.45),q=(.52+(n-2)*.095)*i,v=Math.min(0,a),z=r*t+v*.315*o,M=q+v*.235*o;e.save(),e.translate(z,M),e.rotate(.64);let T=d(-2.12,-.23,a)*(1-d(-.03,.75,a))*(.35+.65*f);e.globalAlpha=T,e.globalCompositeOperation="lighter";let h=o*(.24+n*.097),g=e.createLinearGradient(-h,0,0,0);g.addColorStop(0,"#e93a0700"),g.addColorStop(.74,"#f9581655"),g.addColorStop(.96,"#ffbe6fca"),g.addColorStop(1,"#fff6d9"),e.fillStyle=g,e.beginPath(),e.moveTo(0,0),e.lineTo(-h,-.016*o),e.lineTo(-h,.016*o),e.closePath(),e.fill(),e.fillRect(-h,-.0014*o,h,.0028*o);for(let s=0;s<36;s++){let l=(p(s+m)+(a+3)*f)%1,u=.002*o*(1-l);e.fillRect(-l*h*.63,.063*o*l*(p(s)-.5),u*4,u)}let b=(.06+.24*d(-.35,0,a))*o,c=e.createRadialGradient(0,0,0,0,0,b);if(c.addColorStop(0,"#fffedb"),c.addColorStop(.06,"#ffc474d6"),c.addColorStop(.24,"#f64a1345"),c.addColorStop(1,"#84280000"),e.fillStyle=c,e.fillRect(-b,-b,b*2,b*2),a>0){let s=(.013+a*.17)*o;e.strokeStyle="#ffdfa2",e.lineWidth=Math.max(1,.002*o);for(let l=0;l<3;l++)e.globalAlpha=(.23-.07*l)*f*(1-d(.08,n*.66,a)),e.beginPath(),e.ellipse(0,0,s*(1-.04*l),s*.91,0,-2,1.64),e.stroke()}e.restore()}function _(e,t,i,a,r){if(!(a.t<46||!a.light)){e.save(),e.beginPath(),e.rect(0,0,t,(1-L-.144*a.tide)*i),e.clip(),R(e,i,t,a,r);for(let[n,m,f]of P){let o=a.t-n;o>-2.12&&o<f&&E(e,t,i,o,m,f,a.seed,r)}e.restore()}}export{D as default,_ as drawRoche};
