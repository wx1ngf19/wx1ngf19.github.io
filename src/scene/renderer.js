import { basin } from '../world/basin.js?v=reverie-5';
import { createEchoes } from './dreams/echoes.js?v=reverie-5';
import { drawCamp } from './camp.js?v=reverie-31';
import { seaForcing } from './sea-state.js?v=reverie-6';
import { drawBirds, drawLife } from './fauna.js?v=reverie-29';
import { drawRain } from './atmosphere.js?v=reverie-30';
import { fragmentSource } from './sky.js?v=reverie-31';
import { rainFront } from '../world/rainfront.js?v=reverie-5';
import { ringState, ringTransmission, drawRingShadow } from './dreams/rings.js?v=reverie-6';
import { cometAt, drawComet } from './dreams/comet.js?v=reverie-5';
import { drawShoal } from './dreams/shoal.js?v=reverie-7';
import { drawLibrary } from './dreams/library.js?v=reverie-7';
import { createWonderLens, projectLensedStar, drawSkyMeteors } from './wonders.js?v=reverie-1';
import { sampleWorld, projectSun, projectEclipse, cloudAt, smooth, SEA_LEVEL } from '../world/time.js?v=reverie-27';
import { createSeaTouch } from './sea-touch.js?v=reverie-2';
import { createConstellation } from './constellation.js?v=reverie-1';
import { shoreGeometry } from './geometry/shore.js?v=reverie-8';
import { drawWhale, whalePose } from './dreams/whale.js?v=reverie-2';
import { drawEmbers, drawDew } from './dreams/embers.js?v=reverie-6';
import { drawPelagic } from './dreams/pelagic.js?v=reverie-6';
import { migrationPath, carryStar } from './dreams/migration.js?v=reverie-7';
import { drawLeaf } from './dreams/leaf.js?v=reverie-6';
import { drawRidge, drawGrove } from './dreams/forest.js?v=reverie-10';
import { waterLight } from './dreams/ridge.js?v=reverie-9';
import { drawStarSnow, snowVeil } from './dreams/snow.js?v=reverie-9';
import { drawTimeSteps } from './dreams/steps.js?v=reverie-5';
import { drawInside, drawLantern, projections } from './dreams/inside.js?v=reverie-6';
import { coastTransform, drawFarShore, drawDeparture } from './dreams/departure.js?v=reverie-9';
import { createAnomalies, stellarMask } from './dreams/anomalies.js?v=reverie-4';
import { drawTransit } from './dreams/transit.js?v=reverie-1';
import { drawFreefall, drawImpact } from './dreams/gravity.js?v=reverie-4';
import { drawAbyss } from './dreams/abyss.js?v=reverie-3';
import { drawRoche } from './dreams/roche.js?v=reverie-3';
import { drawSpindrift } from './dreams/anchor.js?v=reverie-1';
import { drawBubbles, drawSchool, drawSounding } from './dreams/pelagos.js?v=reverie-2';
import { createBellLens, drawStillRain } from './dreams/bell.js?v=reverie-2';
import { wakeState } from './dreams/aftermath.js?v=reverie-2';
import { cellTransmission } from './dreams/harvest.js?v=reverie-1';
import { drawBlackout } from './dreams/lastlight.js?v=reverie-1';
import { createRecursion } from './dreams/recursion.js?v=reverie-1';

const vertexSource = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;


function makeRenderer(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: false,
  });
  if (!gl) return null;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(message || 'The sky could not be rendered.');
    }
    return shader;
  }

  const vertex = compile(gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || 'The sky could not be linked.');
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniforms = Object.fromEntries([
    'uResolution', 'uPointer', 'uDrift', 'uTime', 'uRipple', 'uSun', 'uMoon', 'uMoonlight',
    'uWorld', 'uWeather', 'uCloudOffset', 'uCloudForm', 'uGalaxy', 'uCosmos', 'uBand',
    'uBandDetail', 'uGalaxyShape', 'uGalaxyPose', 'uPhenomena', 'uSkyFlow', 'uMotion',
    'uWaves', 'uWonder', 'uWonderPose', 'uWind', 'uClimate', 'uEclipse', 'uEvents', 'uSeason',
    'uSolarView', 'uStory', 'uRainbow', 'uRainFront', 'uRings', 'uComet', 'uPass',
    'uReflectionReady', 'uReflectionTexelY', 'uSkyReflection', 'uOmen', 'uFocus', 'uGaze', 'uAfter', 'uScar',
  ].map(key => [key, gl.getUniformLocation(program, key)]));
  const dreamUniform = gl.getUniformLocation(program, 'uDream');
  const fableUniform = gl.getUniformLocation(program, 'uFable');
  const storySeed = gl.getUniformLocation(program, 'uStorySeed');
  const waterSources = gl.getUniformLocation(program, 'uWaterSources');
  const sea = gl.getUniformLocation(program, 'uSea');
  const whaleUniform = gl.getUniformLocation(program, 'uWhale');
  const maxPixels = navigator.hardwareConcurrency <= 4 ? 800000 : 1150000;
  let pixelBudget = maxPixels;
  let viewportWidth = 1, viewportHeight = 1;
  let frameCount = 0, frameTotal = 0;
  // The sea borrows one small image of the actual sky, four times a second.
  // This avoids evaluating the atmospheric shader again for every water pixel.
  const echoes = createEchoes(gl, program);
  const reflection = gl.createTexture();
  const mirror = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, reflection);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  let mirrorWidth = 1, mirrorHeight = 1, mirrorReady = false;
  let lastReflection = -100, lastWorldReflection = -100;
  let bellLens;

  return {
    resize(width, height) {
      viewportWidth = width;
      viewportHeight = height;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.4, Math.sqrt(pixelBudget / (width * height)));
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      mirrorHeight = Math.max(1, Math.min(256, Math.round(320 * height / width)));
      mirrorWidth = Math.max(1, Math.min(384, Math.round(mirrorHeight * width / height)));
      gl.uniform1f(uniforms.uReflectionTexelY, 1 / mirrorHeight);
      gl.bindTexture(gl.TEXTURE_2D, reflection);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, mirrorWidth, mirrorHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, mirror);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, reflection, 0);
      mirrorReady = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      lastReflection = -100;
    },
    observeFrame(elapsed) {
      if (elapsed > 1000) return;
      frameTotal += elapsed;
      frameCount += 1;
      // Respond in wall-clock time even when a device cannot deliver 60 frames.
      if (frameCount < 30 && frameTotal < 1200) return;
      const average = frameTotal / frameCount;
      frameCount = 0;
      frameTotal = 0;
      // Keep silhouettes and stars crisp; adapt only the expensive sky surface.
      const nextBudget = average > 45 ? Math.max(380000, pixelBudget * .72)
        : average < 35 ? Math.min(maxPixels, pixelBudget * 1.04) : pixelBudget;
      if (Math.abs(nextBudget - pixelBudget) > 1000) {
        pixelBudget = nextBudget;
        this.resize(viewportWidth, viewportHeight);
      }
    },
    draw(time, pointer, ripple, drift, world, motion, scene) {
      const dream = world.dream;
      const ocean = dream?.kind === 'ocean' ? dream.strength : 0;
      const otherSky = dream?.kind === 'mirror' ? dream.strength : 0;
      const veil = dream?.kind === 'migration' ? dream.strength * motion
        : dream?.kind === 'embers' ? dream.strength * .86 : snowVeil(dream);
      gl.uniform4f(dreamUniform, ocean, otherSky, veil, dream?.age ?? 0);
      gl.uniform4f(fableUniform, scene.rift, scene.fold, scene.crossing, scene.roll);
      gl.uniform1f(storySeed, dream?.seed ?? 0);
      gl.uniform4f(uniforms.uAfter, ...wakeState(world));
      gl.uniform4f(uniforms.uScar, ...world.scar);
      const event = world.anomaly;
      if (event) {
        gl.uniform4f(uniforms.uOmen, ...event.uniform);
        if (event.pose) gl.uniform4f(uniforms.uFocus, ...event.pose);
        if (event.gaze) gl.uniform2f(uniforms.uGaze, ...event.gaze);
      } else gl.uniform4f(uniforms.uOmen, 0, 0, 0, 0);
      if (dream?.kind === 'whale') {
        const { x, y, span, direction } = whalePose(viewportWidth, viewportHeight, dream);
        gl.uniform4f(whaleUniform, (x + direction * span * .12 - viewportWidth / 2) / viewportHeight,
          1 - y / viewportHeight, span / viewportHeight, dream.strength * motion);
      } else gl.uniform4f(whaleUniform, 0, 0, 1, 0);
      gl.uniform1f(uniforms.uTime, time);
      gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y);
      gl.uniform2f(uniforms.uDrift, drift.x, drift.y);
      gl.uniform3f(uniforms.uRipple, ripple.x, ripple.y, ripple.time);
      const aspect = viewportWidth / viewportHeight;
      const sun = projectSun(world, aspect);
      if (event?.kind === 'perihelion') {
        sun[0] = event.position;
        sun[1] = event.pose[1];
      }
      gl.uniform3f(uniforms.uSun, ...sun);
      // Sample the apparent disc once per frame. A bright bank can still
      // reflect in the waves when a hidden sun no longer makes glints.
      echoes.update(world, aspect);
      const waterSource = (source, radius) => {
        const [x, y] = source;
        if (y < SEA_LEVEL - radius) return 0;
        const dx = .68 * radius / aspect;
        const cover = .5 * cloudAt(x, y, aspect, world)
          + .25 * (cloudAt(x - dx, y, aspect, world) + cloudAt(x + dx, y, aspect, world));
        return waterLight(viewportWidth, viewportHeight, world, motion, source, radius)
          * (1 - .96 * cover) * (1 - world.fog * .78);
      };
      world.sunThrough = waterSource(sun, .0171875 * world.solarView[3]);
      world.moonThrough = waterSource(world.moon, .01);
      if (event?.kind === 'anchor' || event?.kind === 'pelagos' || event?.kind === 'perihelion') {
        world.sunThrough *= 1 - event.uniform[1];
        world.moonThrough *= 1 - event.uniform[1];
      }
      if (event?.kind === 'roche') {
        world.moonThrough *= stellarMask(event, world.moon[0] * aspect, 1 - world.moon[1], aspect, 1);
      }
      if (event?.kind === 'lastlight') world.moonThrough *= 1 - event.front * (1 - event.returnLight);
      gl.uniform2f(waterSources, world.sunThrough, world.moonThrough);
      gl.uniform4f(uniforms.uMoon, ...world.moon);
      gl.uniform4f(uniforms.uEclipse, ...projectEclipse(world, viewportWidth / viewportHeight));
      gl.uniform4f(uniforms.uSolarView, ...world.solarView);
      const story = world.weatherStory;
      gl.uniform4f(uniforms.uStory, story.arrival, story.peak, story.clearing, story.drip);
      gl.uniform4f(uniforms.uRainFront, ...rainFront(world));
      gl.uniform4f(uniforms.uRings, ...world.rings.uniform);
      gl.uniform4f(uniforms.uComet, ...world.comet.uniform);
      gl.uniform4f(uniforms.uRainbow, ...world.rainbowOptics);
      gl.uniform4f(uniforms.uWind, ...world.gust);
      gl.uniform4f(uniforms.uClimate, ...world.climate);
      gl.uniform4f(uniforms.uEvents, ...world.events);
      gl.uniform4f(uniforms.uSeason, world.warmth, world.cold, world.dew, world.frost);
      gl.uniform1f(uniforms.uMoonlight, world.moonlight);
      gl.uniform4f(uniforms.uWorld, world.daylight, world.night, world.twilight, world.fire);
      gl.uniform4f(uniforms.uWeather, world.coverage, world.fog, world.wind, world.humidity);
      gl.uniform2f(uniforms.uCloudOffset, ...world.cloudOffset);
      gl.uniform4f(uniforms.uCloudForm, ...world.cloudForm);
      gl.uniform2f(uniforms.uGalaxy, world.galaxyAngle * motion + (motion > .5 ? world.starBearing : 0), world.galaxySpin);
      gl.uniform4f(uniforms.uCosmos, ...world.cosmos);
      const celestial = world.celestial || DEFAULT_NIGHT;
      gl.uniform4f(uniforms.uBand, ...celestial.band);
      gl.uniform4f(uniforms.uBandDetail, ...celestial.bandDetail);
      gl.uniform4f(uniforms.uGalaxyShape, ...celestial.galaxyShape);
      gl.uniform4f(uniforms.uGalaxyPose, ...celestial.galaxyPose);
      gl.uniform4f(uniforms.uPhenomena, world.aurora, world.nightCloud, world.seaGlow, world.rainbow);
      gl.uniform4f(uniforms.uSkyFlow, world.rain, world.lightning * motion, ...world.skyFlow);
      gl.uniform4f(uniforms.uWonder, ...(world.wonder || [0, 0, 0, 0]));
      gl.uniform4f(uniforms.uWonderPose, ...(world.wonderPose || [0, 0, 0, 0]));
      gl.uniform4f(uniforms.uWaves, ...world.waves);
      gl.uniform4f(sea, ...seaForcing(world));
      gl.uniform1f(uniforms.uMotion, motion);
      if (mirrorReady && scene.fold < .48 && (time - lastReflection >= .25 || Math.abs(world.seconds - lastWorldReflection) > 1)) {
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, mirror);
        gl.viewport(0, 0, mirrorWidth, mirrorHeight);
        gl.uniform2f(uniforms.uResolution, aspect * mirrorHeight, mirrorHeight);
        gl.uniform1f(uniforms.uPass, 1);
        gl.uniform1f(uniforms.uReflectionReady, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        lastReflection = time;
        lastWorldReflection = world.seconds;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.uResolution, aspect * canvas.height, canvas.height);
      gl.bindTexture(gl.TEXTURE_2D, reflection);
      gl.uniform1i(uniforms.uSkyReflection, 0);
      gl.uniform1f(uniforms.uPass, 0);
      gl.uniform1f(uniforms.uReflectionReady, mirrorReady ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    refract(ctx, event, motion) {
      if (event?.kind === 'bell' && event.t > 19 && event.t < 86) {
        if (bellLens === undefined) {
          try {
            bellLens = createBellLens(gl, compile, vertexSource, position);
          } catch (error) {
            console.warn('Skipping the optical pass.', error.message);
            bellLens = null;
          }
        }
        const drawn = bellLens?.draw(ctx, viewportWidth, viewportHeight, event, motion);
        gl.useProgram(program);
        gl.bindTexture(gl.TEXTURE_2D, reflection);
        return drawn;
      } else if (bellLens) {
        bellLens.destroy();
        bellLens = undefined;
      }
    },
    destroy() {
      bellLens?.destroy();
      echoes.destroy();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteFramebuffer(mirror);
      gl.deleteTexture(reflection);
    },
  };
}

function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
}

const DEFAULT_NIGHT = {
  nightIndex: 0, seed: 19870921,
  starDensity: 1, brightFraction: .016, warmFraction: .18, starScale: 1,
  twinkleStrength: .8, twinkleRate: 1, bandFraction: .48,
  band: [0, .18, .045, .52],
  bandDetail: [23, 17, .4, .4],
  galaxyShape: [0, 3, 4.6, .28],
  galaxyPose: [.4, .74, .2, .68],
};

// Pure, indexed sampling keeps star identities stable across same-night resizes.
// Positions are stored before rotation; y converts the shader's upward UV to canvas.
export function prepareNightStars(width, height, celestial = DEFAULT_NIGHT) {
  if (!(width > 0 && height > 0)) return [];
  const night = { ...DEFAULT_NIGHT, ...celestial };
  const count = Math.min(2000, Math.max(120, Math.floor(width * height / 1000 * night.starDensity)));
  const seed = (night.seed >>> 0) ^ Math.imul(night.nightIndex | 0, 0x85ebca6b);
  const [, bandWidth, bend, centerY] = night.band;
  const [seedX, seedY] = night.bandDetail;
  const frequency = 1.7 + ((seedY % 3) + 3) % 3;
  return Array.from({ length: count }, (_, index) => {
    const random = randomGenerator(seed ^ Math.imul(index + 1, 0x9e3779b9));
    const x = random() * width;
    const band = random() < night.bandFraction;
    const qx = (x - width * .5) / height;
    // Summing uniforms makes a soft concentration, rather than two sharp band edges.
    const spread = (random() + random() + random() - 1.5) * bandWidth * .56;
    const skyY = .21 + random() * .79;
    const uvY = band ? centerY + Math.sin(qx * frequency + seedX * .07) * bend
      + Math.sin(qx * frequency * .43 + seedY) * bend * .35 + spread : skyY;
    const prominent = random() < night.brightFraction;
    const warm = random() < night.warmFraction;
    const temperature = random();
    const color = warm
      ? [231 + temperature * 12, 190 + temperature * 27, 147 + temperature * 36]
      : [181 + temperature * 34, 206 + temperature * 21, 224 + temperature * 13];
    return {
      x, y: (1 - uvY) * height, band, prominent, warm,
      color: color.map(Math.round).join(', '),
      radius: (prominent ? .73 + random() * .43 : .18 + random() ** 1.6 * .67) * night.starScale,
      depth: .3 + random() * .7,
      alpha: prominent ? .78 + random() * .2 : .13 + random() ** 1.2 * .57,
      phase: random() * Math.PI * 2,
      phase2: random() * Math.PI * 2,
      phase3: random() * Math.PI * 2,
      frequency: (.22 + random() * .50) * night.twinkleRate,
      frequency2: (1.1 + random() * 1.9) * night.twinkleRate,
      frequency3: (3.8 + random() * 3.3) * night.twinkleRate,
      twinkleAmount: (.45 + random() * .8) * night.twinkleStrength,
    };
  });
}

export function createUniverse(surface, starCanvas) {
  const root = document.documentElement;
  const context = starCanvas.getContext('2d');
  const seaTouch = createSeaTouch();
  const signature = createConstellation();
  const anomalies = createAnomalies(root);
  const recursion = createRecursion();
  let renderer = null;
  try {
    renderer = makeRenderer(surface);
  } catch (error) {
    console.warn('Using the quiet sky fallback.', error.message);
  }
  root.dataset.renderer = renderer ? 'webgl' : 'canvas';

  let width = 0;
  let height = 0;
  let stars = [];
  let preparedNightIndex = null;
  let preparedWidth = 0;
  let preparedHeight = 0;
  let time = 0;
  let lastFrame = 0;
  let request = 0;
  let motionAmount = 1;
  let frozenFrame = null;
  let world = sampleWorld();
  let company = 0;
  let sharedUntil = 0;
  let active = true;
  let resizing = 0;
  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  const drift = { x: 0, y: 0 };
  const ripple = { x: 0.5, y: 0.2, time: -100 };
  const starlight = { x: 0.5, y: 0.5, time: -100 };

  function prepareStars(celestial) {
    stars = prepareNightStars(width, height, celestial);
    preparedNightIndex = celestial.nightIndex;
    preparedWidth = width;
    preparedHeight = height;
  }

  function drawStars(scene, pointer) {
    if (!context) return;
    context.clearRect(0, 0, width, height);

    if (!renderer) {
      context.strokeStyle = 'rgba(112, 159, 174, .09)';
      context.lineWidth = 0.7;
      for (let row = 0; row < 45; row += 1) {
        const y = height * (0.80 + (row / 45) ** 2 * 0.20);
        context.beginPath();
        for (let x = 0; x <= width + 20; x += 20) {
          const wave = Math.sin(x * 0.017 + row * 0.7 + time * 0.35) * (row / 45) * 5;
          if (x === 0) context.moveTo(x, y + wave);
          else context.lineTo(x, y + wave);
        }
        context.stroke();
      }
    }

    const moonMask = renderer && world.night > .01 && world.moon[3] > -.02 && world.eclipse.obscuration < .01;
    if (moonMask) {
      context.save();
      context.beginPath();
      context.rect(0, 0, width, height);
      const x = world.moon[0] * width, y = (1 - world.moon[1]) * height;
      context.moveTo(x + height * .01, y);
      context.arc(x, y, height * .01, 0, Math.PI * 2);
      context.clip('evenodd');
    }
    const visible = [];
    const seeking = signature.needsStars();
    const pointerX = (pointer.x * .5 + .5) * width;
    const pointerY = (.5 - pointer.y * .5) * height;
    const celestial = world.celestial || DEFAULT_NIGHT;
    const dream = world.dream;
    const event = world.anomaly;
    const interest = 1 - (event?.hold ?? 0);
    const flicker = 1 - (event?.still ?? 0);
    const migration = dream?.kind === 'migration' && motionAmount > .5
      ? migrationPath(context, width, height, dream) : null;
    const rotation = world.galaxyAngle * motionAmount + (motionAmount > .5 ? world.starBearing : 0)
      + world.cosmos[0] + celestial.band[0];
    const cos = Math.cos(rotation), sin = Math.sin(rotation);
    const centerY = height * (1 - celestial.band[3]);
    const lens = createWonderLens(world, width, height);
    const lensedStar = [0, 0, 1, 1, 0];
    if (lens) {
      context.save();
      context.beginPath();
      context.rect(0, 0, width, height);
      context.moveTo(lens.x + lens.coreRadius, lens.y);
      context.arc(lens.x, lens.y, lens.coreRadius, 0, Math.PI * 2);
      context.clip('evenodd');
    }
    const retreat = dream?.kind === 'embers' ? dream.strength * .67
      : Math.max(snowVeil(dream), smooth(.08, .46, scene.fold));
    const starVisibility = (world.starLight ?? world.night) * (1 - retreat)
      * (1 - smooth(.65, .90, world.coverage)) * (1 - smooth(.42, .68, world.fog));
    if (starVisibility > .001) for (const star of stars) {
      if (world.night < .01 && !star.prominent) continue;
      const depth = star.band ? 1 : .65 + star.depth * .35;
      const sx = star.x - width * .5;
      const sy = centerY - star.y;
      const movingX = width * .5 + cos * sx - sin * sy - pointer.x * height * .010
        + pointer.x * (star.depth - .5) * 5 - drift.x * height * depth;
      let x = ((movingX + 16) % (width + 32) + width + 32) % (width + 32) - 16;
      let y = centerY - sin * sx - cos * sy + pointer.y * height * .006
        - pointer.y * (star.depth - .5) * 4 + drift.y * height * depth;
      if (migration) [x, y] = carryStar(migration, star, x, y);
      projectLensedStar(x, y, lens, lensedStar);
      [x, y] = lensedStar;
      if (y < 5 || y > height * 0.790) continue;
      // Independent broad frequency bands avoid synchronized pulsing, with
      // stronger scintillation close to the horizon.
      const scintillation = (Math.sin(world.seconds * star.frequency + star.phase) * .52
        + Math.sin(world.seconds * star.frequency2 + star.phase2) * .31
        + Math.sin(world.seconds * star.frequency3 + star.phase3) * .17) * star.twinkleAmount * flicker;
      const twinkle = Math.max(.25, .82 + scintillation * .18 * motionAmount * (.6 + smooth(.3, .79, y / height) * 1.15));
      const distance = Math.hypot(x - pointerX, y - pointerY);
      const proximity = Math.abs(target.x) + Math.abs(target.y) > .005 && motionAmount > .5
        ? interest * Math.max(0, 1 - distance / Math.min(115, width * .22)) : 0;
      const edgeFade = Math.min(1, y / 12, (height * .790 - y) / 12) * (migration?.visibility ?? 1);
      const cloud = cloudAt(x / width, 1 - y / height, width / height, world);
      const lunarContrast = star.prominent ? 1 - world.moonlight * .22 : (1 - world.moonlight * .82) ** 1.2;
      const alpha = Math.min(1, (star.prominent ? .85 : star.alpha * 1.12) * twinkle + proximity * .35)
        * edgeFade * starVisibility * lunarContrast * (1 - cloud) ** 2 * (1 - world.fog * .5)
        * lensedStar[2] * ringTransmission(x, y, width, height, world.rings)
        * cellTransmission(world.scar, x, y, width, height)
        * stellarMask(event, x, y, width, height, star.prominent);
      if (seeking && alpha > .045 && y < height * .70) visible.push({ id: star, x, y, alpha });
      const color = star.color;
      context.fillStyle = `rgba(${color}, ${alpha})`;
      context.beginPath();
      const starRadius = (star.radius + (star.prominent ? .25 : 0)) * (1 + scintillation * .16 * motionAmount);
      if (lensedStar[3] > 1.001) context.ellipse(x, y, starRadius, starRadius * lensedStar[3], lensedStar[4], 0, Math.PI * 2);
      else context.arc(x, y, starRadius, 0, Math.PI * 2);
      context.fill();
      if (star.prominent) {
        const glow = context.createRadialGradient(x, y, 0, x, y, 6);
        glow.addColorStop(0, `rgba(${color}, ${alpha * 0.4})`);
        glow.addColorStop(1, `rgba(${color}, 0)`);
        context.fillStyle = glow;
        context.fillRect(x - 6, y - 6, 12, 12);
        context.strokeStyle = `rgba(${color}, ${alpha * 0.45})`;
        context.lineWidth = 0.5;
        context.beginPath();
        context.moveTo(x - 3, y);
        context.lineTo(x + 3, y);
        context.moveTo(x, y - 3);
        context.lineTo(x, y + 3);
        context.stroke();
      }
    }

    drawLibrary(context, width, height, world, motionAmount, starVisibility * flicker * (1 - (event?.strength ?? 0)));
    signature.draw(context, width, height, time, world, motionAmount, visible);
    if (lens) context.restore();
    if (moonMask) context.restore();

    const lightAge = time - starlight.time;
    if (lightAge >= 0 && lightAge < 2.4) {
      const x = starlight.x * width;
      const y = (1 - starlight.y) * height;
      const fade = Math.exp(-lightAge * 2.0);
      context.save();
      context.beginPath();
      context.rect(0, 0, width, height * (1 - SEA_LEVEL));
      context.clip();
      const halo = context.createRadialGradient(x, y, 0, x, y, 8 + lightAge * 14);
      halo.addColorStop(0, `rgba(235, 222, 186, ${fade * .23})`);
      halo.addColorStop(1, 'rgba(235, 222, 186, 0)');
      context.fillStyle = halo;
      context.fillRect(x - 44, y - 44, 88, 88);
      for (let index = 0; index < 16; index += 1) {
        const angle = index * 2.39996;
        const radius = 3 + lightAge * (15 + index % 5 * 7);
        const px = x + Math.cos(angle) * radius;
        const py = y + Math.sin(angle) * radius * .8;
        context.fillStyle = `rgba(231, 218, 181, ${fade * .82})`;
        context.beginPath();
        context.arc(px, py, (.7 + index % 3 * .3) * Math.sqrt(fade), 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }

    if (retreat < 1) {
      context.save();
      context.globalAlpha *= 1 - retreat;
      if (world.comet.veil < .1) drawSkyMeteors(context, width, height, world, motionAmount, cloudAt);
      drawComet(context, width, height, world, motionAmount, cloudAt, !!renderer);
      context.restore();
    }
    if (dream?.kind === 'whale') {
      context.save();
      context.globalAlpha = motionAmount;
      drawWhale(context, width, height, world, dream);
      context.restore();
    }
    if (dream?.kind === 'embers') drawEmbers(context, width, height, world, dream);
    if (dream?.kind === 'ocean' || dream?.kind === 'mirror') drawPelagic(context, width, height, dream, motionAmount);
    if (event?.kind === 'roche') drawRoche(context, width, height, event, motionAmount);
    if (event?.kind === 'anchor') drawSpindrift(context, width, height, event, motionAmount);
    if (event?.kind === 'pelagos') drawSchool(context, width, height, event, motionAmount);
    drawBubbles(context, width, height, world, motionAmount);
    recursion(context, width, height, world, motionAmount);
    drawShoal(context, width, height, world, motionAmount);
    const coast = coastTransform(width, height, world, motionAmount);
    const land = 1 - smooth(.07, .43, scene.fold);
    context.save();
    const spray = event?.kind === 'gravity' ? Math.max(event.crash, event.mist) : event?.surge ?? 0;
    if (event?.kind === 'abyss') context.translate(0, -event.pose[0] * height);
    context.globalAlpha = land * (1 - spray) * (1 - scene.crossing) * (dream?.kind === 'ocean' ? 1 - dream.strength : 1);
    if (context.globalAlpha > .001) {
      drawRidge(context, width, height, world, motionAmount);
      drawLantern(context, width, height, world, company);
    }
    context.restore();
    if (dream?.kind === 'steps') drawTimeSteps(context, width, height, world, motionAmount);
    if (!coast && !scene.fold) {
      context.save();
      context.globalAlpha *= 1 - (event?.strength ?? 0);
      seaTouch.draw(context, width, height, time, world, motionAmount);
      drawBirds(context, width, height, world, motionAmount);
      context.restore();
    }
    if (event?.kind === 'gravity') drawFreefall(context, width, height, event, motionAmount);
    if (event?.kind === 'abyss') drawAbyss(context, width, height, event, motionAmount);
    if (land > .001) {
      context.save();
      context.globalAlpha = land;
      if (coast) {
        context.translate(coast.x, coast.y);
        context.scale(coast.scale, coast.scale);
        drawFarShore(context, width, height, world);
      }
      drawCamp(context, { width, height, time: world.seconds * Math.max(.25, motionAmount),
        world, motion: motionAmount, coast });
      drawGrove(context, width, height, world, motionAmount);
      if (event?.kind === 'perihelion') {
        context.save();
        context.globalCompositeOperation = 'source-atop';
        const glow = context.createLinearGradient(0, .60*height, 0, height);
        glow.addColorStop(0, '#260906');
        glow.addColorStop(.5, '#8b1c08');
        glow.addColorStop(1, '#1d0605');
        context.globalAlpha = event.light * (.39 + .32 * event.heat);
        context.fillStyle = glow;
        context.fillRect(0, 0, width, height);
        context.restore();
      }
      if (event?.kind === 'anchor' || event?.kind === 'pelagos') {
        context.save();
        context.globalCompositeOperation = 'source-atop';
        context.fillStyle = event.kind === 'anchor' ? '#03161d' : '#001525';
        context.globalAlpha = event.kind === 'pelagos' ? event.deep * (.31 + .45 * world.daylight) : event.strength * .54;
        context.fillRect(0, 0, width, height);
        context.restore();
      }
      if (event?.kind === 'roche' || event?.kind === 'abyss') {
        // Only light opaque silhouettes on the foreground canvas.
        context.save();
        context.globalCompositeOperation = 'source-atop';
        const heat = event.kind === 'roche';
        const wash = context.createLinearGradient(0, .34 * height, 0, height);
        wash.addColorStop(0, 'transparent');
        wash.addColorStop(.48, heat ? '#f75217' : '#052433');
        wash.addColorStop(1, heat ? '#a6290a26' : '#03121c');
        context.globalAlpha = heat ? .27 * event.stress * event.light + .25 * event.gaze[1] : .41 * event.ebb;
        context.fillStyle = wash;
        context.fillRect(0, .34 * height, width, .66 * height);
        context.restore();
      }
      context.restore();
      drawDeparture(context, width, height, world, motionAmount);
      if (renderer) drawRingShadow(context, width, height, world.rings);
    }
    if (dream?.kind === 'turn') drawInside(context, width, height, world, motionAmount, scene);
    drawStarSnow(context, width, height, world, motionAmount, pointer);
    if (dream?.kind === 'embers') drawDew(context, width, height, world, dream);
    if (dream?.kind === 'still') drawLeaf(context, width, height, world, dream);
    if (!coast && !scene.fold) drawLife(context, width, height, world, motionAmount);
    if (!scene.fold && scene.crossing < .01) drawRain(context, width, height, world, motionAmount);
    if (event?.kind === 'transit') drawTransit(context, width, height, event, motionAmount);
    if (event?.kind === 'pelagos') drawSounding(context, width, height, event);
    if (event?.kind === 'gravity') drawImpact(context, width, height, event, motionAmount);
    if (event?.dark) drawBlackout(context, width, height, event);
  }

  function draw() {
    world = sampleWorld();
    // Avoid orphaned light shafts or droplets if the WebGL surface is lost.
    if (renderer) anomalies.prepare(world, width, height, motionAmount);
    const hold = world.anomaly?.hold ?? 0;
    // Leave the composited frame on screen throughout the fourth toll.
    // Only the foreground drops listen to the pointer during this interval.
    if (hold === 1 && frozenFrame === world.seconds) {
      context.clearRect(0, 0, width, height);
      drawStillRain(context, width, height, world, pointer, motionAmount);
      return;
    }
    frozenFrame = null;
    world.coast = basin.at(world.seconds);
    world.comet = cometAt(world);
    if (motionAmount <= .5 && world.comet.shower) world.comet.veil = 0;
    world.rings = ringState(world, renderer ? world.comet.veil : 1);
    const veil = Math.max(world.comet.veil, world.rings.uniform[0] * .72);
    world.wonder[1] *= 1 - veil;
    world.aurora *= 1 - veil * .8;
    world.nightCloud *= 1 - veil;
    const celestial = world.celestial || DEFAULT_NIGHT;
    // world selects its next night at noon, while stars are hidden, not midnight.
    if (celestial.nightIndex !== preparedNightIndex || width !== preparedWidth || height !== preparedHeight) prepareStars(celestial);
    // The shared clock keeps running even when the tab or browser is closed.
    drift.x = (Math.sin(world.seconds * .055) * .055 + Math.sin(world.seconds * .017) * .025) * motionAmount;
    drift.y = Math.sin(world.seconds * .046) * .033 * motionAmount;
    const scene = projections(world.dream, motionAmount);
    const still = hold ? { x: pointer.x * (1-hold), y: pointer.y * (1-hold) } : pointer;
    renderer?.draw(time, still, ripple, drift, world, motionAmount, scene);
    root.dataset.weather = world.weather;
    root.style.setProperty('--daylight', world.daylight.toFixed(3));
    drawStars(scene, still);
    if (context && renderer) {
      const warped = renderer.refract(context, world.anomaly, motionAmount);
      if (hold === 1 && warped) frozenFrame = world.seconds;
      if (world.anomaly?.kind === 'bell') drawStillRain(context, width, height, world, pointer, motionAmount);
    }
  }

  function animate(timestamp) {
    request = 0;
    if (!active || document.hidden) return;
    if (!lastFrame) lastFrame = timestamp;
    const elapsed = timestamp - lastFrame;
    if (elapsed >= 31) {
      if (frozenFrame === null) renderer?.observeFrame(elapsed);
      const delta = Math.min(elapsed / 1000, 0.08);
      time += delta;
      const ease = 1 - Math.exp(-delta * 2.4);
      pointer.x += (target.x - pointer.x) * ease;
      pointer.y += (target.y - pointer.y) * ease;
      company += ((performance.now() < sharedUntil ? 1 : 0) - company) * (1 - Math.exp(-delta * .72));
      lastFrame = timestamp;
      draw();
    }
    request = requestAnimationFrame(animate);
  }

  function resume() {
    if (active && !document.hidden && !request) {
      lastFrame = 0;
      request = requestAnimationFrame(animate);
    }
  }

  function resize() {
    frozenFrame = null;
    signature.clear();
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    starCanvas.width = Math.round(width * ratio);
    starCanvas.height = Math.round(height * ratio);
    context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    renderer?.resize(width, height);
    draw();
    resizing = 0;
  }

  function scheduleResize() {
    if (!resizing) resizing = requestAnimationFrame(resize);
  }

  function clearTouches() {
    anomalies.clear();
    seaTouch.clear();
    signature.clear();
    ripple.time = starlight.time = -100;
    target.x = target.y = pointer.x = pointer.y = 0;
  }

  function visibilityChange() {
    if (active && !document.hidden) return resume();
    clearTouches();
    company = sharedUntil = 0;
    cancelAnimationFrame(request);
    request = 0;
  }

  window.addEventListener('resize', scheduleResize, { passive: true });
  document.addEventListener('visibilitychange', visibilityChange);
  surface.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    anomalies.clear();
    renderer = null;
    root.dataset.renderer = 'canvas';
    draw();
  });
  surface.addEventListener('webglcontextrestored', () => {
    try {
      renderer = makeRenderer(surface);
      renderer?.resize(width, height);
      root.dataset.renderer = renderer ? 'webgl' : 'canvas';
    } catch {
      renderer = null;
      root.dataset.renderer = 'canvas';
    }
    draw();
  });
  resize();
  resume();

  return {
    setCompany(together) {
      sharedUntil = together ? performance.now() + 21000 : 0;
    },
    setPointer(x, y, seek = true) {
      if (!active || document.hidden) return;
      target.x = x;
      target.y = y;
      const screenX = (x * .5 + .5) * width, screenY = (.5 - y * .5) * height;
      const enabled = seek && motionAmount > .5;
      if (enabled) anomalies.point(x, y);
      if (world.anomaly?.hold > .01) return;
      signature.point(screenX, screenY, time, enabled);
      if (enabled) seaTouch.add(screenX, screenY, time, world, width, height);
    },
    interact(x, y) {
      if (!active || motionAmount <= .5 || document.hidden || world.anomaly?.hold > .01) return;
      const screenX = x * width, screenY = (1 - y) * height;
      if (y < SEA_LEVEL && screenY >= shoreGeometry(width, height).groundAt(screenX)) return;
      seaTouch.add(screenX, screenY, time, world, width, height);
      const effect = y < SEA_LEVEL ? ripple : starlight;
      effect.x = x;
      effect.y = y;
      effect.time = time;
    },
    setMotionAmount(value) {
      frozenFrame = null;
      motionAmount = Math.max(.1, Math.min(1, value));
      if (motionAmount <= .5) clearTouches();
    },
    setActive(value) {
      active = value;
      visibilityChange();
    },
    destroy() {
      anomalies.clear();
      seaTouch.clear();
      signature.clear();
      cancelAnimationFrame(request);
      cancelAnimationFrame(resizing);
      renderer?.destroy();
      window.removeEventListener('resize', scheduleResize);
      document.removeEventListener('visibilitychange', visibilityChange);
    },
  };
}
