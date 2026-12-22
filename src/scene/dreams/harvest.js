import { smooth } from '../../world/time.js?v=reverie-27';

// A single missing cell follows the same bearing in the procedural band
// and the much brighter point-star catalogue on the foreground canvas.
export function cellTransmission(scar, x, y, w, h) {
  if (!scar?.[3]) return 1;
  const dx = Math.abs((x-w*.5)/h-scar[0]), dy = Math.abs(1-y/h-scar[1]);
  const r = Math.max(dy, .8660254*dx+.5*dy)/scar[2];
  return 1 - scar[3]*(1-smooth(.97,1.07,r));
}

export const harvestSource = `
uniform vec4 uScar;

float hexRadius(vec2 p) {
  p = abs(p);
  return max(p.y,dot(p,vec2(.8660254,.5)));
}
vec2 collectorCell(vec2 p) {
  vec2 period = vec2(1.73205,1.);
  vec2 a = mod(p,period)-.5*period;
  vec2 b = mod(p+.5*period,period)-.5*period;
  return dot(a,a)<dot(b,b) ? a : b;
}

// A contracting cage, built out of six faces. Sectors in the rotating
// tracks run in opposite directions so their gates meet as the star dims.
vec3 harvestSky(vec3 skyColor, vec2 p, float aspect) {
  float grid = uOmen.y, cage = uOmen.z, fleet = uOmen.w;
  float t = uDream.w, clock = t*uMotion;
  vec2 q = (p-uFocus.xy)/uFocus.z;
  float depth = smoothstep(.205,.35,p.y);
  float lock = uFocus.w;
  float size = .47 + .28 * smoothstep(8.,44.,t);
  vec2 map = q/size;
  vec2 local = collectorCell(map);
  vec2 cell = map-local;
  float id = hash(floor(cell*3.));
  float r = length(q), edge = abs(hexRadius(local)-.5);
  float harvest = smoothstep(.0,.16,lock+.2-.21*length(cell)-.15*id);
  float growing = smoothstep(.0,.3,grid-length(cell)*.073);
  float wire = exp(-edge*201.)+.24*exp(-edge*46.);
  float point = length(local);
  float fall = length(cell)-lock*6.;
  vec3 cyan = vec3(.25,.83,.89);
  vec3 gold = vec3(1.,.46,.083);
  vec3 tint = mix(cyan,gold,harvest);
  float seed = exp(-point*(114.+494.*harvest))*(1.-harvest);
  float route = .36+.64*pow(.5+.5*cos((r-.39*clock)*11.+id*8.),5.);
  float gate = exp(-abs(fall)*1.5);
  vec3 sky = skyColor*(1.-.92*grid*harvest);
  sky += depth*growing*(wire*tint*(.19+route*.49+gate*.42)
    + vec3(.73,.96,1.)*(seed*3.2+exp(-point*19.)*(1.-harvest)*.45)
    + gold*gate*(.027+.115*id));

  if (cage>.001) {
    float reach = .74+.32*cage-.13*lock;
    vec2 pos = rotation(.055*sin(clock*.17))*q/reach;
    float radius = hexRadius(pos), a = atan(pos.y,pos.x+.00001);
    float aperture = .56-.547*lock;
    float sector = fract(a*.95493+.5)-.5;
    float layer = floor(radius*21.);
    float rail = fract(radius*21.);
    float travel = clock*.011*(mod(layer,2.)-.5);
    float pin = hash(vec2(floor((a+travel)*42.),layer));
    float ribs = step(.21,fract((a+travel)*46.));
    float daylight = smoothstep(.83,.98,pin)*ribs;
    float dark = smoothstep(aperture-.008,aperture,radius)*(1.-smoothstep(.924,.938,radius));
    float seam = exp(-abs(rail-.14)*32.);
    float weld = exp(-abs(sector)*291.);
    vec3 metal = vec3(.018,.042,.058)*(.41+pin+.61*ribs+seam);
    metal += gold*(daylight*.83+seam*.32)*(.19+pin);
    metal += cyan*(.19+.68*seam)*weld;
    float blade = abs(fract((radius-.17*sector)*7.)-.5);
    metal += vec3(.18,.22,.22)*exp(-blade*46.)*pin;
    float lip = exp(-abs(radius-aperture)*157.) + .51*exp(-abs(radius-.934)*266.);
    float rim = exp(-abs(radius-.993)*360.)*.72 + exp(-abs(radius-1.034)*580.);
    float feed = exp(-abs(sector)*100.)*smoothstep(.92,1.02,radius)*exp(-abs(radius-1.1)*3.6);
    float flare = exp(-abs(lock-.87)*9.);
    float core = length(pos)/(.01+.186*(1.-lock));
    float disc = (1.-smoothstep(.97,1.02,core)) * (1.-lock);
    float burn = exp(-core*1.51) + .28*exp(-core*.44);
    float flareLine = exp(-abs(pos.y)*218.-abs(pos.x)*1.4);
    vec3 trapped = gold*(burn*2.18+.27*flareLine)*(1.-lock);
    trapped += vec3(1.,.93,.75)*(disc+flare*flareLine);
    vec3 ring = mix(sky+trapped,metal,dark);
    ring += gold*(lip+rim*.62+feed*.67)*(.55+.68*pin+flare);
    ring += cyan*exp(-abs(radius-.986)*29.)*.23;
    sky = mix(sky,ring,cage);
  }
  // A second generation rises on the horizon. Their spacings contract
  // towards the solar azimuth and their far faces vanish into salt haze.
  if (fleet>.001) {
    float departure = smoothstep(73.,109.,t);
    float span = max(.46,min(1.52,aspect));
    float sunward = clamp((uSun.x-.5)*aspect,-.6*aspect,.6*aspect);
    float x = (p.x-departure*sunward)/(span*(1.-.64*departure));
    float index = floor(x*13.+.5);
    float k = hash(vec2(index,8.));
    float dx = abs(fract(x*13.+.5)-.5);
    float height = (.127+.36*k) * (1.+.13*sin(index*4.1));
    float rise = smoothstep(47.,70.,t);
    float y = (p.y-.205+.56*(1.-rise)-.045*k*rise-.091*departure)/(height*(1.-.89*departure));
    float tip = min(y,1.-y);
    float limit = min(.234+.151*k,tip*1.72);
    float edgeP = min(limit-dx,tip);
    float mask = smoothstep(-.009,.009,edgeP);
    float slots = step(.76,fract(y*45.))*step(.46,hash(vec2(index,floor(y*45.))));
    vec3 iron = vec3(.012,.027,.037)*(.32+dx+.46*k);
    iron += cyan*exp(-abs(edgeP)*93.)*.39;
    iron += gold*(slots*.73+.26)*exp(-dx*30.);
    float column = exp(-dx*22.)*(1.-smoothstep(.0,.34,y));
    sky += (cyan*.054+gold*.29*column)*fleet*exp(-abs(y)*1.7);
    sky = mix(sky,iron,mask*fleet);
  }
  return sky;
}
`;
