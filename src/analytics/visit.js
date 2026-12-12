import { API_ORIGIN, SITE_ORIGIN } from './config.js?v=atlas-1';
import { setStarlight } from '../scene/dreams/library.js?v=reverie-1';

let sent = false;

async function readLight(allowRefresh) {
  const response = await fetch(`${API_ORIGIN}/api/regions?days=90`, {
    credentials: 'omit', referrerPolicy: 'no-referrer',
  });
  if (!response.ok) return;
  const { daily, updatedAt } = await response.json();
  setStarlight(daily, updatedAt);
  // An edge-cached atlas can predate this visit by up to a minute.
  if (allowRefresh && Date.now() - Date.parse(updatedAt) > 1500) {
    setTimeout(() => {
      if (!document.hidden) void readLight(false).catch(() => {});
    }, 62000);
  }
}

function record() {
  if (sent || document.visibilityState !== 'visible') return;
  if (location.origin !== SITE_ORIGIN || navigator.globalPrivacyControl === true
    || navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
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
    void readLight(true).catch(() => {});
    const { watchLantern } = await import('./lantern.js?v=atlas-1');
    watchLantern();
  }).catch(() => {});
}

document.addEventListener('visibilitychange', record);
record();
