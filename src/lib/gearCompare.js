// Compares two gear picks (an Arc at a mixing level + a Cartridge set) on one
// Esper, for the Tools page. Each side is the best build for its picks: the
// suggested Console layout for that set and the recommended stats at their
// best S-rank values (data/bestBuild.js), so the difference comes from the
// Arc and set, not from rolls.
//
// Numbers:
// - Attributes screen: lib/statCalc.js (Lv 80, with the Esper's own bonuses).
// - In combat: plus the Arc passive (S-rank text at Mixing 1; each extra copy
//   adds a quarter, so a full Mix doubles it, the usual pattern), the set's
//   4-piece, the Esper's passives and chosen Awakenings, read from their text
//   at full stacks (lib/buffText.js). Buffs for some hits count at half.
// - Damage: ATK × crit × (1 + DMG%) × DEF ignored × RES ignored, relative between sides.
// - Fit: 40 from the guides' ranking of the Arc and set, 60 from Damage
//   (Damage Espers) or from squad buffs (Buff and Survival Espers).
import { ARCS, ARC_BY_ID, RECOMMENDED } from '../data/arcs.js';
import { ARC_PASSIVES } from '../data/arcPassives.js';
import { AWAKENINGS } from '../data/awakenings.js';
import { bestBuild } from '../data/bestBuild.js';
import { ELEMENT_BY_ID } from '../data/elements.js';
import { CARTRIDGE_BY_ID, cartridgesFor } from '../data/gear.js';
import { PASSIVES } from '../data/passives.js';
import { parseBuffs } from './buffText.js';
import { computeStats } from './statCalc.js';

const mixScale = (mix) => 1 + (Math.min(5, Math.max(1, mix || 1)) - 1) / 4;

/** Arc picks in the guides' order: signature first, then the recommended list. */
export function rankedArcs(character) {
  const sig = ARCS.find((a) => a.signature === character.id)?.id;
  return [...new Set([sig, ...(RECOMMENDED[character.id] ?? [])].filter(Boolean))];
}

// Your own rolls on another set's layout: your Cartridge stats, and your
// modules' stats moved onto that set's pieces in order (repeating if it has
// more pieces), so only the set, its shapes and the Arc change.
function withOwnRolls(build, own) {
  const mods = (own?.pieces ?? []).map((p) => p.stats).filter(Boolean);
  if (!mods.length && !own?.cartStats) return build;
  return {
    ...build,
    cartStats: own.cartStats ?? build.cartStats,
    pieces: mods.length ? build.pieces.map((p, i) => ({ ...p, stats: mods[i % mods.length] })) : build.pieces,
  };
}

function sideOf(character, { arc, mix = 1, cartridge }, kitList, own) {
  const best = bestBuild(character, { cartridge, arc });
  if (!best) return null;
  // Your saved build as it is when this side matches its set; otherwise your rolls on this set's layout.
  const build = !own
    ? best
    : own.cartridge === cartridge && own.pieces?.length
      ? { ...own, arc: best.arc }
      : withOwnRolls(best, own);
  const stats = computeStats(character, build, '80', { abilityBonus: true });
  if (!stats) return null;
  const row = (s) => stats.rows.find((r) => r.stat === s)?.total ?? 0;
  const elName = ELEMENT_BY_ID[character.element]?.name;
  const el = character.element;
  const screen = {
    ATK: row('ATK'),
    HP: row('HP'),
    'CRIT Rate': row('CRIT Rate'),
    'CRIT DMG': row('CRIT DMG'),
    'DMG%': row(`${elName} DMG%`) + row('DMG%'),
  };
  const combat = { 'ATK%': 0, 'CRIT Rate': 0, 'CRIT DMG': 0, 'DMG%': 0, 'DEF ignored': 0, 'RES ignored': 0, 'HP%': 0 };
  const squad = { 'ATK%': 0, 'CRIT DMG': 0, 'DMG%': 0 };
  const effects = [];
  const nice = { 'ATK%': 'ATK', 'DMG%': 'DMG', 'HP%': 'HP' };
  const cap = (x) => `${x[0].toUpperCase()}${x.slice(1)}`;
  const apply = (list, label, set) => {
    for (const e of list) {
      const why = e.el && e.el !== el ? `${cap(e.el)} hits only` : null;
      const ok = !why;
      if (ok) combat[e.stat] += e.part ? e.value / 2 : e.value;
      if (e.squad && e.stat in squad) squad[e.stat] += e.value;
      const text = e.res
        ? `ignores ${e.value}%${e.el ? ` ${cap(e.el)}` : ''} RES`
        : `${nice[e.stat] ?? e.stat} +${e.value}%${e.el ? ` (${cap(e.el)})` : ''}`;
      effects.push({ set, text: `${label(e)}: ${text}${e.squad ? ' · team' : ''}`, on: ok, why, part: e.part });
    }
  };

  const a = ARC_BY_ID[build.arc];
  if (a) {
    const k = mixScale(mix);
    const list = parseBuffs(ARC_PASSIVES[a.id]?.text ?? [a.passive]).map((b) => ({
      ...b,
      value: Math.round(b.value * k * 10) / 10,
    }));
    apply(list, () => `${a.name} M${mix}`, 'arc');
    if (!list.length) effects.push({ set: 'arc', text: `${a.name}: ${a.passive}`, on: true, other: true });
  }
  const c = CARTRIDGE_BY_ID[build.cartridge];
  if (c) {
    // Street Boxer's always-on CRIT Rate is already on the Attributes screen;
    // its text's first +14% stands for the conditional second one.
    apply(parseBuffs([c.four]), () => `${c.name} 4-pc`, 'set');
  }
  apply(kitList, (e) => `${character.name}’s ${e.from}`, 'kit');

  // In-combat ATK% adds on base ATK (character + Arc), like the screen's ATK%.
  const atk = screen.ATK + Math.round(((stats.rows.find((r) => r.stat === 'ATK')?.base ?? 0) * combat['ATK%']) / 100);
  const cr = Math.min(100, screen['CRIT Rate'] + combat['CRIT Rate']);
  const cd = screen['CRIT DMG'] + combat['CRIT DMG'];
  const dmgPct = screen['DMG%'] + combat['DMG%'];
  // DMG% shares a bucket with team buffs, so a typical +40% already in the
  // fight keeps one set's +10% from counting as a full 10%.
  // RES ignored is its own multiplier: each % of the enemy's RES removed is
  // about 1% more damage of that element (it doesn't share the DMG% bucket).
  const output =
    atk *
    (1 + (cr / 100) * (cd / 100)) *
    (1 + (40 + dmgPct) / 100) *
    (1 + combat['DEF ignored'] / 200) *
    (1 + combat['RES ignored'] / 100);

  const arcs = rankedArcs(character);
  const sets = cartridgesFor(character);
  return {
    arc: build.arc,
    cartridge: build.cartridge,
    mix,
    rankArc: arcs.indexOf(build.arc),
    rankSet: sets.indexOf(build.cartridge),
    screen,
    inCombat: {
      ATK: atk,
      'CRIT Rate': Math.round(cr * 10) / 10,
      'CRIT DMG': Math.round(cd * 10) / 10,
      'DMG%': Math.round(dmgPct * 10) / 10,
      'DEF ignored': combat['DEF ignored'],
      'RES ignored': combat['RES ignored'],
    },
    squad,
    effects,
    output,
  };
}

/** The Esper's own buffs: passives and the chosen Awakenings (ids like 'A1'). */
export function kitList(character, awakened = []) {
  const out = [];
  const ps = PASSIVES[character.id] ?? {};
  for (const key of ['p1', 'p2'])
    if (ps[key]) out.push(...parseBuffs([ps[key].text]).map((b) => ({ ...b, from: ps[key].name })));
  for (const aw of AWAKENINGS[character.id] ?? []) {
    if (awakened.includes(aw.id))
      out.push(...parseBuffs([aw.effect]).map((b) => ({ ...b, from: `${aw.id} ${aw.name}` })));
  }
  return out;
}

const recPoints = (ra, rs) =>
  (ra === 0 ? 22 : ra === 1 ? 18 : ra > 1 ? 14 : 6) + (rs === 0 ? 18 : rs === 1 ? 14 : rs > 1 ? 11 : 4);

/** Both sides, scored against each other. Null when either can't be built. */
export function compareGear(character, A0, B0, awakened = [], own = null) {
  const kit = kitList(character, awakened);
  const A = sideOf(character, A0, kit, own);
  const B = sideOf(character, B0, kit, own);
  if (!A || !B) return null;
  const damage = character.roles.includes('Damage');
  const best = Math.max(A.output, B.output);
  const sq = (s) => s.squad['ATK%'] + s.squad['CRIT DMG'] + s.squad['DMG%'];
  const sqBest = Math.max(sq(A), sq(B));
  for (const s of [A, B]) {
    const rec = recPoints(s.rankArc, s.rankSet);
    const out = damage
      ? 60 * (s.output / best) ** 4
      : sqBest > 0
        ? 40 * (sq(s) / sqBest) + 20 * (s.output / best) ** 4
        : 60 * (s.output / best) ** 4;
    s.fit = Math.round(rec + out);
  }
  return { A, B, gain: (B.output / A.output - 1) * 100, damage };
}
