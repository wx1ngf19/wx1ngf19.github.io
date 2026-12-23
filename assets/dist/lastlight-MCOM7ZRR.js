var e=`
// The extinction front eats even the reflected sky. Its near edge exposes
// filaments for an instant before the last local light goes out.
vec3 lastLight(vec3 color, vec2 p, float aspect) {
  float t = uDream.w, front = uOmen.y, dawn = uOmen.z;
  float u = p.x/aspect+.5;
  float d = .64*u+.36*p.y+.043*sin(6.*u+3.*p.y)-1.12+front*1.33;
  vec2 q = p-uFocus.xy;
  float r = length(q);
  float visible = 1.-smoothstep(-.004,.004,d);
  vec3 ash = vec3(0.);
  if (p.y>.205 && t<49.) {
    vec2 coord = vec2(d, .52*p.x-.77*p.y);
    float dust = fbm(coord*8. + vec2(.03,-.064)*t*uMotion + 32.*uStorySeed);
    float lace = fbm(coord*31. + dust*2.3 - t*.063*uMotion);
    float edge = d+.102*(dust-.47)+.031*(lace-.43);
    float hot = exp(-abs(edge)*86.);
    float scatter = exp(-abs(edge+.07)*8.);
    float grain = noise(coord*318.+lace);
    vec3 cold = vec3(.049,.25,.51);
    vec3 warm = vec3(1.,.38,.094);
    float ragged = .43*dust+.4*lace+.29*grain;
    ash = cold*scatter*ragged*ragged*1.4 + mix(warm,vec3(.96,.92,.76),grain)*hot*ragged*1.36;
    ash += warm*exp(-abs(edge)*430.)*.82;
    ash += vec3(.56,.8,1.)*pinpricks(p+vec2(.002*t,0.),148.)*(.4+2.*scatter);
    visible = 1.-smoothstep(-.004,.008,edge);
    ash *= uFocus.z * visible * smoothstep(.207,.34,p.y);
  }
  float lit = 1.-smoothstep(.0,.18,r+.18-dawn*max(1.81,.52*aspect+1.));
  vec3 light = color*max(visible,lit) + ash;
  if (uOmen.w>.001 && p.y>.205) {
    float a = atan(q.y,q.x+.00001);
    float spin = t*.093*uMotion;
    float fog = fbm(q*13. + vec2(sin(spin),cos(spin)));
    float ray = pow(.5+.5*cos(6.*a+log(r+.023)*3.8+fog*4.-spin),4.);
    float dust = noise(q*189.+fog*2.);
    float shell = exp(-abs(r-dawn*.84+.017*(fog-.5))*52.);
    float birth = smoothstep(68.,78.,t) * (1.-smoothstep(88.,101.,t));
    vec3 dye = mix(vec3(.072,.36,.72),vec3(.97,.35,.085),fog*1.23);
    vec3 nebula = dye * (shell*(.39+dust) + (ray+.31)*fog*exp(-r*4.)*2.4);
    nebula += vec3(.8,.95,1.)*pinpricks(rotation(.13*dawn)*q/(.33+dawn),88.)*exp(-r*2.4);
    light += (newborn(q,birth)+nebula*birth)*uOmen.w*smoothstep(.205,.32,p.y);
  }
  if (p.y < .205) {
    float echo = exp(-square(q.x/(.03+.39*(.205-p.y))));
    light += vec3(.33,.53,.91)*echo*uOmen.w*dawn*noise(vec2(p.x*170.,p.y*350.)+uWaves.xy);
  }
  return light;
}
`;export{e as default};
