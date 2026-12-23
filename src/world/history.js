import { basin, INTERVAL } from './basin.js?v=reverie-5';
import { bakeNight } from './archive.js';

// Preserve the familiar shoreline while the next window is calculated.
// The synchronous path also works for file previews and disabled workers.
export function createHistory() {
  let worker, archive, pending, deadline;
  let start = Infinity, end = -Infinity;
  function stop() {
    worker?.terminate();
    worker = null;
    clearTimeout(deadline);
  }
  try {
    const path = document.querySelector('script[data-history]')?.dataset.history;
    if (path) {
      worker = new Worker(path, { type: 'module', name: 'Reverie' });
      worker.onerror = stop;
      worker.onmessageerror = stop;
      worker.onmessage = ({ data }) => {
        clearTimeout(deadline);
        pending = false;
        start = data.first;
        end = start + data.frames.length - 1;
        basin.restore(start, data.frames);
        archive = data.archive;
      };
    }
  } catch { stop(); }

  return {
    update(world) {
      const first = Math.floor(world.seconds / INTERVAL);
      const night = world.celestial.nightIndex;
      const ready = first >= start && first < end && archive?.night === night;
      if (worker && !pending && (!ready || first >= end - 2)) {
        pending = true;
        deadline = setTimeout(stop, 2200);
        worker.postMessage({ first, night });
      }
      if (worker && !ready) return false;
      if (archive?.night !== night) archive = bakeNight(night);
      world.archive = archive;
      world.coast = basin.at(world.seconds);
      return true;
    },
    destroy: stop,
  };
}
