// Compares two gear picks (an Arc at a mixing level + a Cartridge set and main stat) on one
// Esper, for the Tools page. Each side is the best build for its picks: the
// suggested Console layout for that set and the recommended stats at their
// best S-rank values (data/bestBuild.js), so the difference comes from the
// Arc and set, not from rolls.
//
// Numbers:
// - Attributes screen: lib/statCalc.js (Lv 80, with the full Property bonus).
// - In combat: plus the Arc passive at its Mixing tier (its own fully mixed
//   values, data/arcMix.js: from 1.3 to 2 times the single copy), the set's
//   4-piece, the Esper's passives, chosen Awakenings and their 3- and
//   6-awakening bonuses, read from their text
//   at full stacks (lib/buffText.js). Buffs for some hits count at half.
// - Damage: ATK × crit × (1 + DMG%) × DEF × RES (lib/damage.js), relative between sides.
// - Fit: 0–100 from what the gear gives, not from guide rankings: 40 from
//   what it does for this Esper (effectFit: how many of its effects turn on,
//   weighted by what their role uses), 60 from Damage (Damage Espers) or from
//   team buffs and Damage (Buff and Survival Espers). Team buffs count by how
//   many teammates they help, when a team is picked.
import { ARCS, ARC_BY_ID, RECOMMENDED } from '../data/arcs.js';
import { setProgress } from '../data/console.js';
import { CHARACTER_BY_ID } from '../data/characters.js';
import { ARC_PASSIVES } from '../data/arcPassives.js';
import { arcTextAt, mixFallback } from '../data/arcMix.js';
import { AWAKENINGS, RESONANCES } from '../data/awakenings.js';
import { bestBuild } from '../data/bestBuild.js';
import { cartStatMax } from '../data/cartValues.js';
import { ELEMENT_BY_ID } from '../data/elements.js';
import { CARTRIDGE_BY_ID, cartridgesFor } from '../data/gear.js';
import { PROPERTY_BONUS } from '../data/maxStats.js';
import { PASSIVES } from '../data/passives.js';
import { parseBuffs } from './buffText.js';
import { defGain, resGain } from './damage.js';
import { computeStats } from './statCalc.js';

const PROPERTY = Object.entries(PROPERTY_BONUS);
const cap = (x) => `${x[0].toUpperCase()}${x.slice(1)}`;
const DAMAGE_STATS = new Set(['ATK%', 'CRIT Rate', 'CRIT DMG', 'DMG%', 'DEF ignored', 'RES ignored']);

// Espers whose damage is split between their own element and Mental: a buff to
// one of the two counts for half their hits.
const SPLIT = { nitsa: ['psyche', 'mental'] };

/** Cartridge main stats that change an Esper's own damage, for the pickers. */
export const damageMains = (character) => [
  'CRIT Rate',
  'CRIT DMG',
  'ATK%',
  ...(SPLIT[character.id] ?? [character.element])
    .filter(Boolean)
    .map((e) => `${ELEMENT_BY_ID[e]?.name ?? cap(e)} DMG%`),
];

/** Whether a team buff helps this Esper. */
export function helps(e, c) {
  if (!c) return false;
  if (e.el && e.el !== c.element) return false;
  if (DAMAGE_STATS.has(e.stat)) return c.roles.includes('Damage') || e.stat === 'ATK%';
  return true;
}

// How much each stat matters to a role (1 = core).
const USE = {
  Damage: { 'ATK%': 1, 'CRIT Rate': 1, 'CRIT DMG': 1, 'DMG%': 1, 'DEF ignored': 1, 'RES ignored': 1, 'HP%': 0.2 },
  Buff: { 'ATK%': 0.6, 'HP%': 0.4, 'CRIT Rate': 0.3, 'CRIT DMG': 0.3, 'DMG%': 0.3 },
  Survival: { 'HP%': 1, 'ATK%': 0.4, 'DMG%': 0.2, 'CRIT Rate': 0.2, 'CRIT DMG': 0.2 },
};

/**
 * How well a side's gear works for the Esper, 0–1 for the Arc, the set and
 * overall: each effect that turns on counts by how much the role uses its stat
 * (team buffs by how many teammates they help); effects that stay off count 0.
 */
export function effectFit(side, character, team = []) {
  const role = character.roles[0] ?? 'Damage';
  const mates = team.map((id) => CHARACTER_BY_ID[id]).filter(Boolean);
  const value = (e) => {
    if (!e.on) return 0;
    let v = USE[role]?.[e.stat] ?? 0.2;
    if (e.squad) v = Math.max(v, mates.length ? mates.filter((m) => helps(e, m)).length / mates.length : 0.7);
    return e.part ? v * 0.75 : v;
  };
  const piece = (slot) => {
    const list = side.effects.filter((e) => e.slot === slot && !e.other && e.stat);
    if (!list.length) return side.effects.some((e) => e.slot === slot) ? 0.5 : 0;
    const vals = list.map(value).sort((x, y) => y - x);
    return Math.min(1, vals[0] * 0.7 + (vals.slice(1).reduce((t, v) => t + v, 0) / Math.max(1, vals.length - 1)) * 0.3);
  };
  const arc = piece('arc');
  const set = piece('set');
  return { arc, set, all: 0.5 * arc + 0.5 * set };
}

const NICE = { 'ATK%': 'ATK', 'DMG%': 'DMG', 'HP%': 'HP' };
const listText = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/**
 * What a Cartridge set's 4-piece is for, in one plain line: who it suits,
 * what the wearer gets and what the team gets. E.g. "For Psyche Espers. The
 * wearer gets DMG." Sets whose effect isn't a stat (shields, healing) use their text.
 */
export function cartPurpose(id) {
  const c = CARTRIDGE_BY_ID[id];
  if (!c) return null;
  const list = parseBuffs([c.four]);
  const el = list.find((e) => e.el)?.el ?? c.two.match(/^(\w+) DMG/)?.[1]?.toLowerCase();
  const isEl = el && ELEMENT_BY_ID[el];
  const team = list.filter((e) => e.squad);
  const own = [...new Set(list.filter((e) => !e.squad).map((e) => (e.res ? 'RES ignore' : (NICE[e.stat] ?? e.stat))))];
  const tank = /shield|heal/i.test(c.four) || (own.length === 1 && own[0] === 'HP');
  if (!list.length)
    return `${isEl ? `For ${ELEMENT_BY_ID[el].name} Espers. ` : tank ? 'For Survival Espers. ' : ''}${c.four.split('. ')[0].replace(/\.$/, '')}.`;
  const parts = [
    own.length && `The wearer gets ${listText(own)}`,
    team.length && `the whole team gets ${listText([...new Set(team.map((e) => NICE[e.stat] ?? e.stat))])}`,
  ].filter(Boolean);
  const text = `${parts.join(', and ').replace(/^the/, 'The')}.`;
  const who = isEl
    ? `${ELEMENT_BY_ID[el].name} Espers`
    : team.length && !own.length
      ? 'Buff Espers'
      : tank
        ? 'Survival Espers'
        : null;
  return `${who ? `For ${who}. ` : ''}${text}`;
}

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

function sideOf(character, { arc, mix = 1, cartridge, main }, kitList, own) {
  const best = bestBuild(character, { cartridge, arc });
  if (!best) return null;
  // Your saved build as it is when this side matches its set; otherwise your rolls on this set's layout.
  let build = !own
    ? best
    : own.cartridge === cartridge && own.pieces?.length
      ? { ...own, arc: best.arc }
      : withOwnRolls(best, own);
  // A picked main stat replaces the build's; the sub stats stay, so only the main stat changes.
  const cs = build.cartStats;
  if (main && main !== cs?.main?.stat)
    build = { ...build, cartStats: { subs: [], ...cs, main: { stat: main, value: cartStatMax('main', main) } } };
  const stats = computeStats(character, build, '80', { extra: PROPERTY });
  if (!stats) return null;
  const row = (s) => stats.rows.find((r) => r.stat === s)?.total ?? stats.other.find((r) => r.stat === s)?.value ?? 0;
  const els = SPLIT[character.id] ?? [character.element];
  const screen = {
    ATK: row('ATK'),
    HP: row('HP'),
    'CRIT Rate': row('CRIT Rate'),
    'CRIT DMG': row('CRIT DMG'),
    'DMG%':
      row('DMG%') + els.reduce((t, e) => t + row(`${ELEMENT_BY_ID[e]?.name ?? cap(e ?? '')} DMG%`), 0) / els.length,
  };
  const combat = { 'ATK%': 0, 'CRIT Rate': 0, 'CRIT DMG': 0, 'DMG%': 0, 'DEF ignored': 0, 'RES ignored': 0, 'HP%': 0 };
  const squad = { 'ATK%': 0, 'CRIT DMG': 0, 'DMG%': 0 };
  // Every team buff this side gives, for the team view: [{ stat, value, el, from }].
  const squadList = [];
  const effects = [];
  const nice = { 'ATK%': 'ATK', 'DMG%': 'DMG', 'HP%': 'HP' };
  const apply = (list, label, set) => {
    for (const e of list) {
      const why = e.el && !els.includes(e.el) ? `${cap(e.el)} hits only` : null;
      const ok = !why;
      const part = e.part || (!!e.el && els.length > 1);
      if (ok) combat[e.stat] += part ? e.value / 2 : e.value;
      if (e.squad && e.stat in squad) squad[e.stat] += e.value;
      if (e.squad) squadList.push({ ...e, from: label(e) });
      const text = e.res
        ? e.shred
          ? `lowers ${cap(e.el)} RES by ${e.value}%`
          : `ignores ${e.value}%${e.el ? ` ${cap(e.el)}` : ''} RES`
        : `${nice[e.stat] ?? e.stat} +${e.value}%${e.el ? ` (${cap(e.el)})` : ''}`;
      effects.push({
        set,
        slot: set,
        stat: e.stat,
        value: e.value,
        squad: e.squad,
        el: e.el,
        text: `${label(e)}: ${text}${e.squad ? ' · team' : ''}`,
        on: ok,
        why,
        part,
      });
    }
  };

  const a = ARC_BY_ID[build.arc];
  if (a) {
    const base = ARC_PASSIVES[a.id]?.text ?? [a.passive];
    const text = arcTextAt(a.id, base, mix);
    const k = text ? 1 : mixFallback(mix);
    const list = parseBuffs(text ?? base).map((b) => ({ ...b, value: Math.round(b.value * k * 10) / 10 }));
    apply(list, () => `${a.name} M${mix}`, 'arc');
    if (!list.length) effects.push({ set: 'arc', slot: 'arc', text: `${a.name}: ${a.passive}`, on: true, other: true });
  }
  const c = CARTRIDGE_BY_ID[build.cartridge];
  if (c) {
    // Street Boxer's always-on CRIT Rate is already on the Attributes screen;
    // its text's first +14% stands for the conditional second one.
    // All 2-block layouts, and own builds still missing a shape, only have the 2-piece or less.
    const prog = setProgress(c.id, build.pieces ?? []);
    const has4 = !build.pieces?.length || prog.four;
    const four = has4 ? parseBuffs([c.four]) : [];
    apply(four, () => `${c.name} 4-pc`, 'set');
    if (!has4)
      effects.push({
        set: 'set',
        slot: 'set',
        text: `${c.name}: 4-piece`,
        on: false,
        why: 'this layout uses the 2-piece only',
      });
    else if (!four.length)
      effects.push({ set: 'set', slot: 'set', text: `${c.name} 4-pc: ${c.four}`, on: true, other: true });
  }
  apply(kitList, (e) => `${character.name}’s ${e.from}`, 'kit');

  // In-combat ATK% adds on base ATK (character + Arc), like the screen's ATK%.
  const atk = screen.ATK + Math.round(((stats.rows.find((r) => r.stat === 'ATK')?.base ?? 0) * combat['ATK%']) / 100);
  const crRaw = screen['CRIT Rate'] + combat['CRIT Rate'];
  const cr = Math.min(100, crRaw);
  const cd = screen['CRIT DMG'] + combat['CRIT DMG'];
  const dmgPct = screen['DMG%'] + combat['DMG%'];
  // DMG% shares a bucket with team buffs, so a typical +40% already in the
  // fight keeps one set's +10% from counting as a full 10%.
  // DEF and RES are their own multipliers, against a usual enemy of the same
  // level. Mental hits skip DEF, so DEF ignored does nothing for them.
  const mental = els.filter((e) => e === 'mental').length / els.length;
  const output =
    atk *
    (1 + (cr / 100) * (cd / 100)) *
    (1 + (40 + dmgPct) / 100) *
    defGain(combat['DEF ignored'], mental) *
    resGain(combat['RES ignored']);

  const arcs = rankedArcs(character);
  const sets = cartridgesFor(character);
  return {
    arc: build.arc,
    cartridge: build.cartridge,
    main: build.cartStats?.main?.stat ?? null,
    critOver: Math.max(0, Math.round((crRaw - 100) * 10) / 10),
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
    squadList,
    effects,
    output,
  };
}

/** One side on its own (for comparing two whole builds): picks { arc, mix, cartridge, main }, own = a saved build or null. */
export const gearSide = (character, picks, awakened = [], own = null) =>
  sideOf(character, picks, kitList(character, awakened), own);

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
  for (const r of RESONANCES[character.id] ?? []) {
    if (awakened.length >= r.at)
      out.push(...parseBuffs([r.effect]).map((b) => ({ ...b, from: `${r.at} awakenings ${r.name}` })));
  }
  return out;
}

/**
 * CRIT Rate against CRIT DMG as the only difference: how much CRIT Rate the
 * Esper needs before the Cartridge's main stat for CRIT DMG to win, and what
 * they have. Null when anything else differs too.
 */
export function critMainRule(A, B) {
  if (A.arc !== B.arc || A.mix !== B.mix || A.cartridge !== B.cartridge) return null;
  const dmg = [A, B].find((s) => s.main === 'CRIT DMG');
  const rate = [A, B].find((s) => s.main === 'CRIT Rate');
  if (!dmg || !rate) return null;
  const cd = dmg.inCombat['CRIT DMG'];
  const dCd = cd - rate.inCombat['CRIT DMG'];
  const dCr = rate.inCombat['CRIT Rate'] + rate.critOver - dmg.inCombat['CRIT Rate'] - dmg.critOver;
  if (dCd <= 0 || dCr <= 0 || cd <= dCd) return null;
  // Below the cap both stats count in full; past it, the CRIT Rate main stat only fills up to 100%.
  const open = ((cd - dCd) * dCr) / dCd;
  const need = open + dCr <= 100 ? open : 100 * (1 - dCd / cd);
  return { need: Math.round(need), have: Math.round((dmg.inCombat['CRIT Rate'] + dmg.critOver) * 10) / 10 };
}

/**
 * Both sides, scored against each other. Null when either can't be built.
 * team: the teammates' ids, so team buffs count by who they help.
 */
export function compareGear(character, A0, B0, awakened = [], own = null, team = []) {
  const kit = kitList(character, awakened);
  const A = sideOf(character, A0, kit, own);
  const B = sideOf(character, B0, kit, own);
  if (!A || !B) return null;
  const damage = character.roles.includes('Damage');
  const mates = team.map((id) => CHARACTER_BY_ID[id]).filter(Boolean);
  const best = Math.max(A.output, B.output);
  const share = (e) => (mates.length ? mates.filter((m) => helps(e, m)).length / mates.length : 1);
  const sq = (s) => s.squadList.reduce((t, e) => t + e.value * share(e), 0);
  const sqBest = Math.max(sq(A), sq(B));
  for (const s of [A, B]) {
    s.effectFit = effectFit(s, character, team);
    s.helped = s.squadList.map((e) => ({ ...e, who: mates.filter((m) => helps(e, m)).map((m) => m.id) }));
    const does = 40 * s.effectFit.all;
    const out = damage
      ? 60 * (s.output / best) ** 4
      : sqBest > 0
        ? 40 * (sq(s) / sqBest) + 20 * (s.output / best) ** 4
        : 60 * (s.output / best) ** 4;
    s.fit = Math.round(does + out);
  }
  return { A, B, gain: (B.output / A.output - 1) * 100, damage };
}
