// The account bonuses a reader says they have (home furniture levels, Puka Boot Camp
// level, which Espers are at Bond Lv 10), remembered in this browser and used
// by the stat totals.
import { useSyncExternalStore } from 'react';
import { bondStat } from '../data/bond.js';
import { BOOT_CAMP, CAMP_STATS, FURNITURE_MAX, SCREEN_PASSIVE, STAT_FURNITURE } from '../data/maxStats.js';

const KEY = 'nte-team-builder:accountBonus';
const listeners = new Set();

function clean(d) {
  const camp = Math.round(Number(d?.camp) || 0);
  // Before Dec 27, 2026 this was one yes/no (`property`) for everything at its maximum.
  const furniture = Object.fromEntries(
    STAT_FURNITURE.map((f) => {
      const lv = Math.round(Number(d?.furniture?.[f.id] ?? (d?.property ? FURNITURE_MAX : 0)) || 0);
      return [f.id, Math.min(FURNITURE_MAX, Math.max(0, lv))];
    }),
  );
  return {
    furniture,
    // Off keeps the levels, so they come back when it's switched on again.
    furnitureOn: d?.furnitureOn ?? Object.values(furniture).some(Boolean),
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

/** Switches the furniture stats on or off. With no levels picked yet, on starts at the maximum. */
export function setFurnitureOn(on) {
  const none = !Object.values(state.furniture).some(Boolean);
  const full = Object.fromEntries(STAT_FURNITURE.map((f) => [f.id, FURNITURE_MAX]));
  setAccountBonus({ furnitureOn: on, ...(on && none ? { furniture: full } : {}) });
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
  for (const f of STAT_FURNITURE) {
    const lv = s.furnitureOn ? s.furniture[f.id] : 0;
    if (lv) out.push([f.stat, Math.round(f.step * lv * 10) / 10]);
  }
  if (s.camp) BOOT_CAMP[s.camp - 1].forEach((v, i) => v && out.push([CAMP_STATS[i], v]));
  const bond = s.bond.includes(id) && bondStat(id)?.match(/^(.+) \+([\d.]+)%$/);
  if (bond) out.push([PCT.has(bond[1]) ? `${bond[1]}%` : bond[1], Number(bond[2])]);
  if (s.passive && SCREEN_PASSIVE[id]) out.push(...Object.entries(SCREEN_PASSIVE[id].stats));
  return out;
}
