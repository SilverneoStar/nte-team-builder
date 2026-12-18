// Stat goals for the "Stat progress" bars on My build (ported from the ZZZ
// builder). Goals are the community guides' recommended endgame stats
// (data/endgame.js); a range like "50% ~ 80%+" sets the goal at its low end and
// keeps the top as a stretch.
import { ELEMENT_BY_ID } from '../data/elements.js';
import { ENDGAME } from '../data/endgame.js';
import { computeStats } from './statCalc.js';

const KEY = 'nte-team-builder:myStats';
// Endgame keys → the stat rows computeStats returns.
const ROW = {
  hp: 'HP',
  atk: 'ATK',
  def: 'DEF',
  critRate: 'CRIT Rate',
  critDmg: 'CRIT DMG',
  universal: 'DMG%',
  cycle: 'Cycle Intensity',
  break: 'Break Intensity',
};
const ORDER = ['hp', 'atk', 'def', 'critRate', 'critDmg', 'element', 'universal', 'cycle', 'break'];

const nums = (v) => (String(v).match(/[\d,.]+/g) ?? []).map((n) => Number(n.replace(/,/g, ''))).filter(Number.isFinite);

/** [{ key, stat, label, value, top, pct }] for an Esper, or [] when the guides give no numbers. */
export function goalsOf(c) {
  const e = ENDGAME[c.id]?.endgame;
  if (!e) return [];
  const el = ELEMENT_BY_ID[c.element]?.name;
  return ORDER.filter((k) => e[k]).map((k) => {
    const n = nums(e[k]);
    const pct = String(e[k]).includes('%');
    return {
      key: k,
      stat: k === 'element' ? `${el} DMG%` : ROW[k],
      label: k === 'element' ? `${el} DMG` : k === 'universal' ? 'Universal DMG' : ROW[k],
      value: n[0],
      top: n.length > 1 ? n.at(-1) : null,
      pct,
    };
  });
}

/** Stats worked out from a build at Lv 80 (out of combat), by stat name. */
export function estimateStats(c, build) {
  if (!build) return {};
  const s = computeStats(
    c,
    { arc: build.arc, cartStats: build.cartStats, pieces: build.pieces, cartridge: build.cartridge },
    '80',
  );
  return s ? Object.fromEntries(s.rows.map((r) => [r.stat, r.total])) : {};
}

// Read the reader's stats for an Esper.
export function loadMyStats(id) {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')[id] ?? {};
  } catch {
    return {};
  }
}

// Save the reader's stats.
export function saveMyStats(id, stats) {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    if (Object.keys(stats).length) all[id] = stats;
    else delete all[id];
    localStorage.setItem(KEY, JSON.stringify(all));
    return true;
  } catch {
    return false;
  }
}

// A goal value as text.
export const fmtGoal = (v, pct) => (pct ? `${Math.round(v * 10) / 10}%` : Math.round(v).toLocaleString('en-US'));
