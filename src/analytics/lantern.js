import { API_ORIGIN } from './config.js?v=atlas-1';
import { sampleWorld } from '../world/time.js?v=reverie-23';

const PERIOD = 15000;
const KEY = 'reverie:lantern';

export function watchLantern() {
  if (!navigator.locks) return;
  let timer, atlas = Boolean(document.querySelector('#atlas-dialog')?.open);
  const visible = () => !document.hidden && !atlas;
  function reflect(slot, together) {
    if (Math.floor(Date.now() / PERIOD) !== slot || !visible()) return;
    window.dispatchEvent(new CustomEvent(KEY, { detail: together }));
  }

  async function pulse(slot) {
    // A reload, a duplicated tab and a second window share a single slot.
    // No visitor identifier is created. If storage is blocked, stay dark.
    const record = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (record?.slot === slot) {
      reflect(slot, record.together === true);
      return;
    }
    if (!visible() || Math.floor(Date.now() / PERIOD) !== slot) return;
    localStorage.setItem(KEY, JSON.stringify({ slot }));
    const response = await fetch(`${API_ORIGIN}/api/lantern?slot=${slot}`, {
      method: 'POST', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(5500),
    });
    const together = response.ok && (await response.json()).together === true;
    localStorage.setItem(KEY, JSON.stringify({ slot, together }));
    reflect(slot, together);
  }

  function update() {
    clearTimeout(timer);
    if (!visible()) return;
    const now = Date.now();
    const slot = Math.floor(now / PERIOD);
    if (sampleWorld(now).night > .1) {
      navigator.locks.request(KEY, () => pulse(slot)).catch(() => reflect(slot, false));
    } else reflect(slot, false);
    timer = setTimeout(update, PERIOD - now % PERIOD + 75);
  }

  document.addEventListener('visibilitychange', update);
  window.addEventListener('reverie:atlas', event => { atlas = event.detail.open; update(); });
  window.addEventListener('pageshow', update);
  update();
}
