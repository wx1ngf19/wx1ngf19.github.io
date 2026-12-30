import { DAY_SECONDS, SEA_LEVEL, WORLD_EPOCH, cloudAt, projectSun, sampleWorld, smooth } from '../../world/time.js?v=reverie-27';

// Borrow the active program and a small corner of its back buffer. No
// readback, framebuffer or second sky program. The normal pass repaints it.
function createForecast(gl, program, { cometAt, ringState, lunarLight, waterLight }) {
  const texture = gl.createTexture();
  const sky = gl.getUniformLocation(program, 'uDawnSky');
  const dawn = gl.getUniformLocation(program, 'uDawn');
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);
  let width, height, direction, through;
  return {
    draw(world, aspect, motion, refresh, setSky, uniforms) {
      const w = Math.max(1, Math.min(gl.canvas.width, 224, Math.round(160 * aspect)));
      const h = Math.max(1, Math.min(gl.canvas.height, Math.round(w / aspect)));
      if (width !== w || height !== h) {
        width = w;
        height = h;
        gl.activeTexture(gl.TEXTURE4);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, w, h, 0, gl.RGB, gl.UNSIGNED_BYTE, null);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(sky, 4);
        refresh = true;
      }
      if (refresh) {
        const air = sampleWorld(WORLD_EPOCH + world.tale.future * 1000);
        air.detail = world.detail;
        air.comet = cometAt(air);
        air.rings = ringState(air, air.comet.veil);
        air.lunarLight = lunarLight(air, aspect);
        const sun = projectSun(air, aspect);
        direction = (sun[0] - .5) * aspect;
        through = waterLight(aspect, 1, air, motion, sun, .006)
          * (1 - cloudAt(sun[0], sun[1], aspect, air)) * (1 - air.fog);
        setSky(air, sun, aspect, motion);
        gl.viewport(0, 0, w, h);
        gl.uniform2f(uniforms.uResolution, aspect * h, h);
        gl.uniform1f(uniforms.uPass, 1);
        gl.uniform1f(uniforms.uReflectionReady, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.activeTexture(gl.TEXTURE4);
        gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
        gl.activeTexture(gl.TEXTURE0);
      }
      gl.uniform3f(dawn, world.tale.strength, direction, through);
    },
    destroy() {
      gl.uniform3f(dawn, 0, 0, 0);
      gl.uniform1i(sky, 0);
      gl.deleteTexture(texture);
    },
  };
}

// Both flights evaluate the same curved path, including individual wing
// strokes. Only the reflection is shortened and broken by the present sea.
function flock(ctx, w, h, world, motion, t, seed, reflection, opacity, sampleSea) {
  const u = (t + 11) / 28;
  if (u <= 0 || u >= 1) return;
  const size = Math.min(w, h);
  const horizon = (1 - SEA_LEVEL) * h;
  ctx.save();
  ctx.fillStyle = '#14242d';
  for (let i = 0; i < 11; i++) {
    const side = i % 2 ? 1 : -1;
    const lag = i * .013 + .009 * Math.sin(i * 97);
    const phase = seed * 13 + i * 46;
    const x = w * (1.07 - 1.31 * u + lag + .013 * Math.sin(t * .41 + phase));
    const up = h * (.104 + .140 * Math.sin(u * 2.51) + lag * side * .47 + .012 * Math.sin(.65 * t + phase));
    const y = horizon + up / (2.32 + .32 * world.wind);
    const chop = reflection ? sampleSea(world, x, y, w, h, motion) : null;
    const r = size * (.0091 + .0022 * Math.sin(i * 16.2));
    const beat = (.67 * Math.sin(t * (4.3 + .14 * i) + phase) * motion - .27)
      * (.65 + .35 * Math.cos(t * 1.3 + phase));
    ctx.save();
    ctx.globalAlpha *= opacity * (chop ? .73 - .23 * chop.slope : .60) * (1 - .58 * world.fog);
    ctx.translate(x + (chop?.slope ?? 0) * size * .016, chop ? y - chop.height * h * .006 : horizon - up);
    ctx.scale(r, r * (chop ? -.72 : 1));
    ctx.rotate(.14 * Math.sin(.9 * t + phase));
    ctx.beginPath();
    ctx.moveTo(-1, beat);
    ctx.quadraticCurveTo(-.40, beat * .24 - .23, 0, -.09);
    ctx.quadraticCurveTo(.44, beat * .16 - .26, 1, beat * .91);
    ctx.quadraticCurveTo(.50, beat * .2 - .06, 0, .17);
    ctx.quadraticCurveTo(-.48, beat * .2 - .05, -1, beat);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function create({ start, dawn, seed }, coast) {
  const { sampleSea } = coast;
  const forecast = (gl, program) => createForecast(gl, program, coast);
  return (world, w, h, motion) => {
    const age = world.seconds - start;
    const strength = smooth(0, 25, age) * (1 - smooth(50, 75, age));
    const flight = world.seconds - dawn;
    // A small train of amber facets returns at the same hour one night later.
    const echo = world.memory.tale.fade * world.night
      * (1 - smooth(15, 58, Math.abs(age - DAY_SECONDS - 28)));
    if (!strength && (flight < -11 || flight > 17) && !echo) return;
    const ahead = age * .46 - 14;
    return {
      future: strength ? dawn + ahead : null, strength, createForecast: forecast,
      water(ctx) {
        if (strength) {
          // A little amber light scattered back through the salt air.
          const size = Math.min(w, h);
          ctx.save();
          ctx.translate(.72*w, (1-SEA_LEVEL)*h+.04*size);
          ctx.scale(1, .26);
          ctx.globalAlpha *= strength;
          const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, size*.56);
          glow.addColorStop(0, '#ffbb6b45');
          glow.addColorStop(.39, '#ff916725');
          glow.addColorStop(1, '#ed668800');
          ctx.fillStyle = glow;
          ctx.fillRect(-size, -size, 2*size, 2*size);
          ctx.restore();
          flock(ctx, w, h, world, motion, ahead, seed, true, strength, sampleSea);
        }
        if (!echo) return;
        ctx.save();
        ctx.fillStyle = '#ffcc88';
        for (let i = 0; i < 38; i++) {
          const x = w * (.48 + .24 * Math.sin(i * 351 + seed));
          const y = h * (.86 + .09 * Math.sin(i * 62 + 1.1) ** 2);
          const swell = sampleSea(world, x, y, w, h, motion);
          ctx.globalAlpha = echo * smooth(.16, .77, swell.height) * .78;
          ctx.fillRect(x, y - swell.height * 3, w * .005, 1);
        }
        ctx.restore();
      },
      air(ctx) { flock(ctx, w, h, world, motion, flight, seed, false, 1, sampleSea); },
    };
  };
}
