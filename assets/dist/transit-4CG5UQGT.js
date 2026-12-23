var C=`
vec3 transitSky(vec3 skyColor, vec2 p, float aspect) {
  float t = uDream.w, shadow = uOmen.y;
  vec2 mount = uFocus.xy;
  float reach = smoothstep(8.0, 46.0, t);
  float farEdge = aspect * (0.74 - reach * 1.68) + 0.21 * (1.0 - reach);
  float side = p.x - farEdge + 0.26 * (p.y - 0.63);
  float y = p.y - 0.495 + p.x * 0.118 - 0.78 * smoothstep(94.0, 122.0, t);
  float altitude = y - 0.087 * (1.0 - reach);
  vec2 air = vec2(p.x * 4.1 + t * 0.023, y * 7.4);
  float mist = fbm(air + uStorySeed * 21.0);
  float shade = shadow * smoothstep(-0.64, 0.24, side);
  vec3 haze = mix(vec3(0.48, 0.52, 0.54), vec3(0.95, 0.81, 0.57), exp(-square(y * 3.7)));
  skyColor = mix(skyColor, (skyColor * 0.37 + haze * (0.29 + 0.33 * mist)), shade * 0.94);
  if (side < -0.18 || altitude < -0.22) return skyColor;

  // A rake of separate piers and antennae breaks up the far silhouette.
  float x = p.x - mount.x * 0.61 + uStorySeed;
  float pier = hash(vec2(floor(x * 12.0), 3.0));
  float hang = 0.044 * pier + 0.020 * hash(vec2(floor(x * 52.0), 1.0));
  hang += 0.010 * hash(vec2(floor(x * 273.0), 14.0));
  hang += 0.064 * step(0.980, hash(vec2(floor(x * 390.0), 5.0)));
  float depth = min(altitude + hang, side + 0.015 * floor(5.0 * fract(y * 9.0)) * 0.4);
  float cover = smoothstep(-0.0014, 0.0014, depth);
  float glow = exp(-abs(depth) * 42.0);
  skyColor += vec3(0.39, 0.26, 0.11) * glow * (0.33 + mist);
  if (cover <= 0.0) return skyColor;

  float falloff = max(0.24, y + 0.44);
  vec2 plateUV = vec2(p.x + y * 0.46, 0.71) / falloff;
  plateUV.x -= mount.x * 1.5;
  float floors = plate(plateUV * vec2(3.0, 7.0));
  float iron = plate(plateUV * vec2(18.0, 28.0));
  float rivets = plate(plateUV * vec2(64.0, 90.0));
  float line = fract(plateUV.x * 4.5);
  float trench = smoothstep(0.03, 0.058, line) * (1.0 - smoothstep(0.90, 0.94, line));
  float beams = smoothstep(0.78, 0.81, fract(plateUV.y * 10.5));
  float metal = (0.51 * floors + 0.23 * iron + 0.30 * rivets + 0.13 * beams) * trench;
  vec3 hull = vec3(0.010, 0.018, 0.023) + vec3(0.104, 0.130, 0.142) * metal;
  hull *= 0.57 + 0.53 * smoothstep(-0.01, 0.02, altitude);
  float terrace = fract((altitude - 0.006) * 29.0);
  float skirt = 1.0 - smoothstep(0.034, 0.043, altitude + pier * 0.018);
  hull *= 1.0 - 0.63 * skirt * smoothstep(0.54, 0.63, terrace);
  vec2 lamps = mix(plateUV * vec2(86.0, 43.0), vec2(x * 280.0, altitude * 87.0), skirt);
  float lampsOn = step(0.88, hash(floor(lamps * vec2(0.13, 1.0))));
  vec2 lamp = abs(fract(lamps) - 0.5);
  float windows = exp(-dot(lamp * lamp, vec2(17.0, 135.0))) * lampsOn;
  hull += vec3(1.00, 0.59, 0.22) * windows * (0.2 + 0.68 * hash(floor(lamps)));

  // Narrow light catches the staggered faces of the armoured bays. Their
  // lower lips conceal sections of the service deck and the running lights.
  vec2 bay = plateUV * vec2(2.36, 4.4);
  bay.y += 0.49 * floor(bay.x);
  float height = hash(floor(bay) + 0.5);
  vec2 panel = fract(bay);
  float bevel = min(panel.x, 1.0 - panel.x) + min(panel.y, 1.0 - panel.y) * 0.62;
  float drop = panel.y - 0.36 - 0.41 * height;
  float casing = smoothstep(0.0, 0.02, min(panel.x - 0.05, min(0.96 - panel.x, bevel - 0.16)));
  casing *= smoothstep(0.24, 0.35, height) * (1.0 - skirt);
  float grille = step(0.36, fract(panel.x * 41.0)) * step(0.18, fract(panel.x * 9.0));
  float under = smoothstep(0.0, 0.06, drop);
  vec3 bayColor = hull * (0.57 + 0.53 * height) * (1.0 - 0.77 * under);
  bayColor += vec3(0.18, 0.165, 0.145) * exp(-abs(drop) * 58.0);
  bayColor += vec3(0.27, 0.13, 0.052) * grille * under * exp(-abs(drop - .13) * 27.0);
  hull = mix(hull, bayColor, casing);

  // Three nested gimbals, foreshortened along the line of sight.
  vec2 q = p - mount;
  q.y += 0.118 * q.x;
  q.y *= 2.12;
  float radius = length(q) / (0.245 + uStorySeed * 0.046);
  float a = atan(q.y, q.x + 0.00001);
  float bearing = a + t * 0.018;
  float ribs = step(0.22, fract(a * 24.83));
  float vent = plate(vec2(bearing * 14.96, radius * 8.0));
  float ring = abs(fract(radius * 8.0) - 0.5);
  vec3 housing = vec3(0.038, 0.052, 0.068) * (0.33 + 0.71 * ribs + vent);
  housing *= 1.0 - 0.80 * smoothstep(0.38, 0.44, ring);
  housing += vec3(0.12, 0.14, 0.14) * exp(-square((ring - 0.32) * 39.0));
  float slots = step(0.24, fract(bearing * 7.96)) * step(0.22, fract(bearing * 22.92));
  float heat = exp(-abs(radius - 0.72) * 92.0) + exp(-abs(radius - 0.32) * 54.0);
  housing += vec3(0.92, 0.39, 0.12) * heat * (0.08 + 0.83 * slots);
  hull = mix(hull, housing, 1.0 - smoothstep(1.02, 1.04, radius + ribs * 0.03));
  hull *= 0.24 + 0.76 * smoothstep(0.13, 0.19, radius);
  hull += vec3(0.70, 0.83, 0.89) * uOmen.z * (exp(-radius * 5.0) + exp(-square(radius * 13.0)));
  // Layers of scud stream between the viewer and the underside.
  float steam = fbm(air * 2.4 + mist * 2.0 + vec2(t * 0.038, 0.0));
  float vapour = smoothstep(0.43, 0.84, mist * 0.65 + steam * 0.46);
  float distanceFog = 0.53 * exp(-max(0.0, altitude + 0.095) * 8.0);
  hull = mix(hull, haze, (distanceFog + 0.51 * vapour) * (1.0 - 0.82 * exp(-radius * 2.3)));
  hull += vec3(0.48, 0.33, 0.17) * (glow * 0.19 + exp(-abs(depth) * 180.0) * 0.35);
  return mix(skyColor, hull, cover);
}
`;function b(e,u,a,f,v,i){e.save(),e.translate(u,a),e.scale(f,v);let l=e.createRadialGradient(0,0,0,0,0,1);l.addColorStop(0,"#fffffd"),l.addColorStop(.19,"#d0efffc0"),l.addColorStop(.56,"#9cd9ff30"),l.addColorStop(1,"#a0deff00"),e.fillStyle=l,e.globalAlpha*=i,e.fillRect(-1,-1,2,2),e.restore()}function y(e,u,a,f,v){let i=f/17;if(!(i>=1)){e.globalAlpha=Math.min(1,f*.65,(17-f)*.6)*.91,e.strokeStyle="#101919",e.lineCap="round";for(let l=0;l<52;l++){let n=l*13.23+v,p=u*(.12+.25*Math.sin(n*4.6)+i*(1+.45*Math.cos(n))),s=a*(.68+.11*Math.sin(n*9.3)-Math.min(.41,i)*(.53+.38*Math.cos(n*1.7))),o=a*(.0029+.0018*Math.cos(n)),r=Math.sin(f*(9+2*Math.sin(l))+n)*o;e.lineWidth=.45+.19*o,e.beginPath(),e.moveTo(p-o,s-r),e.quadraticCurveTo(p-.5*o,s-.6*r,p,s),e.quadraticCurveTo(p+.6*o,s-.6*r-.5,p+o*.77,s-r),e.stroke()}}}function S(e,u,a,f,v){let{t:i,seed:l,focus:n,shadow:p,beam:s}=f,[o,r,h,d]=n,g=Math.min(u*.155,a*.151);if(e.save(),p>0){e.globalCompositeOperation="source-atop",e.globalAlpha*=p*.84;let t=e.createRadialGradient(h,d,0,h,d,g*1.19);t.addColorStop(0,"rgba(4,11,18,"+(1-s)+")"),t.addColorStop(.52,"rgba(4,11,18,"+(1-s*.86)+")"),t.addColorStop(1,"#040b12"),e.fillStyle=t,e.fillRect(0,0,u,a),e.globalCompositeOperation="source-over"}if(v>.5&&y(e,u,a,i,l),s>0){e.globalCompositeOperation="screen";for(let t=0;t<20;t++){let c=g*(.41+t*.045);e.globalAlpha=s*(.021+.017*Math.sin(t*.16));let m=e.createLinearGradient(o,r,h,d);m.addColorStop(0,"#ffffff"),m.addColorStop(.34,"#b0d6de"),m.addColorStop(.78,"#648497"),m.addColorStop(1,"#52647200"),e.fillStyle=m,e.beginPath(),e.moveTo(o-.012*a,r),e.lineTo(h-c,d),e.quadraticCurveTo(h,d+.074*a,h+c,d),e.lineTo(o+.012*a,r),e.fill()}if(e.globalAlpha=s,b(e,o,r,a*.12,a*.089,.97),b(e,o,r,a*.285,a*.006,.61),b(e,h,d,g*1.59,g*.69,.28),v>.5){e.fillStyle="#d3f2ff";for(let t=0;t<192;t++){let c=(t*.618+i*.024)%1,m=Math.sin(7.1*t+i*.29)*g*c;e.globalAlpha=s*c*(1-c)*1.88,e.fillRect(o+c*(h-o)+m,r+c*(d-r),1.4,1.4)}}}e.restore()}export{C as default,S as drawTransit};
