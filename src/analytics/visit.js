import { API_ORIGIN, SITE_ORIGIN } from './config.js?v=atlas-1';
import { setStarlight } from '../scene/dreams/library.js?v=reverie-2';

let sent = false;

function privacyEnabled() {
  return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
}

// A foreground tab can outlive several Shanghai dates. Refresh only the
// public aggregate, leaving the single visit and the lantern independent.
function watchLight() {
  let due = 0, timer = 0, loading = false, initial = true;
  async function refresh() {
    clearTimeout(timer);
    if (loading || document.hidden || privacyEnabled()) return;
    const now = Date.now();
    if (now < due) {
      timer = setTimeout(refresh, due - now);
      return;
    }
    loading = true;
    const hour = 3600000;
    const midnight = now + 24 * hour - (now + 8 * hour) % (24 * hour);
    due = Math.min(now + hour, midnight + 1500);
    try {
      const response = await fetch(`${API_ORIGIN}/api/regions?days=90`, {
        credentials: 'omit', referrerPolicy: 'no-referrer', signal: globalThis.AbortSignal?.timeout?.(12000),
      });
      if (!response.ok) throw new Error('Atlas unavailable');
      const { daily, updatedAt } = await response.json();
      setStarlight(daily, updatedAt);
      // An edge cache hit may precede this pageview. Give it one minute.
      if (initial && Date.parse(updatedAt) < now) due = Math.min(due, Date.now() + 62000);
    } catch {
      due = Date.now() + (initial ? 62000 : 5 * 60000);
    } finally {
      initial = loading = false;
      if (!document.hidden) timer = setTimeout(refresh, Math.max(0, due - Date.now()));
    }
  }
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('pageshow', refresh);
  void refresh();
}

function record() {
  if (sent || document.visibilityState !== 'visible') return;
  if (location.origin !== SITE_ORIGIN || privacyEnabled()) return;
  sent = true;
  document.removeEventListener('visibilitychange', record);
  // Only the initial pageview counts towards the atlas. Older deployments
  // still accept visits without advertising the separate overlap signal.
  void fetch(`${API_ORIGIN}/api/visit`, {
    method: 'POST',
    mode: 'cors',
    credentials: 'omit',
    cache: 'no-store',
    keepalive: true,
    referrerPolicy: 'no-referrer',
  }).then(async response => {
    if (response.headers.get('X-Reverie-Lantern') !== '1') return;
    watchLight();
    const { watchLantern } = await import('./lantern.js?v=atlas-1');
    watchLantern();
  }).catch(() => {});
}

document.addEventListener('visibilitychange', record);
record();
