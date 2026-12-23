// Which Espers the player has recruited or wants, kept in this browser only, and
// which missing ones would add the most to their account (as on the ZZZ builder).
import { AWAKENINGS, RESONANCES } from '../data/awakenings.js';
import { AWAKENING_ORDER } from '../data/awakeningOrder.js';
import { CHARACTERS, CHARACTER_BY_ID, acquisition } from '../data/characters.js';
import { availability, availabilityWeight } from './availability.js';
import { strengthOf } from './meta.js';
import { A0_ENOUGH, MUST_FIRST, tierScore } from '../data/tiers.js';
import { synergyScore } from './synergy.js';
import { PRESETS } from '../data/presets.js';
import { ELEMENT_BY_ID } from '../data/elements.js';
import { ARCS, ARC_BY_ID, FREE_ARCS, RECOMMENDED, arcAccess } from '../data/arcs.js';
import { loadMyBuilds } from './myBuilds.js';

import { awakenLevel } from './awakenLevels.js';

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
// Owned and wanted Espers.
export const loadOwned = () => readSet(KEY);
export const saveOwned = (set) => writeSet(KEY, set);
export const loadWanted = () => readSet(WANT_KEY) ?? new Set();
export const saveWanted = (set) => writeSet(WANT_KEY, set);

// An Esper's short name.
export const shortName = (c) => c.name.split(' ')[0];

/** Espers shown in the collection: released ones, then announced ones last. */
export const COLLECTION = [...CHARACTERS].sort(
  (a, b) => (a.upcoming ? 1 : 0) - (b.upcoming ? 1 : 0) || a.name.localeCompare(b.name),
);

/**
 * Missing Espers worth a pull, best first: [{ character, teams, partners, near,
 * how, score }]. teams: recommended teams this Esper would complete with Espers
 * you have; near: teams one more Esper short; partners: who they'd team with most;
 * how: 'limited', 'standard', 'a-rank', 'free' or 'upcoming'.
 */
/** One Esper's entry for Worth pulling (see worthPulling). */
export function scoreEsper(c, owned) {
  const mine = PRESETS.map((p, rank) => ({ ...p, rank })).filter((p) => p.members.includes(c.id));
  // Free Espers (Esper Zero, Chiz) count as ones you can have.
  const have = (m) => owned.has(m) || (CHARACTER_BY_ID[m] && acquisition(CHARACTER_BY_ID[m]) === 'free');
  const missing = (p) => p.members.filter((m) => m !== c.id && !have(m)).length;
  const done = mine.filter((p) => !missing(p));
  const near = mine.filter((p) => missing(p) === 1);
  const partners = new Map();
  done.forEach((p) => p.members.forEach((m) => m !== c.id && partners.set(m, (partners.get(m) ?? 0) + 1)));
  const fit = done.reduce((s, p) => s + 1 / (1 + p.rank * 0.05), 0) + near.length * 0.3 + (c.rarity === 'S' ? 0.3 : 0);
  // Espers on a banner now rank higher; ones whose banner is long gone rank lower.
  const how = c.upcoming ? 'upcoming' : acquisition(c);
  const avail = how === 'limited' || how === 'upcoming' ? availability(c.id) : null;
  // Strong in the guides' rankings and fitting many teams lifts them a little.
  const strength = strengthOf(c);
  const score = fit * (0.85 + 0.15 * (strength.meta ?? 0.5) + 0.15 * strength.versatility) * availabilityWeight(avail);
  return {
    character: c,
    teams: done,
    near,
    partners: [...partners.entries()]
      .sort((x, y) => y[1] - x[1])
      .map(([id]) => CHARACTER_BY_ID[id])
      .filter(Boolean),
    how: avail?.state === 'now' ? 'now' : avail?.state === 'soon' ? 'soon' : how,
    acquisition: how,
    avail,
    fit,
    strength,
    score,
  };
}

// Missing Espers, ranked by how much they'd add.
export function worthPulling(owned) {
  const out = [];
  for (const c of CHARACTERS) {
    if (owned.has(c.id)) continue;
    const e = scoreEsper(c, owned);
    if (e.teams.length || e.near.length) out.push({ ...e, pull: pullValue(e, owned) });
  }
  return out.sort((x, y) => y.score - x.score);
}

const orList = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`);
const elName = (id) => ELEMENT_BY_ID[id]?.name ?? id;

/** How a missing teammate is had, in a word or two. */
export function howToGet(id) {
  const c = CHARACTER_BY_ID[id];
  if (!c) return '';
  if (c.upcoming) return 'coming soon';
  const how = acquisition(c);
  if (how === 'free') return 'free';
  if (how === 'a-rank') return 'A-rank';
  if (how === 'standard') return 'standard';
  const st = availability(id).state;
  return st === 'now' ? 'on a banner now' : st === 'soon' ? 'banner announced' : 'limited';
}

/**
 * The teammates an Esper works best with, from their recommended teams: the
 * elements that fill 30%+ of the other slots, and their own element when a
 * third or more of their teams add a teammate who shares it (Exe and Chaos).
 * { text, yours: [Esper] } — yours: your Espers who fit, best matches first.
 */
export function partnerNeeds(id, owned) {
  const c = CHARACTER_BY_ID[id];
  const teams = PRESETS.filter((p) => p.members.includes(id));
  if (!teams.length) return null;
  const slots = teams.flatMap((t) => t.members.filter((m) => m !== id)).map((m) => CHARACTER_BY_ID[m]?.element);
  const count = {};
  slots.forEach((e) => e && (count[e] = (count[e] ?? 0) + 1));
  const top = Object.entries(count)
    .filter(([e, n]) => e !== c.element && n / slots.length >= 0.3)
    .sort((a, b) => b[1] - a[1])
    .map(([e]) => e);
  const sharesOwn = teams.filter((t) =>
    t.members.some((m) => m !== id && CHARACTER_BY_ID[m]?.element === c.element),
  ).length;
  const own = sharesOwn / teams.length >= 1 / 3;
  if (!top.length && !own) return null;
  const want = new Set([...top, ...(own ? [c.element] : [])]);
  const bits = [];
  if (top.length) bits.push(`${orList(top.map(elName))} teammates`);
  if (own) bits.push(`another ${elName(c.element)} Esper`);
  const yours = [...(owned ?? [])]
    .map((x) => CHARACTER_BY_ID[x])
    .filter((m) => m && m.id !== id && want.has(m.element))
    .sort((x, y) => (y.element === c.element) - (x.element === c.element));
  return { text: bits.join(', and '), yours };
}

// ---- Arcs: does the Esper need their signature (or another limited) Arc? ----
const ARC_COST_NAME = {
  free: 'free',
  pass: 'from the battle pass',
  paid: 'from a paid pack',
  banner: 'from the standard banners',
};
/** { best, bestCost, alt, altCost, needsLimited }: their top Arc and the best free stand-in the guides list. */
export function arcNeed(id) {
  const sig = ARCS.find((a) => a.signature === id);
  const recs = [...(sig ? [sig.id] : []), ...(RECOMMENDED[id] ?? []).filter((x) => x !== sig?.id)];
  if (!recs.length) return null;
  const best = ARC_BY_ID[recs[0]];
  const bestCost = arcAccess(recs[0]);
  const altId = [...(FREE_ARCS[id] ?? []), ...recs.slice(1, 4)].find(
    (x) => x !== recs[0] && arcAccess(x) && arcAccess(x) !== 'limited',
  );
  return {
    best,
    bestCost,
    alt: altId ? ARC_BY_ID[altId] : null,
    altCost: altId ? arcAccess(altId) : null,
    needsLimited: bestCost === 'limited' && !altId,
  };
}

// ---- Copies you already have: each one unlocks an Awakening of your choice ----
// The first copies (best Awakening first) and the sixth (R6) usually add the most.
const NEXT_COPY = [0, 0.75, 0.6, 0.5, 0.45, 0.4, 0.75];

/**
 * Points off another copy when an S-rank is already strong at A0 (the tier
 * lists place them there), up to 15; 20 when guides say A0 is enough.
 */
function strongAtA0(c) {
  if (c.rarity !== 'S') return 0;
  if (A0_ENOUGH[c.id]) return 20;
  return Math.round(15 * Math.max(0, Math.min(1, ((tierScore(c.id) ?? 0) - 0.6) / 0.4)));
}

/**
 * The best Synergy score they reach with three of your Espers (squads are
 * four). Checks every trio, so it's only worked out for the few Espers on banners.
 */
export function bestSynergyWith(id, owned) {
  const pool = [...owned].filter((x) => x !== id && CHARACTER_BY_ID[x]);
  let best = { score: 0, ids: [] };
  for (let i = 0; i < pool.length; i++)
    for (let j = i + 1; j < pool.length; j++)
      for (let k = j + 1; k < pool.length; k++) {
        const sc = synergyScore([id, pool[i], pool[j], pool[k]]).score;
        if (sc > best.score) best = { score: sc, ids: [pool[i], pool[j], pool[k]] };
      }
  return best;
}

// ---- Coverage: what backs up your Main DPS Espers ----
// Squads are four: usually a Main DPS, a sub-DPS (Burst DPS), a Buff Esper and
// a Survival Esper. Every one but the Main DPS is there to back them up.
const isStrongEsper = (m) => {
  const st = strengthOf(m);
  return (st.meta ?? 0) >= 0.5 || (st.versatility ?? 0) >= 0.6;
};
const backupKind = (c) =>
  c.tags?.includes('Main DPS')
    ? null
    : c.roles?.[0] === 'Survival'
      ? 'Survival'
      : c.roles?.[0] === 'Buff'
        ? 'Buff'
        : 'sub-DPS';

/**
 * For a sub-DPS, Buff or Survival Esper: which of your S-rank Main DPS Espers
 * they share a recommended team with, and how well that job is covered already.
 */
export function backupCoverage(id, owned) {
  const c = CHARACTER_BY_ID[id];
  const kind = c && backupKind(c);
  if (!kind || !owned?.size) return null;
  const mine = [...owned].map((x) => CHARACTER_BY_ID[x]).filter(Boolean);
  const carries = mine
    .filter((m) => m.rarity === 'S' && m.tags?.includes('Main DPS'))
    .sort((x, y) => isStrongEsper(y) - isStrongEsper(x));
  const joins = carries.filter((m) => PRESETS.some((p) => p.members.includes(id) && p.members.includes(m.id)));
  const same = mine.filter((m) => m.id !== id && backupKind(m) === kind);
  return { kind, carries, joins, same, strongSame: same.filter((m) => m.rarity === 'S' && isStrongEsper(m)) };
}

// How a pull value reads (Worth pulling): five steps, each with its own colour.
export const TIERS = [
  { id: 'top', min: 85, label: 'Highly recommended' },
  { id: 'rec', min: 70, label: 'Recommended' },
  { id: 'consider', min: 55, label: 'Worth considering' },
  { id: 'optional', min: 45, label: 'Optional' },
  { id: 'save', min: -Infinity, label: 'Save for another' },
];
// The tier for a value.
export const tierOf = (value) => TIERS.find((t) => value >= t.min);

/**
 * How much a banner is worth pulling on for you (as on the ZZZ builder):
 * { value 0–100, verdict, why } for an Esper on a banner now or announced,
 * else null. Weighs how well they fit your Espers, their Synergy with them, how high the guides rank
 * their teams (meta), how many teams they fit (versatility), how well a
 * sub-DPS, Buff or Survival Esper backs up your Main DPS Espers, and how rare their
 * banners are. verdict: 'pull' (70+), 'maybe' (45–69) or 'skip'.
 */
export function pullValue(e, owned = null) {
  const st = e.avail?.state;
  if (st !== 'now' && st !== 'soon') return null;
  if (owned?.has(e.character.id)) return copyValue(e);
  // Squads are four, so teams one Esper short count a little more here than in the ranking.
  // Nothing marked yet: fit and teams are neutral, not zero.
  const blank = !owned?.size;
  const fitN = blank ? 0.5 : 1 - Math.exp(-(e.fit + 0.2 * e.near.length) / 2.5);
  const vers0 = e.strength.versatility ?? 0;
  const lead0 = e.character.tags?.includes('Main DPS');
  // A support who fits most teams fits yours too, even off the listed teams.
  const fitUse = !lead0 && !blank ? Math.max(fitN, 0.65 * vers0) : fitN;
  const teamsN = blank ? 0.5 : Math.min(1, e.teams.length / 4);
  // Debuts and first reruns come round less often than Espers who've had a few.
  const scarcity = e.avail.runs <= 1 ? 0.85 : e.avail.runs === 2 ? 0.65 : 0.45;
  const meta = e.strength.meta ?? 0.5;
  const vers = e.strength.versatility;
  // Role: Main DPS Espers lead a team and shape it; Buff and Survival Espers
  // lean on how many teams they fit, already counted above.
  const lead = e.character.tags?.includes('Main DPS');
  // A support near the top of the guides who fits most teams is a key piece,
  // worth about as much as a lead.
  const key = !lead && (e.strength.meta ?? 0) >= 0.8 && (vers ?? 0) >= 0.8;
  // Synergy: how well your Espers work with their kit (reactions, passives).
  // Neutral when we don't know enough of your Espers.
  const syn = owned?.size >= 3 ? bestSynergyWith(e.character.id, owned) : null;
  const synN = syn ? Math.max(0, Math.min(1, (syn.score - 50) / 45)) : 0.5;
  // Each factor's share of the value (max points add up to 100), kept for the breakdown.
  const factor = (label, max, n) => ({ label, max, points: Math.round(max * n) });
  const parts = [
    factor('Fit with your Espers', 32, fitUse),
    factor('Teams it completes', 10, teamsN),
    factor('Synergy with your Espers', 12, synN),
    factor(e.strength.meta == null ? 'Guides’ rankings (not out yet)' : 'Guides’ tier lists (meta)', 14, meta),
    factor('Versatility', 10, vers),
    factor(
      lead ? 'Role: leads a team' : key ? 'Role: key support' : 'Role: supports a team',
      12,
      lead ? 0.8 : key ? 0.85 : 0.5,
    ),
    factor('Banner rarity', 10, scarcity),
  ];
  let value = parts.reduce((n, x) => n + x.points, 0);
  const role = e.character.roles?.[0];
  const sameRole = CHARACTERS.filter((x) => !x.upcoming && x.roles?.[0] === role);
  // Filling a role you don't have yet, especially one few Espers have.
  const roleGap = !blank && role && ![...owned].some((id) => CHARACTER_BY_ID[id]?.roles?.[0] === role);
  const why = [];
  if (e.teams.length)
    why.push(`Completes ${e.teams.length} recommended team${e.teams.length > 1 ? 's' : ''} with your Espers.`);
  else why.push('Doesn’t complete a team with your Espers yet.');
  if (e.near.length) {
    // Who those teams still need, and how they're had: not only reruns.
    const missing = [
      ...new Set(
        e.near.flatMap((t) =>
          t.members.filter(
            (m) =>
              m !== e.character.id &&
              !owned?.has(m) &&
              CHARACTER_BY_ID[m] &&
              acquisition(CHARACTER_BY_ID[m]) !== 'free',
          ),
        ),
      ),
    ];
    const named = missing.slice(0, 3).map((m) => `${shortName(CHARACTER_BY_ID[m])} (${howToGet(m)})`);
    why.push(
      `${e.near.length} more team${e.near.length > 1 ? 's are' : ' is'} one Esper short: ${named.join(', ')}${
        missing.length > 3 ? ` and ${missing.length - 3} more` : ''
      }.`,
    );
  }
  if (e.strength.meta == null) why.push('Not out yet, so not in the guides’ rankings.');
  else if (meta >= 0.7) why.push('High in the community guides’ tier lists.');
  else if (meta < 0.2) why.push('Low in the community guides’ tier lists.');
  if (vers >= 0.6) why.push('Fits many teams.');
  else if (e.strength.isNew && e.strength.meta != null) why.push('New, so few teams list them yet.');
  else if (vers < 0.2) why.push('Fits only a few teams.');
  if (syn?.ids.length)
    why.push(`Best Synergy ${syn.score}, with ${syn.ids.map((x) => shortName(CHARACTER_BY_ID[x])).join(', ')}.`);
  // Arcs: an easy-to-get Arc that does the job keeps the pull cheaper.
  const an = arcNeed(e.character.id);
  if (an?.needsLimited) {
    value -= 5;
    parts.push({ label: 'Leans on a limited Arc', bonus: -5 });
    why.push(`Leans on a limited Arc (${an.best.name}): no free stand-in in the guides’ picks.`);
  } else if (an && an.bestCost && an.bestCost !== 'limited') {
    value += 3;
    parts.push({ label: 'Best Arc is easy to get', bonus: 3 });
    why.push(`Their best Arc (${an.best.name}) is ${ARC_COST_NAME[an.bestCost] ?? 'easy to get'}.`);
  } else if (an?.alt) {
    why.push(
      `${an.best.name} is best, but ${an.alt.name} (${ARC_COST_NAME[an.altCost] ?? 'easier to get'}) does the job.`,
    );
  }
  // Element gap: a damage dealer of an element where none of yours is strong
  // (high in the guides' rankings, or fitting many teams).
  if (lead && owned) {
    const same = [...owned]
      .map((x) => CHARACTER_BY_ID[x])
      .filter((m) => m && m.rarity === 'S' && m.tags?.includes('Main DPS') && m.element === e.character.element);
    const strong = same.filter((m) => {
      const st = strengthOf(m);
      return (st.meta ?? 0) >= 0.5 || st.versatility >= 0.6;
    });
    if (!strong.length) {
      const el = elName(e.character.element);
      value += 6;
      parts.push({ label: `Strong ${el} damage dealer you lack`, bonus: 6 });
      why.push(
        same.length
          ? `Gives you a strong ${el} damage dealer: yours (${same.map(shortName).join(', ')}) rate lower in the guides’ rankings and team lists.`
          : `Gives you ${/^[AEIOU]/i.test(el) ? 'an' : 'a'} ${el} damage dealer: you don’t have an S-rank one yet.`,
      );
    }
  }
  if (roleGap) {
    value += 8;
    parts.push({ label: `Fills a role you lack (${role})`, bonus: 8 });
    why.push(`Fills a role you don’t have yet (${role}).`);
  }
  // Sub-DPS, Buff and Survival: worth more when they back up the Main DPS Espers you have.
  const cov = blank ? null : backupCoverage(e.character.id, owned);
  let lacking = null;
  if (cov?.carries.length) {
    if (cov.joins.length) {
      const b = Math.min(8, cov.joins.length * 4);
      value += b;
      parts.push({ label: `Backs up ${cov.joins.length} of your Main DPS Espers`, bonus: b });
      why.push(`In recommended teams with your ${cov.joins.slice(0, 3).map(shortName).join(', ')}.`);
    } else {
      value -= 6;
      parts.push({ label: 'Not in your Main DPS Espers’ teams', bonus: -6 });
      why.push(
        `Not in a recommended team with any of your S-rank Main DPS Espers (${cov.carries.slice(0, 3).map(shortName).join(', ')}).`,
      );
    }
    // Your Espers for that job are A-rank or rate lower (say Edgar as your only healer).
    if (!roleGap && cov.same.length && !cov.strongSame.length && cov.joins.length) {
      lacking = `a strong ${cov.kind} Esper you lack`;
      value += 6;
      parts.push({ label: `Strong ${cov.kind} Esper you lack`, bonus: 6 });
      why.push(
        `Your ${cov.kind} Espers (${cov.same.slice(0, 3).map(shortName).join(', ')}) are A-rank or rate lower in the guides.`,
      );
    }
  }
  if (sameRole.length <= 4) {
    value += 4;
    parts.push({ label: `Rare role (${sameRole.length} ${role} Espers)`, bonus: 4 });
    why.push(`One of only ${sameRole.length} ${role} Espers so far.`);
  }
  // A unique kit: the only released S-rank with one of their tags (say Healing).
  const uniqueTag =
    e.character.rarity === 'S'
      ? (e.character.tags ?? []).find(
          (t) =>
            !['DMG Boost', 'Main DPS', 'Burst DPS'].includes(t) &&
            !CHARACTERS.some((x) => x.id !== e.character.id && !x.upcoming && x.rarity === 'S' && x.tags?.includes(t)),
        )
      : null;
  if (uniqueTag) {
    value += 6;
    parts.push({ label: `Unique kit (the only S-rank with ${uniqueTag})`, bonus: 6 });
    why.push(`The only S-rank with ${uniqueTag} so far, so no one else covers it.`);
  }
  if (key) why.push('A key support: high in the guides and fits most teams.');
  if (MUST_FIRST[e.character.id]) why.push(`Plan for a second copy. ${MUST_FIRST[e.character.id]}`);
  const utility = A0_ENOUGH[e.character.id];
  if (utility) {
    value += 8;
    parts.push({ label: 'Full utility at A0', bonus: 8 });
    why.push(`One copy is enough: ${utility} all work at A0.`);
  }
  if (blank) why.push('Mark your Espers in the Esper collection for a closer read on fit.');
  if (e.avail.runs >= 3) why.push('They’ve had several reruns, so another is likely.');
  value = Math.round(Math.max(0, Math.min(100, value)));
  const needs = partnerNeeds(e.character.id, owned);
  const highlights = [
    roleGap && `your first ${role}`,
    why.some((w) => w.startsWith('Gives you a')) &&
      `${/^[AEIOU]/i.test(elName(e.character.element)) ? 'an' : 'a'} ${elName(e.character.element)} damage dealer you lack`,
    lacking,
    cov?.carries.length && !cov.joins.length && 'not in your Main DPS Espers’ teams',
    an?.needsLimited && 'needs their limited Arc',
  ].filter(Boolean);
  const teamBit = e.teams.length
    ? `completes ${e.teams.length} team${e.teams.length > 1 ? 's' : ''} with your Espers`
    : `${e.near.length ? `${e.near.length} team${e.near.length > 1 ? 's' : ''} one Esper short` : 'no full team with your Espers yet'}`;
  const summary = [teamBit, ...highlights]
    .filter(Boolean)
    .slice(0, 3)
    .map((x) => `${x.replace(/^./, (c) => c.toUpperCase())}.`)
    .join(' ');
  return {
    value,
    verdict: value >= 70 ? 'pull' : value >= 45 ? 'maybe' : 'skip',
    tier: tierOf(value),
    why,
    parts,
    needs,
    summary,
  };
}

/** What the next copy is for: the next Awakening in the guides' order that isn't on yet, with its effect. */
function nextAwakening(id, d, build) {
  const order = AWAKENING_ORDER[id]?.order;
  if (!order || d >= 6) return null;
  // The player's own picks when My build lists them all; otherwise assume they followed the order.
  const on = build?.awakenings?.length === d ? new Set(build.awakenings) : new Set(order.slice(0, d));
  const aw = AWAKENINGS[id]?.find((x) => x.id === order.find((o) => !on.has(o)));
  if (!aw) return null;
  const r = RESONANCES[id]?.find((x) => x.at === d + 1);
  return `Next in the guides’ order: ${aw.id} ${aw.name}. ${aw.effect}${r ? ` It also turns on ${r.id} ${r.name}: ${r.effect}` : ''}`;
}

/**
 * Pull value for another copy of an Esper you have: what the next Awakening
 * typically adds, how strong they are, less when one copy is already enough, and
 * how rare their banner is. Your copies
 * come from your build in My builds (one copy if none).
 */
export function copyValue(e) {
  const build = loadMyBuilds()[e.character.id];
  const d = awakenLevel(e.character.id);
  // Signature Arc tier (T1 to T5 by copies), T0 with another Arc.
  const sig = ARCS.find((a) => a.signature === e.character.id);
  const t = sig && build?.arc === sig.id ? Math.max(1, Math.min(5, (build.arcDupes ?? 0) + 1)) : 0;
  const tag = `A${d}T${t}`;
  // A6T5 is the most there is: every Awakening and the signature Arc at T5.
  if (d >= 6 && (!sig || t >= 5))
    return {
      value: null,
      verdict: 'owned',
      tier: null,
      label: `Maxed out (${sig ? 'A6T5' : 'A6'})`,
      classicLabel: `Maxed out (${sig ? 'A6T5' : 'A6'})`,
      summary: `You have ${sig ? 'A6T5' : 'A6'}: every Awakening${sig ? ' and Arc copy' : ''} is on, so there’s nothing more to pull for here.`,
      why: [`Every Awakening${sig ? ' and Arc copy' : ''} is on. That’s the most an Esper can have.`],
      parts: [],
      copy: true,
    };
  // Every Awakening is on: only their Arc's tiers are left, on the Arc banner.
  const arcNext = d >= 6;
  const target = arcNext ? `T${t + 1}` : `A${d + 1}`;
  const meta = e.strength.meta ?? 0.5;
  const vers = e.strength.versatility;
  const scarcity = e.avail.runs <= 1 ? 0.85 : e.avail.runs === 2 ? 0.65 : 0.45;
  const lead = e.character.tags?.includes('Main DPS');
  const factor = (label, max, n) => ({ label, max, points: Math.round(max * n) });
  const parts = [
    arcNext
      ? factor(`What ${target} adds (typical)`, 40, 0.15)
      : factor(`What copy ${d + 2} adds (typical)`, 40, NEXT_COPY[d + 1]),
    factor('Guides’ tier lists (meta)', 20, meta),
    factor('Versatility', 15, vers),
    factor(lead ? 'Role: leads a team' : 'Role: supports a team', 15, lead ? 0.8 : 0.5),
    factor('Banner rarity', 10, scarcity),
  ];
  const must = d === 0 ? MUST_FIRST[e.character.id] : null;
  if (must) parts.push({ label: 'First Awakening is a must', bonus: 10 });
  const off = arcNext || must ? 0 : strongAtA0(e.character);
  if (off)
    parts.push({ label: A0_ENOUGH[e.character.id] ? 'A0 is already enough' : 'Already strong at A0', bonus: -off });
  const value = Math.max(
    0,
    Math.min(
      100,
      parts.reduce((n, x) => n + (x.points ?? x.bonus), 0),
    ),
  );
  const verdict = value >= 70 ? 'pull' : value >= 45 ? 'maybe' : 'skip';
  return {
    value,
    verdict,
    tier: tierOf(value),
    target,
    label: tierOf(value).id === 'save' ? 'Save for another' : `${tierOf(value).label} for ${target}`,
    classicLabel:
      verdict === 'pull' ? `Pull for ${target}` : verdict === 'maybe' ? `${target}: your call` : 'Save for another',
    summary:
      verdict === 'skip'
        ? `You have ${tag}: better to save for another Esper.`
        : `You have ${tag}: ${target} is the next step.`,
    why: [
      `You have ${d ? `${d} Awakening${d > 1 ? 's' : ''}` : 'one copy'}${build ? '' : ' (set your Awakenings in My build for a better read)'}.`,
      arcNext
        ? t
          ? `Every Awakening is on. More copies of ${sig.name} raise its tier, up to T5, from the Arc banner.`
          : `Every Awakening is on. Their Arc (${sig.name}) is the one thing left, from the Arc banner.`
        : d + 1 === 6
          ? 'A sixth Awakening completes them (A6), often a big step.'
          : 'Each copy unlocks an Awakening of your choice. The first ones usually add the most.',
      must,
      off > 0 &&
        (A0_ENOUGH[e.character.id]
          ? 'Guides say one copy is enough, so more copies are a luxury.'
          : off >= 8 && 'Already strong at A0 in the guides, so more copies matter less.'),
      nextAwakening(e.character.id, d, build),
    ].filter(Boolean),
    parts,
    copy: true,
  };
}

/**
 * The banners running now and announced, judged for your account: [{ entry,
 * pull, wait }], best first. wait: a better-valued Esper announced after this
 * one, worth saving for.
 */
export function bannerVerdicts(owned, { beta = false } = {}) {
  const rows = [];
  for (const c of CHARACTERS) {
    if (c.upcoming && !beta) continue;
    const st = availability(c.id).state;
    if (st !== 'now' && st !== 'soon') continue;
    const e = scoreEsper(c, owned);
    rows.push({ entry: e, pull: pullValue(e, owned) });
  }
  for (const r of rows) {
    if (r.entry.avail.state !== 'now' || r.pull?.value == null) continue;
    const better = rows.find(
      (x) => x.entry.avail.state === 'soon' && x.pull?.value != null && x.pull.value >= r.pull.value + 10,
    );
    if (better) r.wait = better.entry;
  }
  const rank = (r) => (r.pull?.value ?? -1) + (r.entry.avail.state === 'now' ? 0.5 : 0);
  return rows.sort((x, y) => rank(y) - rank(x));
}
