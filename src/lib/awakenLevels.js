// How many Awakenings the player has unlocked per Esper (A0 to A6), one
// place for every page: My Espers, My build, Esper collection and Worth
// pulling. Kept in this browser. Older saves kept it as `dupes` on a My build;
// that still counts until a level is set here.
import { loadMyBuilds } from './myBuilds.js';

const KEY = 'nte-team-builder:awakenLevels';
const EVENT = 'nte-awaken-levels';

function readMap() {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) || '{}');
    return m && typeof m === 'object' && !Array.isArray(m) ? m : {};
  } catch {
    return {};
  }
}

/** Awakenings unlocked for an Esper, 0 to 6. */
export function awakenLevel(id) {
  const m = readMap();
  if (Number.isInteger(m[id])) return Math.max(0, Math.min(6, m[id]));
  const b = loadMyBuilds()[id];
  return Math.max(0, Math.min(6, b?.dupes ?? b?.awakenings?.length ?? 0));
}

// Save an awakening level.
export function setAwakenLevel(id, n) {
  try {
    const m = readMap();
    m[id] = Math.max(0, Math.min(6, Math.floor(n) || 0));
    localStorage.setItem(KEY, JSON.stringify(m));
  } catch {
    /* storage unavailable: the level just won't be remembered */
  }
  try {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: { id } }));
  } catch {
    /* no window */
  }
}

/** Re-render on level changes made elsewhere on the page. */
export function onAwakenLevels(fn) {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
}
