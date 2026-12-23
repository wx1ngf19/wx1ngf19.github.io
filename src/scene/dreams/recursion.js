import { smooth } from '../../world/time.js?v=reverie-27';
import { echoInterval, strikeTime } from '../../world/anomalies.js?v=reverie-4';

// The distance between successive worlds grows geometrically, so apparent
// size, height and the local waterline all contract by the same ratio.
const ratio = .643;
export function recursionPose(event, aspect, motion) {
  event.ratio = ratio;
  const radius = Math.min(.438, .49*aspect+.098);
  const advance = 1 + .055*motion*Math.sin(.146*event.t);
  const x = (.087*aspect + (.5-event.seed)*.083*Math.min(aspect,1)) * smooth(.45,1,aspect);
  return [x, .61, radius*advance, 0];
}

export default `
vec3 repeatedSky(vec3 skyColor, vec2 p, float aspect) {
  float fold = uOmen.y;
  if (fold<.001) return skyColor;
  vec2 q = (p-uFocus.xy)/uFocus.z;
  float r = max(length(q),.0001);
  float a = atan(q.x,-q.y+.000001);
  float level = log(r)/log(${ratio});
  float index = clamp(floor(level+.29),0.,10.);
  float distanceToRim = r/pow(${ratio},index)-1.;
  float reveal = smoothstep(1.5*index,1.5*index+7.,uDream.w-3.);
  float shadow = smoothstep(51.,55.,uDream.w-2.8*(9.-level));
  float age = uDream.w+${echoInterval}*(index+1.);
  float t = age*(.16+.84*uMotion);
  float sky = 1.-smoothstep(-.002,.004,distanceToRim);
  vec2 ray = q/r;
  vec2 wind = vec2(-.035*t,.11*index);
  float clouds = fbm(ray*4.1+wind+distanceToRim*2.7);
  float tendrils = fbm(q*9. + ray*2. + wind + clouds*1.8);
  float g = .56*clouds+.55*tendrils;
  float haze = exp(-abs(distanceToRim)*11.);
  float light = .5+.5*cos(2.*a+index*.67-.31*t);
  vec3 ice = vec3(.22,.58,.76);
  vec3 fire = vec3(1.,.52,.17);
  vec3 sunset = mix(ice,fire,light);
  vec3 storm = vec3(.053,.069,.143) * (.41 + g*g*2.6);
  storm += mix(vec3(.22,.078,.21),vec3(.053,.26,.36),clouds)*smoothstep(.43,.84,g);
  storm += sunset * haze * (.61+.63*light) * (.17+.83*smoothstep(.26,.67,g));
  float mountain = .004+.023*noise(ray*43.+index)+.006*noise(ray*227.);
  storm *= .35+.65*smoothstep(mountain-.003,mountain+.003,-distanceToRim);
  // Wind breaks the water normal along each tangent, just below its rim.
  float chop = noise(ray*72.+vec2(0.,t*.57));
  float phase = distanceToRim*236. - t*3.3 + chop*3.+g*9.;
  float foam = pow(.5+.5*cos(phase),7.)*noise(q*292.+wind*7.);
  vec3 ocean = vec3(.012,.056,.096)*(.28+g);
  ocean += sunset * (haze*.55+foam) * (.25+.76*light) * (.68+chop);
  vec3 layer = mix(ocean,storm,sky);
  float rain = smoothstep(44.,51.,age)*(1.-smoothstep(54.,66.,age));
  float streak = noise(vec2(a*401.+distanceToRim*29.,distanceToRim*17.-t*7.6));
  layer += ice * rain * (.047+.24*smoothstep(.72,.96,streak)) * uMotion;
  layer += ice * exp(-3.4*abs(age-${strikeTime})) * uMotion * (.28+.39*g);
  layer += vec3(.89,.95,1.)*exp(-abs(distanceToRim)*291.)*.43;
  float mist = smoothstep(.058,.144,distanceToRim);
  float open = 1.-smoothstep(1.26,2.13,r);
  float near = smoothstep(.04,.35,r);
  layer = mix(layer,storm,mist);
  layer = mix(layer,vec3(.082,.08,.127)*g,1.-near);
  vec3 ember = fire * (exp(-r*28.)+.47*exp(-r*7.));
  layer += ember;
  layer *= 1.-shadow;
  vec3 beyond = skyColor*.23+storm*.48;
  vec3 scene = mix(beyond,layer,open*reveal);
  return mix(skyColor,scene,fold*smoothstep(.205,.245,p.y));
}
`;
