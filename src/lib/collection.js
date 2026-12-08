// Which Espers the player has recruited or wants, kept in this browser only, and
// which missing ones would add the most to their account (as on the ZZZ builder).
import { CHARACTERS, CHARACTER_BY_ID, acquisition } from '../data/characters.js';
import { availability, availabilityWeight } from './availability.js';
import { PRESETS } from '../data/presets.js';

const KEY = 'nte-team-builder:owned';
const WANT_KEY = 'nte-team-builder:wanted';

const readSet = (k) => {
  try {
    const v = JSON.parse(localStorage.getItem(k) ?? 'null');
    return Array.isArray(v) ? new Set(v) : null; // null: never set up
  } catch {
    return null;
  }
};
const writeSet = (k, set) => {
  try {
    localStorage.setItem(k, JSON.stringify([...set]));
    return true;
  } catch {
    return false;
  }
};
export const loadOwned = () => readSet(KEY);
export const saveOwned = (set) => writeSet(KEY, set);
export const loadWanted = () => readSet(WANT_KEY) ?? new Set();
export const saveWanted = (set) => writeSet(WANT_KEY, set);

export const shortName = (c) => c.name.split(' ')[0];

/** Espers shown in the collection: released ones, then announced ones last. */
export const COLLECTION = [...CHARACTERS].sort((a, b) => (a.upcoming ? 1 : 0) - (b.upcoming ? 1 : 0) || a.name.localeCompare(b.name));

/**
 * Missing Espers worth a pull, best first: [{ character, teams, partners, near,
 * how, score }]. teams: recommended teams this Esper would complete with Espers
 * you have; near: teams one more Esper short; partners: who they'd team with most;
 * how: 'limited', 'standard', 'a-rank', 'free' or 'upcoming'.
 */
export function worthPulling(owned) {
  const out = [];
  for (const c of CHARACTERS) {
    if (owned.has(c.id)) continue;
    const mine = PRESETS.map((p, rank) => ({ ...p, rank })).filter((p) => p.members.includes(c.id));
    const missing = (p) => p.members.filter((m) => m !== c.id && !owned.has(m)).length;
    const done = mine.filter((p) => !missing(p));
    const near = mine.filter((p) => missing(p) === 1);
    if (!done.length && !near.length) continue;
    const partners = new Map();
    done.forEach((p) => p.members.forEach((m) => m !== c.id && partners.set(m, (partners.get(m) ?? 0) + 1)));
    const fit = done.reduce((s, p) => s + 1 / (1 + p.rank * 0.05), 0) + near.length * 0.3 + (c.rarity === 'S' ? 0.3 : 0);
    // Espers on a banner now rank higher; ones whose banner is long gone rank lower.
    const how = c.upcoming ? 'upcoming' : acquisition(c);
    const avail = how === 'limited' || how === 'upcoming' ? availability(c.id) : null;
    const score = fit * availabilityWeight(avail);
    out.push({
      character: c,
      teams: done,
      near,
      partners: [...partners.entries()].sort((x, y) => y[1] - x[1]).map(([id]) => CHARACTER_BY_ID[id]).filter(Boolean),
      how: avail?.state === 'now' ? 'now' : avail?.state === 'soon' ? 'soon' : how,
      avail,
      score,
    });
  }
  return out.sort((x, y) => y.score - x.score);
}
