// A close stellar surface, inspired by solar granulation, limb darkening
// and coronal loops. The encounter's orbit and timescale are fictional.
export const perihelionSource = `
float activeRegion(vec2 p, float grain) {
  float r = length(p);
  if (r>1.45) return 1.;
  float angle = atan(p.y,p.x+.00001);
  float plumes = noise(vec2(angle*24.,r*3.));
  float edge = r + .35*(grain-.5) + .22*(plumes-.5);
  float core = smoothstep(.34,.58,edge);
  float penumbra = smoothstep(.65,1.11,edge);
  return mix(.038+core*(.16+.39*plumes),1.,penumbra);
}

// Trace many adjacent arches in a local tangent plane. Both feet are
// buried in the photosphere, with the rising strands shearing sideways.
vec3 prominence(vec2 p, float angle, float scale, float t, float flare) {
  vec2 q = (rotation(-angle)*p - vec2(0.,.94))/scale;
  q.x -= q.y*(.23 + .12*sin(t*.45+angle));
  if (abs(q.x)>1.55 || q.y<.0 || q.y>1.68) return vec3(0.);
  float mist = fbm(q*5. + vec2(0.,-.17*t));
  vec2 stretch = q * vec2(1.,1.19-.34*flare);
  float height = length(stretch) + .083*(mist-.5) + .021*sin(q.x*18.+t);
  float a = atan(stretch.y,stretch.x+.000001);
  float ropes = noise(vec2(height*87.,a*2.9+t*.27));
  float thin = noise(vec2(height*181.,a*4.7+t*.48));
  float bundle = exp(-square((height-.82)*5.7));
  float edge = exp(-square((height-.96)*82.))+.61*exp(-square((height-.72)*74.));
  float plasma = (edge*.43+bundle*pow(ropes,2.)*(.57+thin*1.91))*(.26+mist+.56*flare);
  float haze = exp(-square((height-.85)*3.1)) * (.39+mist) * .48;
  return vec3(1.,.119,.018)*(haze+plasma) + vec3(1.,.6,.21)*plasma*plasma;
}

vec3 stellarDawn(vec3 skyColor, vec2 p) {
  float light = uOmen.y, heat = uOmen.z, flare = uGaze.x;
  float t = uDream.w * (.21+.79*uMotion);
  vec2 q = (p-uFocus.xy) / uFocus.z;
  float r = length(q);
  float a = atan(q.y,q.x+.00001);
  float seed = uFocus.w;
  float h = p.y-.205;
  float aa = max(.0014,1.2/(uResolution.y*uFocus.z));
  float angle = .31 + .63*seed;
  float rim = abs(r-1.);
  float fuzz = noise(vec2(a*270.,r*19.-t*.72));
  float plume = noise(vec2(52.*a,r*4.-t*.33));
  float rays = .23+.87*fuzz+.51*plume;
  float glow = exp(-rim*3.5);
  vec3 blood = vec3(.93,.147,.022);
  vec3 corona = vec3(.033,.009,.026)+blood*(.81*glow*glow+.28*glow*rays);
  corona += vec3(1.,.53,.19)*exp(-rim*56.)*rays*rays;
  corona += vec3(.83,.116,.023)*exp(-max(.0,h)*7.)*(.47+.53*heat);
  if (r>.97 && r<1.69) {
    corona += prominence(q, angle, .379, t, flare);
    corona += prominence(q, -1.02+.12*seed, .294, t+13., .37*flare);
    corona += prominence(q, -.04, .163, t+27., .46);
  }
  vec3 star = vec3(0.);
  if (r < 1.+aa) {
    // Equal patches of the surface occupy less screen space at the limb.
    float z = sqrt(max(.0,1.-r*r));
    vec2 surface = rotation(.27)*q*(1.+.42*(1.-z));
    surface.x += (t-58.)*.006;
    vec2 wind = vec2(.24*sin(t*.16),.19*cos(t*.21));
    float flow = fbm(surface*9. + wind + seed*39.);
    vec2 field = surface*38.+flow*1.56;
    float cell = fbm(field + wind*1.63);
    float granule = noise(field*4.7+cell*2.5+wind);
    float fire = .32*flow+.43*cell+.25*granule;
    float lane = smoothstep(.01,.13,abs(cell-.46));
    float density = smoothstep(.21,.77,fire);
    float irradiance = (.49+.51*z) * (.63+.78*density+.24*lane);
    vec2 spot = surface-vec2(-.43+.31*seed,.227);
    float shadow = activeRegion(spot/vec2(.131,.107),cell);
    shadow *= activeRegion((spot-vec2(-.13,.107))/.071,granule);
    shadow *= activeRegion((spot+vec2(-.12,.032))/.055,flow);
    shadow *= activeRegion((surface-vec2(.54,-.24))/.073,flow);
    shadow *= activeRegion((surface-vec2(.61,-.32))/.039,granule);
    float arcing = .5+.5*cos(147.*length(spot)+flow*9.+t*.4);
    irradiance *= shadow;
    star = vec3(1.54,.58,.085)*irradiance*vec3(1.,irradiance,irradiance);
    star += vec3(.51,.45,.28) * smoothstep(.96,1.65,irradiance);
    star += vec3(.28,.19,.096)*arcing*exp(-square((length(spot)-.22)*12.));
    star += vec3(1.,.83,.46)*flare*exp(-square(length(surface-vec2(-.33,.59))*4.));
    star += vec3(1.,.3,.045)*exp(-rim*153.)*rays;
  }
  vec3 sky = mix(star,corona,smoothstep(1.-aa,1.+aa,r));
  float smoke = fbm(vec2(3.7*p.x-.078*t,12.*h+.033*t));
  float veil = exp(-max(.0,h)*14.) * (.35+smoke);
  sky = mix(sky,vec3(.43,.054,.021)+vec3(.73,.26,.069)*smoke,veil*.72);
  sky *= vec3(1.,.47+.53*smoothstep(.06,.29,uFocus.z),.85);
  return mix(skyColor,sky,light);
}

vec3 boilingSea(vec3 color, vec2 p, float depth, float chop, float crest, float fine, float glint) {
  float x = p.x-uFocus.x+depth*chop*.83;
  float t = uDream.w*(.24+.76*uMotion);
  float path = exp(-square(x/(.024+depth*.83+uFocus.z*.88)));
  float height = smoothstep(.17,.264,uFocus.y+uFocus.z);
  float glare = path * (.29+1.48*crest+.4*fine+.89*glint+.34*chop);
  float hot = height*(glare+.31*exp(-depth*19.));
  vec3 sea = vec3(.039,.011,.024)+color*vec3(.73,.15,.055);
  sea += vec3(1.,.167,.018)*hot + vec3(1.,.75,.39)*hot*hot;
  float smoke = fbm(vec2(p.x*12.+.13*t,depth*38.+.41*t));
  sea += vec3(.67,.25,.082)*uOmen.w*smoke*smoke;
  return mix(color,sea,uOmen.y);
}

// Vertical streaks of backlit vapour rising from the heated sea.
vec3 steamVeil(vec3 color, vec2 p) {
  float y = p.y-.205;
  if (y < -.115 || y>.23) return color;
  float t = uDream.w*(.23+.77*uMotion);
  vec2 air = vec2(p.x*12.-t*.21,y*18.-t*.45);
  float fog = fbm(air);
  float wisp = fbm(air*vec2(2.71,1.3) + 2.78*fog - t*.25);
  float body = smoothstep(.43,.8,fog*.58+.61*wisp);
  float cover = body*exp(-abs(y)*10.)*smoothstep(-.115,-.06,y)*(1.-smoothstep(.12,.23,y));
  return mix(color,vec3(1.,.54,.245)+vec3(.31,.37,.41)*fog,cover*uOmen.w*.92);
}
`;
