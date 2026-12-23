// Small cached layers must live in the same environment as the renderer.
export function makeCanvas() {
  return typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas');
}
