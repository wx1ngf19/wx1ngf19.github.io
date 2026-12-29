import { changesProjection } from '../world/dreams.js?v=reverie-6';
import { corners } from '../world/lattice.js';

// Only the coast and one alternate program own GPU resources at a time.
// Explicit imports give each encounter its own independently cacheable file.
const encounters = {
  transit: () => import('./dreams/transit.js'),
  observer: () => import('./dreams/observer.js'),
  gravity: () => import('./dreams/gravity.js'),
  abyss: () => import('./dreams/abyss.js'),
  roche: () => import('./dreams/roche.js'),
  anchor: () => import('./dreams/anchor.js'),
  pelagos: () => import('./dreams/pelagos.js'),
  bell: () => import('./dreams/bell.js'),
  lastlight: () => import('./dreams/lastlight.js'),
  harvest: () => import('./dreams/harvest.js'),
  recursion: () => import('./dreams/recursion.js'),
  perihelion: () => import('./dreams/perihelion.js'),
};

function programFor(kind) {
  if (changesProjection(kind)) return 'visions';
  return encounters[kind] ? kind : null;
}

export const vertexSource = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

export function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

export function createPrograms(canvas, createPass, initialScene) {
  const gl = canvas.getContext('webgl', {
    alpha: false, antialias: false, depth: false, stencil: false,
    powerPreference: 'low-power', preserveDrawingBuffer: false,
  });
  if (!gl) return null;
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const slots = new Map();
  // 4 KiB for the whole sky and ocean, shared by every program. Unit 2
  // belongs to the bell lens. Restore the active unit after setup.
  const lattice = gl.getExtension('OES_texture_float') && gl.createTexture();
  if (lattice) {
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, lattice);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array(corners));
    gl.activeTexture(gl.TEXTURE0);
  }
  // This fetch can fail before the first coast snapshot reaches select().
  const sky = import('./sky.js?v=reverie-31').catch(error => {
    console.warn('Using the canvas sky.', error);
    return null;
  });
  let current;
  // Link the visible program while the history worker is still baking
  // the first tide. select() adopts this slot when the archive arrives.
  request(programFor(initialScene) || 'coast');

  function request(kind) {
    if (slots.has(kind)) return;
    const slot = { kind };
    slots.set(kind, slot);
    Promise.all([sky, encounters[kind]?.()]).then(([source, effect]) => {
      if (slots.get(kind) !== slot || gl.isContextLost()) return;
      if (!source) {
        slot.failed = true;
        return;
      }
      slot.effect = effect;
      const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
      const fragment = compile(gl, gl.FRAGMENT_SHADER, source.fragmentSource(kind, effect?.default, !!lattice));
      const program = gl.createProgram();
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.bindAttribLocation(program, 0, 'aPosition');
      gl.linkProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      slot.program = program;
    }).catch(error => {
      slot.failed = true;
      console.warn('Sky unavailable', kind, error);
    });
  }

  function ready(slot) {
    if (slot?.linked) return true;
    if (!slot?.program || slot.failed) return false;
    const program = slot.program;
    // Query LINK_STATUS only after completion. Checking each shader as it
    // was submitted serialized compilation and blocked input on startup.
    if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      slot.failed = true;
      console.warn('Sky link failed', slot.kind, gl.getProgramInfoLog(program));
      return false;
    }
    slot.linked = true;
    return true;
  }

  function release(slot) {
    if (slot.pass) slot.pass.destroy();
    else if (slot.program) gl.deleteProgram(slot.program);
    slots.delete(slot.kind);
  }

  return {
    select(world, width, height) {
      const active = programFor(world.dream?.kind);
      const pending = active || programFor(world.upcoming);
      for (const slot of slots.values()) {
        if (slot.kind === 'visions' && !pending) continue;
        if (slot.kind !== 'coast' && slot.kind !== pending) {
          if (slot === current) current = null;
          release(slot);
        }
      }
      // Joining mid-event should compile the visible scene first.
      if (!active) request('coast');
      if (pending) request(pending);
      const visitor = slots.get(pending);
      const available = ready(visitor);
      if (active && (available || visitor.failed)) request('coast');
      const coast = slots.get('coast');
      const next = active && available ? visitor : ready(coast) ? coast : null;
      if (!next) return null;
      if (current !== next) {
        current = next;
        current.pass ??= createPass(gl, current.program, current.effect);
        current.pass.activate(width, height);
        if (lattice) gl.uniform1i(gl.getUniformLocation(current.program, 'uLattice'), 3);
      }
      return current.pass;
    },
    destroy() {
      for (const slot of slots.values()) release(slot);
      if (lattice) gl.deleteTexture(lattice);
      current = null;
    },
  };
}
