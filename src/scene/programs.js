// Only the coast and one scheduled visitor can own GPU resources at a time.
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

export function createPrograms(canvas, createPass) {
  const gl = canvas.getContext('webgl', {
    alpha: false, antialias: false, depth: false, stencil: false,
    powerPreference: 'low-power', preserveDrawingBuffer: false,
  });
  if (!gl) return null;
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const slots = new Map();
  // This fetch can fail before the first coast snapshot reaches select().
  const sky = import('./sky.js?v=reverie-31').catch(error => {
    console.warn('Using the canvas sky.', error);
    return null;
  });
  let current;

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
      const fragment = compile(gl, gl.FRAGMENT_SHADER, source.fragmentSource(kind, effect?.default));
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
      const kind = world.dream?.kind;
      const active = encounters[kind] ? kind : null;
      const pending = active || world.upcoming;
      for (const slot of slots.values()) {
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
      }
      return current.pass;
    },
    destroy() {
      for (const slot of slots.values()) release(slot);
      current = null;
    },
  };
}
