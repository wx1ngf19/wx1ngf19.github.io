import { createUniverse } from './renderer.js?v=reverie-33';
import { createPreview } from './preview.js';
import { sampleWorld } from '../world/time.js?v=reverie-27';
import { setStarlight } from './dreams/library.js?v=reverie-7';

const viewport = () => ({ width: innerWidth, height: innerHeight, ratio: devicePixelRatio || 1 });

export function createStage(motion) {
  const root = document.documentElement;
  const files = document.querySelector('script[data-scene]')?.dataset;
  let surface = document.querySelector('#universe-canvas');
  let stars = document.querySelector('#stars-canvas');
  const preview = createPreview(surface);
  let worker, scene, previewTimer, chart;
  let enabled = true;
  const active = () => enabled && !document.hidden;
  const options = () => ({
    viewport: viewport(), motion, active: active(),
    historyURL: files?.history && new URL(files.history, document.baseURI).href,
  });

  function refreshPreview() {
    clearTimeout(previewTimer);
    if (!active() || root.dataset.renderer === 'webgl') return;
    preview(sampleWorld(), innerWidth, innerHeight);
    previewTimer = setTimeout(refreshPreview, 700);
  }

  function publish({ mode, weather, daylight, observed }) {
    if (root.dataset.renderer !== mode) {
      root.dataset.renderer = mode;
      refreshPreview();
    }
    if (root.dataset.weather !== weather) root.dataset.weather = weather;
    root.style.setProperty('--daylight', daylight);
    root.toggleAttribute('data-observed', observed);
  }

  // A transferred canvas cannot be reclaimed after a worker failure. Keep
  // the controls, clock and preview alive and replace only the two surfaces.
  function local() {
    if (scene) return;
    if (worker) {
      worker.terminate();
      worker = null;
      const replace = old => {
        const fresh = old.cloneNode(false);
        old.replaceWith(fresh);
        return fresh;
      };
      surface = replace(surface);
      stars = replace(stars);
    }
    scene = createUniverse(surface, stars, options(), publish);
    if (chart) setStarlight(chart.daily, chart.updatedAt);
  }

  root.dataset.renderer = 'canvas';
  refreshPreview();
  if (files?.scene && surface.transferControlToOffscreen && typeof Worker === 'function'
      && typeof OffscreenCanvas === 'function') {
    try {
      worker = new Worker(files.scene, { type: 'module', name: 'Reverie sky' });
      worker.onmessage = ({ data }) => {
        if (!worker) return;
        if (data.unsupported) local();
        else publish(data);
      };
      worker.onerror = worker.onmessageerror = () => local();
      const sky = surface.transferControlToOffscreen();
      const land = stars.transferControlToOffscreen();
      worker.postMessage({ type: 'start', surface: sky, stars: land, options: options() }, [sky, land]);
    } catch { local(); }
  } else local();

  function resize() {
    refreshPreview();
    if (worker) worker.postMessage({ type: 'resize', viewport: viewport() });
    else scene.resize(viewport());
  }

  function visibility() {
    refreshPreview();
    if (worker) worker.postMessage({ type: 'active', value: active() });
    else scene.setActive(active());
  }

  function starlight({ detail }) {
    chart = detail;
    if (worker) worker.postMessage({ type: 'starlight', ...chart });
    else setStarlight(chart.daily, chart.updatedAt);
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('reverie:starlight', starlight);
  document.addEventListener('visibilitychange', visibility);
  return {
    setPointer(...args) {
      if (worker) worker.postMessage({ type: 'pointer', args });
      else scene.setPointer(...args);
    },
    interact(...args) {
      if (worker) worker.postMessage({ type: 'touch', args });
      else scene.interact(...args);
    },
    setCompany(value) {
      if (worker) worker.postMessage({ type: 'company', value });
      else scene.setCompany(value);
    },
    setMotionAmount(value) {
      motion = value;
      if (worker) worker.postMessage({ type: 'motion', value });
      else scene.setMotionAmount(value);
    },
    setActive(value) {
      enabled = value;
      visibility();
    },
    destroy() {
      clearTimeout(previewTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('reverie:starlight', starlight);
      document.removeEventListener('visibilitychange', visibility);
      worker?.terminate();
      worker = null;
      scene?.destroy();
    },
  };
}
