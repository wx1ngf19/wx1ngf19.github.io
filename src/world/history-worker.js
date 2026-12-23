import { basin } from './basin.js?v=reverie-5';
import { bakeNight } from './archive.js';

// One rolling record, keyed by the content-hashed worker URL. No visit data,
// locations or wall-clock offsets are stored. Private browsing may deny IDB.
const version = import.meta.url;
const storage = new Promise(resolve => {
  const request = indexedDB.open('reverie-coast', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('history');
  request.onsuccess = () => resolve(request.result);
  request.onerror = request.onblocked = () => resolve(null);
}).catch(() => null);

async function read() {
  const db = await storage;
  if (!db) return;
  return new Promise(resolve => {
    const request = db.transaction('history').objectStore('history').get('latest');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve();
  });
}

let previous;
const loaded = Promise.race([
  read().catch(() => null),
  new Promise(resolve => setTimeout(resolve, 120)),
]).then(record => {
  if (record?.version === version && record.frames?.length === 7 &&
      record.archive?.pixels instanceof Uint8Array) {
    previous = record;
    basin.restore(record.first, record.frames);
  }
});

self.onmessage = async ({ data: { first, night } }) => {
  await loaded;
  if (previous && previous.archive.night === night &&
      first >= previous.first && first <= previous.first + 3) {
    self.postMessage(previous);
    return;
  }
  const archive = previous?.archive.night === night ? previous.archive : bakeNight(night);
  const frames = Array.from({ length: 7 }, (_, i) => basin.snapshot(first + i));
  previous = { first, frames, archive, version };
  self.postMessage(previous);
  try {
    const db = await storage;
    db?.transaction('history', 'readwrite').objectStore('history').put(previous, 'latest');
  } catch { /* A full or disabled cache never interrupts the live coast. */ }
};
