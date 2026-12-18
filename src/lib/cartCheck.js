// Cartridge checker (Tools), as the ZZZ builder's Disc checker: is one Cartridge
// or Console module worth keeping, and for whom?
//
// Every Esper gets a preset from their suggested stats (buildProfiles.js):
// sub stats in three tiers (T1 the top two, T2 the next two, T3 the two after),
// the Cartridge main stats they take (their top two), and their Cartridge sets
// (the first is the one to aim for). Players can edit a copy, add more (e.g. for
// one team) or have one replace the suggested build. An item is scored against
// each preset:
//
//   sub stats  each sub weighted by tier (T1 1, T2 0.6, T3 0.3; a flat stat
//              counts 0.4× when its % version is in a tier), times its value
//              against the S-rank value, against the best four for that preset.
//   Cartridge  main stat 35% of the score (top pick full, second 80%); set: the
//              first listed full marks, another listed −5%, unlisted −15%.
//   module     its shape counts for the preset's first set: full marks; not: −10%
//              (it still adds stats, but no set progress).
//   potential  a module below Lv 20 unlocks more sub stats (at 5, 10, 15, 20):
//              "expected" fills them with an average pick, "best" with the best one.
//
// Grades use thresholds the player can change (as the Disc checker).
import { CHARACTERS, CHARACTER_BY_ID } from '../data/characters.js';
import { CARTRIDGE_BY_ID, MODULE_SUB_STATS, cartridgesFor, unlockedSubs } from '../data/gear.js';
import { CART_SUB_S, MODULE_SUB_S } from '../data/bestBuild.js';
import { recommendStats } from '../data/buildProfiles.js';
import { SET_SHAPES, SHAPES } from '../data/console.js';
import { showBeta } from './betaInfo.js';

export const TIERS = ['T1', 'T2', 'T3'];
const TIER_WEIGHT = { T1: 1, T2: 0.6, T3: 0.3 };
const FLAT_OF = { ATK: 'ATK%', HP: 'HP%', DEF: 'DEF%' };
const FLAT_SHARE = 0.4;

export const DEFAULT_THRESHOLDS = { S: 80, A: 65, B: 50, C: 35, useful: 'B' };
export const GRADE_LETTERS = ['S', 'A', 'B', 'C', 'D'];

const KEY = 'nte-team-builder:cartPresets';
const TH_KEY = 'nte-team-builder:cartThresholds';
const read = (k, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};
// Saved presets and grade thresholds.
export const loadPresets = () => (Array.isArray(read(KEY, [])) ? read(KEY, []) : []);
export const savePresets = (list) => write(KEY, list);
export const loadThresholds = () => ({ ...DEFAULT_THRESHOLDS, ...read(TH_KEY, {}) });
export const saveThresholds = (t) => write(TH_KEY, t);

/** The suggested build as a preset, or null for an Esper without one. */
export function guidePreset(id) {
  const c = CHARACTER_BY_ID[id];
  if (!c?.element) return null;
  let r;
  try {
    r = recommendStats(c);
  } catch {
    return null;
  }
  const order = r.subOrder ?? r.subs;
  return {
    id: `guide:${id}`,
    characterId: id,
    name: 'Suggested build',
    guide: true,
    team: [],
    tiers: { T1: order.slice(0, 2), T2: order.slice(2, 4), T3: order.slice(4, 6) },
    mains: [...new Set([r.mainOrder[0], r.mainOrder[1], r.altMain].filter(Boolean))],
    sets: cartridgesFor(c),
  };
}

/** Every preset: suggested ones (unless replaced) plus the player's. */
export function allPresets(custom = loadPresets()) {
  const replaced = new Set(custom.filter((p) => p.replaces).map((p) => p.characterId));
  const guide = CHARACTERS.filter((c) => !c.upcoming || showBeta())
    .map((c) => (replaced.has(c.id) ? null : guidePreset(c.id)))
    .filter(Boolean);
  return [...guide, ...custom.filter((p) => CHARACTER_BY_ID[p.characterId])];
}

// Copy a preset to edit.
export function copyPreset(id, from = guidePreset(id)) {
  const base = from ?? { tiers: { T1: [], T2: [], T3: [] }, mains: [], sets: [] };
  return {
    id: `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    characterId: id,
    name: 'My build',
    team: [],
    replaces: false,
    tiers: { T1: [...base.tiers.T1], T2: [...base.tiers.T2], T3: [...base.tiers.T3] },
    mains: [...base.mains],
    sets: [...base.sets],
  };
}

const tierOf = (p, stat) => TIERS.find((t) => p.tiers[t]?.includes(stat)) ?? null;
function weight(p, stat) {
  const t = tierOf(p, stat);
  if (t) return { w: TIER_WEIGHT[t], tier: t };
  const pct = FLAT_OF[stat] && tierOf(p, FLAT_OF[stat]);
  return pct ? { w: FLAT_SHARE * TIER_WEIGHT[pct], tier: `${pct}·flat` } : { w: 0, tier: null };
}

// A percentage as a letter grade.
export const gradeOf = (pct, th = DEFAULT_THRESHOLDS) =>
  pct * 100 >= th.S ? 'S' : pct * 100 >= th.A ? 'A' : pct * 100 >= th.B ? 'B' : pct * 100 >= th.C ? 'C' : 'D';
// True when a grade meets the bar.
export const clears = (grade, th = DEFAULT_THRESHOLDS) =>
  GRADE_LETTERS.indexOf(grade) <= GRADE_LETTERS.indexOf(th.useful);

/**
 * item: { kind: 'cartridge', set, main, subs: [{ stat, value }] }
 *    or { kind: 'module', shape, level, subs: [{ stat, value }] }.
 * A sub without a value counts at the S-rank value.
 */
// Quality given to a sub stat whose value is left blank.
export const BLANK_Q = 0.75;

// Score a Cartridge or module against a preset.
export function scoreItem(item, p, th = DEFAULT_THRESHOLDS) {
  const type = item.kind === 'module' ? SHAPES[item.shape]?.type : null;
  const maxOf = (stat) => (type ? MODULE_SUB_S[type]?.[stat] : CART_SUB_S[stat]) ?? 0;
  const subs = (item.subs ?? []).filter((x) => x?.stat);
  const rolls = subs.map((x) => {
    const max = maxOf(x.stat);
    // A blank value counts as an average roll, not a perfect one.
    const q = x.value && max ? Math.min(1, x.value / max) : BLANK_Q;
    return { ...x, ...weight(p, x.stat), q, guessed: !(x.value && max) };
  });
  const got = rolls.reduce((n, r) => n + r.w * r.q, 0);
  const best4 = MODULE_SUB_STATS.map((s) => weight(p, s).w)
    .sort((a, b) => b - a)
    .slice(0, 4)
    .reduce((n, w) => n + w, 0);
  const notes = [];

  // Locked sub stats still to come on a module.
  // Sub stats a module hasn't unlocked yet (one each at Lv 5, 10, 15 and 20).
  const left = item.kind === 'module' ? Math.max(0, 4 - Math.max(subs.length, unlockedSubs(item.level ?? 20))) : 0;
  const free = MODULE_SUB_STATS.filter((s) => !subs.some((x) => x.stat === s)).map((s) => weight(p, s).w);
  const avg = free.length ? free.reduce((n, w) => n + w, 0) / free.length : 0;
  const top = [...free].sort((a, b) => b - a);
  const exp = got + left * avg;
  const best = got + top.slice(0, left).reduce((n, w) => n + w, 0);
  const subPct = (v) => (best4 ? Math.min(1, v / best4) : 0);

  let mainOk = true;
  let mainMul = 1;
  let setFit = 'none';
  let mul = 1;
  if (item.kind === 'cartridge') {
    const rank = p.mains.indexOf(item.main);
    mainOk = rank >= 0;
    mainMul = rank === 0 ? 1 : rank > 0 ? 0.8 : 0;
    if (item.main && !mainOk) notes.push(`${item.main} isn’t a main stat this build takes (${p.mains.join(' / ')})`);
    if (item.set) {
      const si = p.sets.indexOf(item.set);
      setFit = si === 0 ? 'best' : si > 0 ? 'alt' : 'off';
      mul = si === 0 ? 1 : si > 0 ? 0.95 : 0.85;
      if (si < 0) notes.push(`${CARTRIDGE_BY_ID[item.set]?.name} isn’t one of this build’s sets`);
    }
  } else if (item.shape) {
    const fits = SET_SHAPES[p.sets[0]]?.includes(item.shape);
    setFit = fits ? 'best' : 'off';
    mul = fits ? 1 : 0.9;
    if (!fits && p.sets[0]) notes.push(`its shape doesn’t count for ${CARTRIDGE_BY_ID[p.sets[0]]?.name}`);
  }
  const off = rolls.filter((r) => !r.w).map((r) => r.stat);
  if (off.length) notes.push(`${off.join(', ')} unused`);
  const fin = (v) => {
    const s = subPct(v);
    return Math.max(0, Math.min(1, (item.kind === 'cartridge' && item.main ? 0.35 * mainMul + 0.65 * s : s) * mul));
  };
  const pct = fin(got);
  const expPct = fin(exp);
  const bestPct = fin(best);
  return {
    pct,
    expPct,
    bestPct,
    grade: gradeOf(pct, th),
    expGrade: gradeOf(expPct, th),
    bestGrade: gradeOf(bestPct, th),
    mainOk,
    setFit,
    rolls,
    left,
    notes,
  };
}

// Who an item suits, and how well.
export function checkItem(
  item,
  { presets = allPresets(), owned = new Set(), wanted = new Set(), th = DEFAULT_THRESHOLDS, sort = 'score' } = {},
) {
  if (!item || !(item.subs ?? []).some((x) => x?.stat)) return [];
  const out = presets.map((p) => ({
    preset: p,
    character: CHARACTER_BY_ID[p.characterId],
    owned: owned.has(p.characterId),
    wanted: wanted.has(p.characterId),
    ...scoreItem(item, p, th),
  }));
  const by = {
    score: (x, y) => y.pct - x.pct || y.bestPct - x.bestPct,
    potential: (x, y) => y.expPct - x.expPct || y.bestPct - x.bestPct,
    name: (x, y) => x.character.name.localeCompare(y.character.name),
  }[sort];
  return out.sort(by);
}
