import { basin, STEPS, mix } from '../../world/basin.js?v=reverie-1';
import { evolve, traceLight } from '../../world/traces.js?v=reverie-1';
import { flank } from './ridge.js?v=reverie-5';
import { shoalStrength } from './shoal.js?v=reverie-3';

// A single strip is shared by the sky pass, its reflection and the sea.
// RG hold the two evolved currents, B the sand, A the old basalt profile.
function strip(night, rule) {
  const count = 128;
  const data = new Uint8ClampedArray(count * 4);
  const dusk = night * STEPS - STEPS / 2;
  let contact = dusk;
  while (contact > dusk - 8 * STEPS && basin.weather(contact).ridge < .99) contact--;
  const bed = basin.atStep(contact);
  const sand = basin.atStep(dusk).a.sand;
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1);
    const x = u * (sand.length - 1), j = Math.min(Math.floor(x), sand.length - 2);
    data[4 * i] = 127.5 * (1 + rule.curve(u));
    data[4 * i + 1] = 127.5 * (1 + rule.branch(u));
    data[4 * i + 2] = 127.5 + 310 * mix(sand[j], sand[j + 1], x - j);
    data[4 * i + 3] = -flank(-182 + 342 * u, bed) * 4;
  }
  return new Uint8Array(data.buffer);
}

export function createEchoes(gl, program) {
  const memory = gl.createTexture();
  const texture = gl.getUniformLocation(program, 'uArchive');
  const light = gl.getUniformLocation(program, 'uTrace');
  const flow = gl.getUniformLocation(program, 'uLittoral');
  const curl = gl.getUniformLocation(program, 'uCurl');
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, memory);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(texture, 1);
  gl.activeTexture(gl.TEXTURE0);
  let lastNight, rule;
  return {
    update(world, aspect) {
      const night = world.celestial.nightIndex;
      if (lastNight !== night) {
        rule = evolve(night);
        gl.uniform1f(curl, rule.curl);
        const pixels = strip(night, rule);
        gl.activeTexture(gl.TEXTURE1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, pixels.length / 4, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        gl.activeTexture(gl.TEXTURE0);
        lastNight = night;
      }
      const intensity = traceLight(world);
      intensity[0] *= 1 - .87 * shoalStrength(world);
      gl.uniform4f(light, ...intensity);
      gl.uniform4f(flow, rule.hue, rule.angle, Math.min(.33 * aspect, .386, .178 * aspect + .1),
        world.coast.current);
    },
    destroy() { gl.deleteTexture(memory); },
  };
}

export const echoSource = `
uniform sampler2D uArchive;
uniform vec4 uTrace, uLittoral;
uniform float uCurl;

// The same sheared currents that met offshore unfurl above the cloud decks.
// The two surfaces intersect, leaving dark gaps between the luminous rims.
vec3 rememberedStorm(vec2 p, float aspect) {
  float span = 0.50 + 0.55 * aspect;
  vec2 q = rotation(uLittoral.y * 0.62 + 0.14 * uGalaxy.x) * (p - vec2(0.0, 0.61));
  q = rotation(uCurl * exp(-dot(q, q) * 10.0)) * q;
  float u = q.x / span + 0.50;
  float border = smoothstep(0.0, 0.15, min(u, 1.0 - u));
  if (border < 0.001 || abs(q.y) > 0.47) return vec3(0.0);
  vec2 drift = uSkyFlow.zw * 0.16 * uMotion;
  vec2 c = q * vec2(2.3, 4.2) + uLittoral.xy * 27.0;
  float warp = fbm(c + drift) - 0.47;
  vec2 course = texture2D(uArchive, vec2(u + warp * 0.045, 0.5)).rg - 0.5;
  float d = q.y - course.x * 0.37 + warp * 0.14;
  float second = q.y - course.y * 0.29 - 0.052 - warp * 0.09;
  float envelope = exp(-square(q.y * 3.3)) * border * smoothstep(0.23, 0.39, p.y);
  if (envelope < 0.001) return vec3(0.0);
  vec2 folded = vec2(q.x + 0.25 * warp, d * 1.64);
  float filaments = fbm(folded * vec2(6.0, 10.0) - drift + warp * 1.8);
  float lace = noise(folded * vec2(47.0, 72.0) + 8.0 * filaments - drift);
  float clumps = fbm(folded * vec2(21.0, 31.0) + 3.8 * filaments - drift);
  float flecks = noise(q * 176.0 + clumps * 3.0);
  float eddy = 0.052 * (clumps - 0.47) + 0.012 * (flecks - 0.5);
  float edge = d + 0.064 * (filaments - 0.45) + 0.012 * (lace - 0.5) + eddy;
  float fan = exp(-abs(edge) * 14.0) * (0.19 + filaments);
  float ridge = exp(-abs(edge) * 75.0) * (0.20 + 0.94 * lace);
  float spine = exp(-abs(second + (filaments - 0.5) * 0.067 - eddy) * 37.0);
  float dust = smoothstep(0.19, 0.87, filaments + 0.34 * warp + 0.48 * (clumps - 0.47));
  float knot = (fan + 0.54 * ridge) * dust;
  float amber = smoothstep(0.34, 0.88, uLittoral.x);
  float ice = 1.0 - smoothstep(0.03, 0.26, uLittoral.x);
  vec3 cold = mix(vec3(0.092, 0.29, 0.72), vec3(0.63, 0.17, 0.42), amber);
  cold = mix(cold, vec3(0.027, 0.58, 0.47), ice);
  vec3 warm = mix(vec3(0.76, 0.19, 0.36), vec3(1.0, 0.68, 0.21), amber);
  warm = mix(warm, vec3(0.39, 0.29, 0.88), ice);
  vec3 gas = cold * (0.28 * fan + knot) + warm * (0.13 + 0.8 * dust) * spine;
  gas += vec3(0.34, 0.60, 0.61) * ridge * knot * (0.85 + 0.65 * spine);
  gas *= 0.37 + 0.97 * clumps + 0.32 * flecks;
  gas *= 1.0 - 0.67 * exp(-abs(edge + 0.018 + warp * 0.02) * 105.0);
  float stars = pinpricks(p + uLittoral.xy, 69.0) + 0.76 * pinpricks(p - uLittoral.xy, 131.0);
  gas += vec3(0.83, 0.88, 1.0) * (1.37 * fan + spine) * stars;
  return gas * envelope * 1.47;
}

// A fictional glancing caustic across a warm marine inversion. The solar
// disc, eclipse mask and ridge are drawn independently over this light.
vec3 tideOfGlass(vec2 p, float h) {
  float side = uSolarView.x < 0.0 ? -1.0 : 1.0;
  float x = p.x * side;
  float elevation = 0.2 + uSun.z * 0.6 + uTrace.w * 0.14;
  float arch = h - elevation - 0.37 * x + 0.22 * square(x + 0.12);
  float glow = smoothstep(0.02, 0.13, h) * (1.0 - smoothstep(0.42, 0.77, h));
  vec2 uv = vec2(2.7 * x, 8.0 * arch) + 0.22 * uSkyFlow.zw * uMotion;
  float veil = fbm(uv + 93.0 * uTrace.w);
  float ray = arch + (veil - 0.45) * 0.062;
  float hair = noise(uv * vec2(3.5, 6.0) + veil * 2.0);
  float lip = exp(-abs(ray + hair * 0.006) * 105.0);
  float echo = exp(-abs(ray + 0.012 + 0.095 * square(x + 0.40)) * 63.0);
  vec3 spectrum = mix(vec3(0.89, 0.29, 0.11), vec3(0.52, 0.74, 0.83), smoothstep(-0.014, 0.01, ray));
  vec3 amber = vec3(0.96, 0.57, 0.26) * (echo * 0.47 + exp(-abs(ray) * 16.0) * 0.42);
  return (spectrum * lip + amber) * glow * smoothstep(0.21, 0.72, veil) * (0.33 + 0.66 * hair);
}

// Project the former island into shallow water. Two wave fronts bend
// around its submerged shoulders. Broken crests disturb the plankton.
vec3 lostShore(vec2 p, float aspect, float depth, float crest, float chop, float fleck) {
  float span = uLittoral.z;
  float u = (p.x - 0.28 * aspect) / span + 0.535;
  float v = (depth - span * 0.053) / min(0.11, span * 0.36);
  if (u < -0.1 || u > 1.1 || v < -0.4 || v > 1.5) return vec3(0.0);
  vec2 drift = uSkyFlow.zw * uMotion;
  vec2 q = vec2(u, v);
  float shear = noise(q * vec2(5.2, 3.7) + drift) - 0.5;
  vec4 bed = texture2D(uArchive, vec2(u + shear * 0.04, 0.5));
  float path = bed.a * 0.67 + uLittoral.w * (u - 0.5) * 0.28 + (bed.b - 0.50) * 0.31;
  float eddy = noise(q * vec2(7.2, 3.1) + vec2(shear, bed.g) - drift * 0.42);
  float ripples = 0.094 * sin(12.0 * u + uWaves.x + v) + shear * 0.35;
  float d = v - path + ripples + 0.16 * chop + (eddy - 0.5) * 0.32;
  float bank = exp(-abs(d) * 5.7);
  float ridge = exp(-abs(d + 0.14 * shear) * 21.0);
  float partner = exp(-abs(v - 0.30 + 0.24 * bed.r - 0.23 * shear + 0.12 * chop) * 13.0);
  float strength = smoothstep(-0.045, 0.14, min(u, 1.0 - u)) * smoothstep(0.0, 0.018, depth);
  float strands = noise(q * vec2(20.0, 14.0) + shear * 3.0 + drift);
  float pulse = smoothstep(0.16, 0.82, 0.41 * strands + 0.57 * fleck + 0.72 * crest);
  float pools = smoothstep(0.22, 0.75, eddy + 0.27 * (bed.g - 0.5));
  vec3 light = vec3(0.018, 0.17, 0.47) * (bank + 0.52 * partner);
  light += vec3(0.05, 0.72, 0.87) * (ridge + 0.37 * partner + 0.26 * bank) * pulse;
  light += vec3(0.42, 0.83, 0.79) * smoothstep(0.72, 0.96, fleck) * bank;
  return light * strength * (0.18 + 0.95 * pools) * (0.10 + 1.71 * pulse);
}
`;
