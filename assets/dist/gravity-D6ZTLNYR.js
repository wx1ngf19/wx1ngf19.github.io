import{e as h}from"./chunk-D26NVDSV.js";var g=`
// A small school moves in the local coordinates of the water. Clip it to
// the optical thickness so that a gap in the wave never reveals a fish.
float sweptShoal(vec2 p, float t, float density) {
  vec2 uv = vec2((p.x - 0.14 * sin(t * .19)) * 26.0,
    (p.y - .33) * 45.0 + 1.57 * sin(5.1 * p.x + .18 * t));
  vec2 id = floor(uv);
  float seed = hash(id);
  if (abs(id.y) > 2.0 || seed < .68) return 0.0;
  vec2 s = fract(uv) - .5;
  s.y += .18 * sin(t * .84 + seed * 74.0) + .27 * s.x * sin(.49 * t + id.x);
  s.x *= 1.0 + 1.2 * hash(id + 12.0);
  float fin = abs(s.y + .043 * sin(t * 6.7 + id.x));
  float tail = smoothstep(.20, .35, -s.x) * (1.0 - smoothstep(.35, .39, -s.x))
    * (1.0 - smoothstep(.062, .13, fin));
  float fish = 1.0 - smoothstep(.17, .28, length(s * vec2(1.0, 2.95)));
  return max(fish, tail) * smoothstep(.08, .35, density);
}

vec3 freeWater(vec3 background, vec2 p, float aspect) {
  float lift = uOmen.y, crash = uOmen.z, t = uDream.w;
  float y = p.y - ${h};
  float x = p.x;
  float clock = t * (0.33 + 0.67 * uMotion);
  float seed = uStorySeed * 21.0;
  if (y < 0.0 && lift > 0.001) {
    // Intertidal channels and bare rock on a receding film of water.
    vec2 bed = vec2(x * 2.3, 1.72) / (0.044 - y);
    float rock = fbm(bed * vec2(1.28, 0.86) + seed);
    float ridges = noise(bed * vec2(3.1, 7.6) + 3.0 * rock);
    float drained = smoothstep(0.0, 0.086, -y) * smoothstep(0.09, 0.75, lift);
    vec3 shale = mix(vec3(0.019, 0.043, 0.053), vec3(0.23, 0.241, 0.215), rock * ridges);
    float pool = 1.0 - smoothstep(0.29, 0.42, rock + ridges * 0.15);
    shale += vec3(0.28, 0.40, 0.44) * (pool + 0.21 * smoothstep(0.72, 0.85, ridges));
    background = mix(background, shale, drained * 0.91);
  }
  if (lift > 0.001 && y > -0.07 && y < 0.81 * lift + 0.05) {
    float airborne = y / max(lift, 0.018);
    vec2 pos = vec2(x * 3.7 + seed, airborne * 4.4 - 0.07 * clock);
    float fold = fbm(pos + vec2(0.034 * clock, 0.0));
    vec2 stream = vec2(1.3 * pos.x + 0.86 * fold, pos.y * 0.58 + 0.39 * sin(pos.x + fold * 3.0));
    float body = fbm(stream * 2.6 + 1.4 * fold);
    float turbulence = fbm(stream * vec2(8.3, 5.1) + body * 3.6 - 0.16 * clock);
    float foam = noise(stream * 51.0 + 4.1 * turbulence);
    float crest = 0.484 + 0.105 * sin(4.2 * x + 0.107 * clock) + 0.057 * cos(9.3 * x - clock * 0.17);
    float base = 0.185 + 0.076 * cos(5.8 * x + 0.116 * clock + 1.2);
    float tear = 0.14 * (fold - 0.47) + 0.135 * (body - 0.47) + 0.063 * (turbulence - 0.48);
    float top = (crest + tear) * lift - y;
    float bottom = y - (base - 1.74 * tear - 0.07 * square(body)) * lift;
    float edge = min(top, bottom) + 0.011 * (foam - 0.50);
    float volume = smoothstep(-0.004, 0.005, edge) * smoothstep(0.0, 0.11, lift);
    if (volume > 0.0) {
      float density = smoothstep(0.0, 0.16, edge) * (0.32 + 0.89 * fold);
      float wave = turbulence * 0.49 + body * 0.31 + fold * 0.20;
      float veins = exp(-abs(wave - 0.552) * 86.0) + 0.64 * exp(-abs(wave - 0.398) * 96.0);
      float sky = 0.297 + abs(0.28 - airborne) * 1.63 + 0.63 * (body - 0.48);
      vec2 uv = vec2(0.5 + x / aspect + 0.24 * (turbulence - 0.45), sky);
      vec3 light = vec3(0.62, 0.77, 0.82);
      if (uReflectionReady > 0.5) light = texture2D(uSkyReflection, clamp(uv, vec2(0.01, 0.232), vec2(0.99))).rgb;
      vec3 water = mix(light * vec3(0.31, 0.82, 0.88), vec3(0.006, 0.038, 0.068), density);
      water *= 1.0 - .79 * sweptShoal(vec2(x, airborne), clock, density);
      water += vec3(0.024, 0.22, 0.25) * (0.22 + wave) * body;
      water += light * (veins * (0.106 + 0.29 * (1.0 - density)) + square(foam) * 0.104);
      float bubbles = smoothstep(0.40, 0.82, foam + turbulence * 0.48);
      float lip = exp(-abs(edge) * 79.0) + 0.55 * exp(-abs(top) * 24.0) + 0.27 * veins;
      water = mix(water, vec3(0.96, 0.99, 0.93), min(0.94, lip * bubbles));
      background = mix(background, water, volume);
    }
  }
  if (crash > 0.001 && y < .42) {
    float travel = smoothstep(54.6, 60.0, t);
    vec2 spray = vec2(x * 6.3 + seed, (y + 0.18 * travel) * 6.0 - 0.38 * t);
    float plume = fbm(spray);
    float grit = fbm(spray * 5.6 + plume * 3.4);
    float wave = (0.08 + 0.25 * plume + 0.10 * grit) * crash - y - 0.22 * travel;
    vec3 face = mix(vec3(0.034, 0.17, 0.19), vec3(0.91, 0.97, 0.95),
      smoothstep(0.17, 0.72, grit - 1.52 * wave + plume * 0.41));
    background = mix(background, face, crash * smoothstep(-0.053, 0.003, wave));
  }
  return background;
}
`,u=2*Math.PI;function a(e){let r=Math.sin(e*71.313+8.21)*31554.51;return r-Math.floor(r)}function k(e,r,s,b,v){let{lift:l,t:i,seed:p}=b;if(l<=.001)return;e.save(),e.globalAlpha=Math.min(1,l*3);let o=v>.5?286:53;for(let t=0;t<o;t++){let n=a(t+p)*u,c=Math.max(.48,(.001+.008*a(23+t)**6)*Math.min(s,r)),d=r*(a(t)+.033*Math.sin(.33*i+n)*l),f=.5+.5*Math.sin(n+.23*i),m=s*(1-h+.085*a(t+8)-(.09+.67*a(t+3)+.03*f)*l);e.save(),e.translate(d,m),e.rotate((.5-f)*l),e.scale(c,c*(1.18+.55*f+1.45*Math.max(0,i-52)*v)),e.fillStyle="#05212d94",e.beginPath(),e.arc(0,0,1,0,u),e.fill(),e.strokeStyle="#e2ffffb0",e.lineWidth=.15,e.beginPath(),e.arc(0,0,.89,.4,2.5),e.stroke(),e.fillStyle="#edffffbc",e.beginPath(),e.ellipse(-.25,-.51,.34,.155,-.46,0,u),e.fill(),e.restore()}e.restore()}function w(e,r,s,b,v){let{t:l,crash:i,mist:p}=b;if(!(l<54||l>79)){if(e.save(),v>.5&&i>0){e.strokeStyle="#edf9f7",e.lineCap="round";for(let o=0;o<680;o++){let t=l-54.7-a(o+21)*4.1;if(t<0)continue;let n=(a(o*2.4)-.5)*.18,c=.12+.58*a(o*3.4),d=t*(c-.3*t);if(d<0)continue;let f=a(o)*r+s*n*t,m=s*(.82-d+a(o+8)*.115);e.globalAlpha=i*.81*Math.min(1,t*4,d*10),e.lineWidth=.7+2.4*a(o+102),e.beginPath(),e.moveTo(f,m),e.lineTo(f-s*n*.018,m+s*(c-.6*t)*.018),e.stroke()}}if(p>.001){e.globalAlpha=p;let o=e.createLinearGradient(0,.06*s,0,s);o.addColorStop(0,"#c5d7da36"),o.addColorStop(.69,"#d9e8eafa"),o.addColorStop(1,"#b9cbcdcc"),e.fillStyle=o,e.fillRect(0,0,r,s)}e.restore()}}export{g as default,k as drawFreefall,w as drawImpact};
