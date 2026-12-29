// Tools' Inventory: the materials you own, who you are farming for, and what is
// left. Items go by name (their pictures come from lib/icons.js).
//   have:  { [item name]: amount }
//   plans: { [espId]: { from, to, skills: [4 levels], skillsTo, passives: 0-2, life, arc: ''|arcId, aFrom, aTo } }
// Step costs come from data/ascension.js, skills.js and arcMaterials.js; EXP is below.
import { useEffect, useState } from 'react';
import { ARCS, ARC_BY_ID } from '../data/arcs.js';
import { CHARACTER_BY_ID } from '../data/characters.js';
import { BOSS_DROPS, CHARACTER_MATERIALS, FAMILIES, ascensionCost } from '../data/ascension.js';
import { ARC_DYES, ARC_FAMILIES, ARC_MATERIALS, ARC_MATERIAL_SOURCE, arcAscensionCost } from '../data/arcMaterials.js';
import { EXP_GUIDES, EXP_SOURCE, GUIDE_EXP } from '../data/farmList.js';
import {
  BOOK_SOURCE,
  LIFE_COST,
  PASSIVE_COSTS,
  SKILL_BOOKS,
  SKILL_LEVEL_COSTS,
  SKILL_MATS,
  WEEKLY_ITEMS,
} from '../data/skills.js';

const KEY = 'nte-team-builder:inventory';
export const MONEY = 'Beetle Coin';
export const WHO = 'Esper';
export const CRAFT_NOTE = 'Crafting may also cost coins, which aren’t counted here.';

// EXP between level caps, 1-20, 20-30 … 70-80 (nte.th.gl). Levelling an Esper
// costs a quarter of the EXP in Beetle Coins, an Arc three tenths.
const ESPER_EXP = [100790, 212450, 371340, 604740, 985040, 1604650, 2613830];
const ARC_EXP = [38730, 95870, 199200, 344310, 560800, 913460, 1487960];

const STOPS = ['1', '20', '20+', '30', '30+', '40', '40+', '50', '50+', '60', '60+', '70', '70+', '80'].map((s, i) => [
  i,
  `Lv. ${s}`,
]);
const nums = (n) => Array.from({ length: n }, (_, i) => [i + 1, String(i + 1)]);

export const PLUS_HINT = '“Lv. 20+” means the ascension at 20 is done.';
export const newPlan = () => ({
  from: 0,
  to: 13,
  skills: [1, 1, 1, 1],
  skillsTo: 10,
  passives: 0,
  life: true,
  arc: '',
  aFrom: 0,
  aTo: 13,
});
export const canPlan = (id) => !!(CHARACTER_MATERIALS[id] && SKILL_MATS[id]);

// Arcs an Esper can equip (same Arc type), best rank first.
const arcsFor = (id) =>
  ARCS.filter((a) => a.type === CHARACTER_BY_ID[id].arcType && ARC_MATERIALS[a.id])
    .sort((a, b) => 'SAB'.indexOf(a.rarity) - 'SAB'.indexOf(b.rarity) || a.name.localeCompare(b.name))
    .map((a) => [a.id, `${a.name} (${a.rarity})`]);

/** The plan card's controls, in order. */
export const fieldsOf = (id, p) => [
  { type: 'range', label: 'Level', from: 'from', to: 'to', options: STOPS },
  {
    type: 'levels',
    key: 'skills',
    goal: 'skillsTo',
    names: ['Basic', 'Redirect', 'Ultimate', 'Support'],
    goalLabel: 'Skills goal',
    options: nums(10),
  },
  {
    type: 'select',
    label: 'Passives',
    key: 'passives',
    number: true,
    options: [
      [0, 'None yet'],
      [1, 'First unlocked'],
      [2, 'Both unlocked'],
    ],
  },
  { type: 'check', label: 'Include the life skill (Lv. 1 to 5)', key: 'life' },
  { type: 'select', label: 'Arc', key: 'arc', options: [['', 'None'], ...arcsFor(id)] },
  ...(p.arc ? [{ type: 'range', label: 'Arc Lv.', from: 'aFrom', to: 'aTo', options: STOPS }] : []),
];

const last = (s) => s.split(' ').pop();
const ladders = (families, from, title, label) =>
  Object.entries(families).map(([key, names]) => ({
    id: key,
    kind: 'ladder',
    name: title(names),
    from,
    items: names.map((name, i) => ({ name, label: label(name), tier: i + 1 })),
  }));
export const GROUPS = [
  {
    id: 'esperExp',
    kind: 'exp',
    name: 'Esper EXP',
    from: EXP_SOURCE,
    best: 'Elite Guide',
    items: EXP_GUIDES.map((name, i) => ({
      name,
      label: name.replace(' Hunter Guide', ''),
      tier: i + 1,
      exp: GUIDE_EXP[i],
    })),
  },
  {
    id: 'arcExp',
    kind: 'exp',
    name: 'Arc EXP',
    from: 'Houdinii’s Magic Stage',
    best: 'Chaotic Dye',
    items: ARC_DYES.map((d, i) => ({ name: d.name, label: d.name.replace(' Dye', ''), tier: i + 1, exp: d.exp })),
  },
  ...ladders(
    FAMILIES,
    'Open-world anomalies',
    (n) => last(n[0]),
    (n) => n.split(' ')[0],
  ),
  ...ladders(
    SKILL_BOOKS,
    BOOK_SOURCE,
    (n) => `Skill cards: ${n[0]}`,
    (n) => n,
  ),
  ...ladders(
    ARC_FAMILIES,
    ARC_MATERIAL_SOURCE,
    (n) => `Arc: ${n[2]}`,
    (n) => n,
  ),
  {
    id: 'hunt',
    kind: 'single',
    name: 'Anomaly Hunt drops',
    from: 'Anomaly Hunt',
    items: Object.values(BOSS_DROPS).map((b) => ({ name: b.name, label: b.name, tier: 4 })),
  },
  {
    id: 'weekly',
    kind: 'single',
    name: 'Weekly boss drops',
    from: 'Anomaly Pilgrimage',
    items: Object.values(WEEKLY_ITEMS).map((b) => ({ name: b.name, label: b.name, tier: 4 })),
  },
  {
    id: 'life',
    kind: 'single',
    name: 'Life skill',
    from: 'Mall · daily tasks',
    items: [
      { name: 'Dreamless Seed', label: 'Dreamless Seed', tier: 3 },
      { name: 'Fons', label: 'Fons', tier: 2 },
    ],
  },
];

/** What one plan still costs: { [item name]: amount, esperExp, arcExp }. */
export function planCost(id, plan) {
  if (!canPlan(id)) return {};
  const p = { ...newPlan(), ...plan };
  const need = {};
  const add = (k, n) => n && (need[k] = (need[k] ?? 0) + n);
  const addAll = (list) => list?.forEach((m) => add(m.name, m.qty));
  const level = (from, to, key, table, rate, ascend) =>
    climb(
      from,
      to,
      (k) => (add(key, table[k]), add(MONEY, Math.ceil(table[k] * rate))),
      (k) => addAll(ascend((k + 2) * 10)),
    );
  level(p.from, p.to, 'esperExp', ESPER_EXP, 0.25, (at) => ascensionCost(id, at, at + 10));

  const [family] = CHARACTER_MATERIALS[id];
  const [cards, weekly] = SKILL_MATS[id];
  const drop = WEEKLY_ITEMS[weekly].name;
  for (const now of p.skills)
    for (const s of SKILL_LEVEL_COSTS)
      if (s.level > now && s.level <= p.skillsTo) {
        add(MONEY, s.coins);
        add(FAMILIES[family][s.tier - 1], s.qty);
        add(SKILL_BOOKS[cards][s.tier - 1], s.qty);
        add(drop, s.weekly);
      }
  for (const x of PASSIVE_COSTS.slice(p.passives)) {
    add(MONEY, x.coins);
    add(SKILL_BOOKS[cards][x.bookTier - 1], x.books);
    add(drop, x.weekly);
  }
  if (p.life) add('Dreamless Seed', LIFE_COST.seeds), add('Fons', LIFE_COST.fons);
  const arc = ARC_BY_ID[p.arc];
  if (arc) level(p.aFrom, p.aTo, 'arcExp', ARC_EXP, 0.3, (at) => arcAscensionCost(arc, at, at + 10));
  return need;
}

// ---- the sums (the same on the ZZZ, NTE and Silver Palace builders)

/** Adds one stretch of a level bar: even stops lead to a cap (EXP), odd ones to the upgrade at that cap. */
function climb(from, to, onExp, onCap) {
  for (let i = from; i < to; i++) (i % 2 ? onCap : onExp)(i >> 1);
}

/** Everything a set of plans still costs: { [name]: amount, [exp group id]: EXP }. */
export function totalNeed(plans) {
  const sum = {};
  for (const [id, p] of Object.entries(plans))
    for (const [k, n] of Object.entries(planCost(id, p))) sum[k] = (sum[k] ?? 0) + n;
  return sum;
}

/** One card's numbers: each item's need, have, crafted-in amount and what is left. */
export function groupLeft(g, need, have, craft) {
  if (g.kind === 'exp') {
    const want = need[g.id] ?? 0;
    const got = g.items.reduce((t, it) => t + (have[it.name] ?? 0) * it.exp, 0);
    const left = Math.max(0, want - got);
    return { want, got, left, items: Math.ceil(left / g.items.at(-1).exp), done: left === 0 };
  }
  let carry = 0;
  const rows = g.items.map((it) => {
    const want = need[it.name] ?? 0;
    const own = have[it.name] ?? 0;
    const crafted = Math.min(carry, Math.max(0, want - own));
    const spare = own + carry - want;
    // Three of one tier craft into one of the next.
    carry = g.kind === 'ladder' && craft && spare > 0 ? Math.floor(spare / 3) : 0;
    return { ...it, want, own, crafted, left: Math.max(0, want - own - crafted) };
  });
  return { rows, want: rows.reduce((t, r) => t + r.want, 0), done: rows.every((r) => !r.left) };
}

// ---- saved in this browser only
const subs = new Set();
let state = { have: {}, plans: {}, craft: true };
try {
  state = { ...state, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
} catch {
  /* storage blocked: starts empty */
}
const set = (patch) => {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* not kept: fine */
  }
  subs.forEach((f) => f());
};
export function useInventory() {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    subs.add(f);
    return () => subs.delete(f);
  }, []);
  return state;
}
const without = (obj, key) => Object.fromEntries(Object.entries(obj).filter(([k]) => k !== key));
export const setHave = (name, n) => set({ have: n ? { ...state.have, [name]: n } : without(state.have, name) });
export const setPlan = (id, patch) =>
  set({ plans: { ...state.plans, [id]: { ...newPlan(), ...state.plans[id], ...patch } } });
export const removePlan = (id) => set({ plans: without(state.plans, id) });
export const setCraft = (craft) => set({ craft });
export const clearHave = () => set({ have: {} });
/** Adds someone to the plan (if they aren't in it) before opening the Inventory. */
export const track = (id) => !state.plans[id] && setPlan(id, {});
