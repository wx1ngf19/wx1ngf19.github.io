import { smooth } from '../../world/time.js?v=reverie-26';

// Pointer samples exist only in this tab and only during the observation.
// A short delay followed by a damped response makes even a tap legible.
export function createGaze() {
  const history = [];
  let last = -1, x = 0, y = 0, destination = { x: 0, y: 0 };
  function reset() {
    last = -1;
    history.length = 0;
    x = y = 0;
    destination = { x, y };
  }
  return {
    reset,
    point(age, x, y) {
      if (age < last) reset();
      const item = { age, x, y };
      if (history.length && age - history[history.length - 1].age < .025) history[history.length - 1] = item;
      else history.push(item);
    },
    pose(event, aspect, motion) {
      const { t, disc, near, seed } = event;
      if (t < last) reset();
      while (history.length && history[0].age <= t - 2) destination = history.shift();
      const follow = 1 - Math.exp(-Math.min(.13, t - last) * 3.5);
      x += (destination.x - x) * follow;
      y += (destination.y - y) * follow;
      last = t;
      const track = motion > .5 ? smooth(15, 29, t) * (1 - .83 * near) : 0;
      const radius = Math.min(.316, .44 * aspect) * (.16 + .84 * disc) * (1 + near * motion * .79);
      return {
        cx: (.055 * Math.sin(seed * 28) + x * .103 * track) * Math.min(aspect, 1),
        cy: .632 + .083 * y * track - .034 * near,
        radius, gaze: [x * track * .204, y * track * .172],
      };
    },
  };
}

// Draw the limb after the moon and before local cloud. A few red fibres
// catch the light inside a much larger patch of optically empty sky.
export const observerSource = `
uniform vec2 uGaze;
vec3 observerSky(vec3 skyColor, vec2 p) {
  vec2 q = (p - uFocus.xy) / uFocus.z;
  float r = length(q);
  if (r > 1.94) return skyColor;
  float t = uDream.w;
  float a = atan(q.y, q.x + 0.00001);
  vec2 unit = q / max(0.0001, r);
  float mist = fbm(unit * 4.0 + r * 3.4 + uStorySeed * 23.0 + uSkyFlow.zw * 0.7);
  float rim = r - 1.0 + 0.032 * (mist - 0.47);
  float thread = noise(vec2(sin(a * 2.0) * 27.0, r * 107.0 + 4.0 * mist));
  float veil = exp(-abs(rim) * 5.9) * (0.14 + mist * mist);
  vec3 outer = vec3(0.13, 0.136, 0.165) * veil;
  float accent = smoothstep(0.34, 0.79, mist + 0.16 * unit.y);
  outer += vec3(0.95, 0.42, 0.215) * accent * (exp(-abs(rim) * 220.0)
    + exp(-abs(rim + 0.015 + thread * 0.008) * 90.0) * 0.30);
  float eclipsed = 1.0 - smoothstep(-0.014, 0.022, rim);
  vec3 result = skyColor * (1.0 - eclipsed * 0.995) + outer;
  if (eclipsed > 0.0 && uOmen.z > 0.001) {
    vec2 iris = q - uGaze;
    iris = rotation(-0.085 + 0.11 * uStorySeed) * iris;
    float distanceToAxis = length(iris);
    float angle = atan(iris.y, iris.x + 0.0001);
    vec2 axis = iris / max(0.0001, distanceToAxis);
    float bend = distanceToAxis * 0.8 + 0.08 * sin(t * 0.34);
    float fibre = fbm(rotation(bend) * axis * 15.0 + 0.43 * distanceToAxis);
    float hair = noise(axis * 98.0 + fibre * 3.8 + distanceToAxis * 1.7);
    float radius = distanceToAxis + 0.056 * (hair - 0.5) + 0.12 * (fibre - 0.4);
    float slit = length(iris * vec2(0.79, 2.85 / max(0.04, uOmen.z)));
    float opening = (1.0 - smoothstep(0.31, 0.68, slit)) * smoothstep(0.02, 0.14, slit);
    float fire = exp(-abs(radius - 0.27) * 10.2) * square(fibre + 0.47 * hair);
    vec3 rust = mix(vec3(0.41, 0.026, 0.014), vec3(1.1, 0.31, 0.062), fire);
    result += rust * fire * (0.17 + 1.93 * opening) * uOmen.z;
    result += vec3(1.0, 0.21, 0.069) * exp(-square(iris.y * 155.0)) *
      exp(-abs(iris.x) * 3.9) * uOmen.z * (0.39 + uFocus.w);
    result += vec3(1.0, 0.85, 0.59) * exp(-distanceToAxis * 76.0) * 2.4 * uOmen.z;
  }
  return mix(skyColor, result, uOmen.y);
}
`;
