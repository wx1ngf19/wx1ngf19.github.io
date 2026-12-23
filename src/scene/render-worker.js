import { createUniverse } from './renderer.js?v=reverie-33';
import { setStarlight } from './dreams/library.js?v=reverie-7';

let scene;
let pending;
let frame;

// Wait for the first buffer swap before fading out the preview. In
// particular a software driver can spend a while preparing its first draw.
function publish(status) {
  pending = status;
  if (!frame) frame = requestAnimationFrame(() => {
    frame = 0;
    self.postMessage(pending);
  });
}

self.onmessage = ({ data }) => {
  if (data.type === 'start') {
    const { surface, stars, options } = data;
    options.onUnsupported = () => self.postMessage({ unsupported: true });
    scene = createUniverse(surface, stars, options, publish);
  } else if (data.type === 'starlight') {
    setStarlight(data.daily, data.updatedAt);
  } else if (data.type === 'pointer') {
    scene.setPointer(...data.args);
  } else if (data.type === 'touch') {
    scene.interact(...data.args);
  } else if (data.type === 'resize') {
    scene.resize(data.viewport);
  } else if (data.type === 'active') {
    scene.setActive(data.value);
  } else if (data.type === 'motion') {
    scene.setMotionAmount(data.value);
  } else if (data.type === 'company') {
    scene.setCompany(data.value);
  }
};
