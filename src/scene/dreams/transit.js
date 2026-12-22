// Project a moving ceiling onto the sky. The near plating, deep ribs and
// rows of hanging equipment recede at different rates towards the horizon.
// The search head is fixed in this coordinate system throughout its sweep.
export const transitSource = `
float plate(vec2 p) {
  vec2 cell = floor(p);
  vec2 local = abs(fract(p) - 0.5);
  float edge = max(local.x, local.y);
  float value = hash(cell);
  float bevel = smoothstep(0.435, 0.465, edge) - smoothstep(0.465, 0.48, edge);
  return (0.25 + value * 0.75 + 0.38 * bevel) * (1.0 - smoothstep(0.466, 0.493, edge));
}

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
`;

function halo(ctx, x, y, rx, ry, brightness) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  glow.addColorStop(0, '#fffffd');
  glow.addColorStop(.19, '#d0efffc0');
  glow.addColorStop(.56, '#9cd9ff30');
  glow.addColorStop(1, '#a0deff00');
  ctx.fillStyle = glow;
  ctx.globalAlpha *= brightness;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

function scatter(ctx, w, h, t, seed) {
  const progress = t / 17;
  if (progress >= 1) return;
  ctx.globalAlpha = Math.min(1, t * .65, (17 - t) * .6) * .91;
  ctx.strokeStyle = '#101919';
  ctx.lineCap = 'round';
  for (let i = 0; i < 52; i++) {
    const n = i * 13.23 + seed;
    const x = w * (.12 + .25 * Math.sin(n * 4.6) + progress * (1 + .45 * Math.cos(n)));
    const y = h * (.68 + .11 * Math.sin(n * 9.3) - Math.min(.41, progress) * (.53 + .38 * Math.cos(n * 1.7)));
    const size = h * (.0029 + .0018 * Math.cos(n));
    const flap = Math.sin(t * (9 + 2 * Math.sin(i)) + n) * size;
    ctx.lineWidth = .45 + .19 * size;
    ctx.beginPath();
    ctx.moveTo(x - size, y - flap);
    ctx.quadraticCurveTo(x - .5 * size, y - .6 * flap, x, y);
    ctx.quadraticCurveTo(x + .6 * size, y - .6 * flap - .5, x + size * .77, y - flap);
    ctx.stroke();
  }
}

export function drawTransit(ctx, w, h, event, motion) {
  const { t, seed, focus, shadow, beam } = event;
  const [x, y, tx, ty] = focus;
  const spread = Math.min(w * .155, h * .151);
  ctx.save();
  if (shadow > 0) {
    // Darken only the solid objects already painted on the transparent layer.
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha *= shadow * .84;
    const shade = ctx.createRadialGradient(tx, ty, 0, tx, ty, spread * 1.19);
    shade.addColorStop(0, 'rgba(4,11,18,' + (1 - beam) + ')');
    shade.addColorStop(.52, 'rgba(4,11,18,' + (1 - beam * .86) + ')');
    shade.addColorStop(1, '#040b12');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  if (motion > .5) scatter(ctx, w, h, t, seed);
  if (beam > 0) {
    ctx.globalCompositeOperation = 'screen';
    // Nested shafts with a soft penumbra and uneven scattering in the air.
    for (let i = 0; i < 20; i++) {
      const width = spread * (.41 + i * .045);
      ctx.globalAlpha = beam * (.021 + .017 * Math.sin(i * .16));
      const g = ctx.createLinearGradient(x, y, tx, ty);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(.34, '#b0d6de');
      g.addColorStop(.78, '#648497');
      g.addColorStop(1, '#52647200');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - .012 * h, y);
      ctx.lineTo(tx - width, ty);
      ctx.quadraticCurveTo(tx, ty + .074 * h, tx + width, ty);
      ctx.lineTo(x + .012 * h, y);
      ctx.fill();
    }
    ctx.globalAlpha = beam;
    halo(ctx, x, y, h * .12, h * .089, .97);
    halo(ctx, x, y, h * .285, h * .006, .61);
    halo(ctx, tx, ty, spread * 1.59, spread * .69, .28);
    // A cone of dust reveals the distance between the emitter and the coast.
    if (motion > .5) {
      ctx.fillStyle = '#d3f2ff';
      for (let i = 0; i < 192; i++) {
        const depth = (i * .618 + t * .024) % 1;
        const side = Math.sin(7.1 * i + t * .29) * spread * depth;
        ctx.globalAlpha = beam * depth * (1 - depth) * 1.88;
        ctx.fillRect(x + depth * (tx - x) + side, y + depth * (ty - y), 1.4, 1.4);
      }
    }
  }
  ctx.restore();
}
