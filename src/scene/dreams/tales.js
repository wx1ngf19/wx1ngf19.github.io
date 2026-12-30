import { makeCanvas } from '../canvas.js';
import { sampleSea } from '../sea-state.js?v=reverie-6';
import { shoreGeometry } from '../geometry/shore.js?v=reverie-8';
import { lunarLight } from '../moon.js';
import { cometAt } from './comet.js?v=reverie-5';
import { ringState } from './rings.js?v=reverie-6';
import { ridgePose, seedOrigin, waterLight } from './ridge.js?v=reverie-9';

// Supply the existing renderer's tools to the on-demand scenes. Importing
// these separately from each chapter would split the initial worker bundle.
const coast = { makeCanvas, sampleSea, shoreGeometry, lunarLight, cometAt, ringState, ridgePose, seedOrigin, waterLight };

// Only the chapter being read owns a cache. A late import may finish after
// a sleeping tab has already crossed into another chapter.
const chapters = {
  tomorrow: () => import('./tomorrow.js'),
  valley: () => import('./valley.js'),
  spring: () => import('./spring.js'),
};

export function createTales() {
  let current;
  return (world, width, height, motion) => {
    const page = world.memory.tale;
    if (!page) {
      current = undefined;
      return;
    }
    if (current?.start !== page.start) {
      const slot = current = { start: page.start };
      chapters[page.kind]().then(module => {
        if (current === slot) slot.paint = module.create(page, coast);
      }).catch(error => console.warn('Skipping the coastal tale.', error));
    }
    if (world.seconds >= page.start) return current.paint?.(world, width, height, motion);
  };
}
