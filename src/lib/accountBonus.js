// The account bonuses a reader says they have (Property bonus, Puka Boot Camp
// level, which Espers are at Bond Lv 10), remembered in this browser and used
// by the stat totals.
import { useSyncExternalStore } from 'react';
import { bondStat } from '../data/bond.js';
import { BOOT_CAMP, CAMP_STATS, PROPERTY_BONUS, SCREEN_PASSIVE } from '../data/maxStats.js';

const KEY = 'nte-team-builder:accountBonus';
const listeners = new Set();

function clean(d) {
  const camp = Math.round(Number(d?.camp) || 0);
  return {
    property: !!d?.property,
    camp: Math.min(BOOT_CAMP.length, Math.max(0, camp)),
    bond: Array.isArray(d?.bond) ? d.bond.filter((x) => typeof x === 'string') : [],
    passive: !!d?.passive,
  };
}

let state = (() => {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    return clean(null);
  }
})();

export function setAccountBonus(patch) {
  state = clean({ ...state, ...patch });
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable: lasts until the page closes */
  }
  listeners.forEach((fn) => fn());
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const useAccountBonus = () => useSyncExternalStore(subscribe, () => state);

const PCT = new Set(['ATK', 'HP', 'DEF']);

/** The stats those bonuses add for one Esper, as [stat, value] pairs for computeStats. */
export function accountStats(id, s) {
  const out = [];
  if (s.property) out.push(...Object.entries(PROPERTY_BONUS));
  if (s.camp) BOOT_CAMP[s.camp - 1].forEach((v, i) => v && out.push([CAMP_STATS[i], v]));
  const bond = s.bond.includes(id) && bondStat(id)?.match(/^(.+) \+([\d.]+)%$/);
  if (bond) out.push([PCT.has(bond[1]) ? `${bond[1]}%` : bond[1], Number(bond[2])]);
  if (s.passive && SCREEN_PASSIVE[id]) out.push(...Object.entries(SCREEN_PASSIVE[id].stats));
  return out;
}
