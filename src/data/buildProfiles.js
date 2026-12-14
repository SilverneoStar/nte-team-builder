// Suggested Cartridge stats, worked out per character instead of per role.
//
// Every stat gets a weight from:
//   1. the character's roles (main role in full, extra roles at 40%),
//   2. a profile for characters whose kit doesn't match their role label
//      (e.g. a Damage character who is really there to Break),
//   3. their Level 80 stats (a CRIT Rate already in the 70s–80s puts CRIT DMG first),
//   4. the chosen Cartridge set (what its bonuses already cover or reward).
// The highest-weight main stat and the top 4 sub stats are suggested, with the
// reasons shown next to them.
//
// When the build guides give a "Best Stats" priority for the character (data/endgame.js)
// it is used first; the weights only fill gaps. Profiles marked `override`
// keep the project owner's reading of the kit instead, and show the guide's
// priority as an alternative.
//
// Profiles: from the project owner's notes (Oct 2026).
import { CHARACTER_BY_ID } from './characters.js';
import { ELEMENT_BY_ID } from './elements.js';
import { MAX_STATS, MAX_STATS_LEVEL } from './maxStats.js';
import { CARTRIDGE_BY_ID, CARTRIDGE_MAIN_STATS, MODULE_SUB_STATS } from './gear.js';
import { ENDGAME, parsePriority } from './endgame.js';

// focus: 'break' | 'atk-scaling' | 'own-damage-buffer' (team buff that scales off
//   Base ATK, so gear goes into the buffer's own damage)
// instantCycle: the kit triggers the Esper Cycle instantly (redirect skill),
//   so Cycle Intensity does nothing for reactions.
// main / subs: fixed priorities from a guide, used as given.
export const BUILD_PROFILES = {
  daffodill: {
    override: true,
    focus: 'break',
    note: 'Damage on paper, but mostly there to amplify Break for the team, so Break Intensity comes first.',
  },
  iroi: {
    override: true,
    focus: 'atk-scaling',
    note: 'Her team buff scales with her own ATK, so ATK stats come before survival stats.',
  },
  zero: {
    instantCycle: true,
    note: 'Her redirect skill triggers the Cycle instantly, so Cycle Intensity isn’t needed.',
  },
  blackbird: {
    instantCycle: true,
    note: 'Her redirect skill triggers the Cycle instantly, so Cycle Intensity isn’t needed.',
  },
  elyms: {
    instantCycle: true,
    focus: 'own-damage-buffer',
    note: 'Instant Cycle, so Cycle Intensity isn’t needed. Her team ATK buff scales off her Base ATK (character + Arc), which gear ATK% doesn’t raise, so build her own hits: Cosmos DMG and CRIT. Speedy Hedgehog’s 4-piece adds another team ATK +15%.',
    // Player feedback (Nov 2026): with her signature or another CRIT Rate Arc
    // her CRIT Rate gets near 90% without a CRIT Rate main stat.
    altMain: ['CRIT DMG', 'With her signature Arc (or another CRIT Rate Arc) her CRIT Rate can reach about 90% without a CRIT Rate main stat, so a CRIT DMG main stat works well too.'],
  },
  // Beta (Dec 10, 2026), from the 1.6 stream kits.
  nitsa: {
    note: 'Beta: her Ultimate is the big hit, growing with Reforged Self (Mental Penetration and Mental DMG) and Renewed Resolve (Psyche Penetration and Psyche DMG), so build CRIT and Psyche DMG. Devil’s Blood: Curse doubles its 4-piece DMG against Nova targets, which her stream team with Lacrimosa and Blackbird keeps up. Quiet Manor is the Mental DMG option. Rotation idea: Basic Attacks and Sow Fear for Scattered Thoughts, Dread Manifest in Hyperempathy for 3 Condensed Emotion, then either Checkmate (hold Basic Attack) for Renewed Resolve or swap out so teammates’ Redirect and Support Skills spend them for Reforged Self, and finish with her Ultimate.',
  },
  ellie: {
    instantCycle: true,
    note: 'Beta: a support in the mould of Sakiri, Iroi and Blackbird: she buffs (Showstopper), heals (Intermezzo) and gives a free Esper Cycle (Scene Change), so Cycle Intensity matters little. Build her like them, on CRIT and ATK rather than HP, with Speedy Hedgehog for team ATK after each Ultimate and Charge Efficiency for more of them (Crimson: Twin Butterflies is the Sakiri-style option). She opens each battle with full Applause (120), so her first Ultimate is ready at top tier; after that, rebuild it with Intermezzo, Esper Cycles and hits on Spotlight Targets. Her Scene Change gives the team Summon DMG +25%, which suits Exe’s Digital Echoes.',
  },
  // Exe: from his confirmed kit (Nov 2026).
  exe: {
    note: 'Diabolos ×4 is his best set: his Passive 1 triggers Nova, so its 4-piece ignores 24% Chaos RES for most of the fight on top of the 2-piece Chaos DMG. His damage scales with ATK (A2 gives up to +30% at SSS Rating, Dotted Horizon +28%) and with summon DMG, so his CRIT Rate matters more than extra DMG: Dotted Horizon already gives plenty of CRIT DMG. ATK% and DMG% come after CRIT. Shadow Creed ×4 is the backup: Burst Overclock keeps his Redirect Skill coming back fast, which keeps its ATK +25% up. Rotation (NTEBuild): open with a Psyche teammate so Nova lifts his Rating to SS, swap to Exe and use his Redirect Skill on a full Frame bar, then his Ultimate for Shader Compile; keep attacking, recast the Redirect Skill whenever Echo hits bring it back, and hold Basic Attack to execute weakened non-Boss enemies.',
    altMain: ['Chaos DMG', 'CRIT Rate comes first: on Dotted Horizon (CRIT DMG 48% base stat plus +28% from its passive) his CRIT DMG is already high. Once sub stats bring his CRIT Rate to about 70–80%, a Chaos DMG main stat is the next best.'],
  },
};

// Role weights. 'EL' stands for the character's own element DMG% (main stat only).
// For Damage it edges out CRIT DMG as the main stat, matching the game's own recommendations.
const ROLE_WEIGHTS = {
  Damage: {
    'CRIT DMG': 10, 'CRIT Rate': 10, EL: 11.5, 'ATK%': 8, 'DMG%': 7, 'Cycle Intensity': 4, ATK: 3, 'Break Intensity': 2,
  },
  Buff: {
    'ATK%': 10, 'Cycle Intensity': 8, 'CRIT Rate': 5, 'HP%': 4, ATK: 4, 'DMG%': 3, EL: 3,
  },
  Survival: {
    'HP%': 10, 'DEF%': 7, 'Cycle Intensity': 6, HP: 5, DEF: 3,
  },
};
const SECONDARY = 0.4;

const SUB_SET = new Set(MODULE_SUB_STATS);
const MAIN_SET = new Set(CARTRIDGE_MAIN_STATS);

/**
 * Suggested Cartridge stats for a character and (optional) Cartridge set.
 * Returns { main, subs: [4 stats], reasons: [string] }.
 */
export function recommendStats(characterOrId, cartridgeId = null) {
  const c = typeof characterOrId === 'string' ? CHARACTER_BY_ID[characterOrId] : characterOrId;
  const el = c.element ? `${ELEMENT_BY_ID[c.element].name} DMG%` : null;
  const profile = BUILD_PROFILES[c.id] ?? {};
  const reasons = [];
  // Reasons that only show when their stat ends up in the picks.
  const tied = [];
  const w = new Map();
  const add = (stat, n) => {
    const key = stat === 'EL' ? el : stat;
    if (key) w.set(key, (w.get(key) ?? 0) + n);
  };

  // 1. Roles
  c.roles.forEach((role, i) => {
    for (const [stat, n] of Object.entries(ROLE_WEIGHTS[role] ?? {})) add(stat, n * (i === 0 ? 1 : SECONDARY));
  });
  // Adler shields with DEF.
  if (c.id === 'adler') { add('DEF%', 5); add('HP%', -2); }

  // 2. Profile
  if (profile.note) reasons.push(profile.note);
  if (profile.focus === 'break') {
    add('Break Intensity', 14);
    add('CRIT Rate', -4);
    add('CRIT DMG', -4);
    add('EL', -3);
  }
  if (profile.focus === 'own-damage-buffer') {
    add('CRIT DMG', 11);
    add('CRIT Rate', 6);
    add('EL', 9);
    add('DMG%', 4);
    add('ATK%', -3);
    add('HP%', -4);
  }
  if (profile.focus === 'atk-scaling') {
    add('ATK%', 9);
    add('ATK', 5);
    add('HP%', -2);
  }

  // 3. Level 80 stats
  const ms = MAX_STATS[c.id];
  const usesCrit = (w.get('CRIT DMG') ?? 0) >= 6;
  if (ms?.critRate != null && usesCrit && profile.focus !== 'break') {
    if (ms.critRate >= 70) {
      add('CRIT Rate', -4);
      add('CRIT DMG', 1);
      reasons.push(`Base CRIT Rate is already ${ms.critRate}% at Lv ${MAX_STATS_LEVEL}, so CRIT DMG comes before CRIT Rate.`);
    } else if (ms.critRate <= 25) {
      add('CRIT Rate', 2);
      reasons.push(`Base CRIT Rate is only ${ms.critRate}% at Lv ${MAX_STATS_LEVEL}, so CRIT Rate is worth more.`);
    }
  }
  if (ms?.breakInt != null && ms.breakInt >= 100 && profile.focus !== 'break') {
    add('Break Intensity', 3);
    tied.push(['Break Intensity', `High base Break Intensity (${ms.breakInt} at Lv ${MAX_STATS_LEVEL}) makes more of it useful.`]);
  }

  // 4. Cartridge set
  const cart = cartridgeId && CARTRIDGE_BY_ID[cartridgeId];
  if (cart) {
    const text = `${cart.two} ${cart.four}`;
    if (/crit rate up/i.test(cart.four)) {
      add('CRIT Rate', -2);
      reasons.push(`${cart.name}’s 4-piece already raises CRIT Rate.`);
    }
    if (/healing bonus/i.test(text)) {
      add('Healing%', 9);
      tied.push(['Healing%', `${cart.name} rewards healing, so Healing Bonus is a good main stat.`]);
    }
    if (/shield/i.test(text)) {
      add('DEF%', 3);
      tied.push(['DEF%', `${cart.name} boosts shields, which scale with DEF.`]);
    }
    if (/break/i.test(text)) add('Break Intensity', 3);
  }

  // Instant Cycle overrides everything else for Cycle Intensity.
  if (profile.instantCycle) w.set('Cycle Intensity', 0);


  const ranked = (pool) => [...w].filter(([s, n]) => pool.has(s) && n > 0).sort((a, b) => b[1] - a[1]).map(([s]) => s);

  // The guide's "Best Stats" priority, minus Cycle Intensity for instant-Cycle kits.
  const guide = ENDGAME[c.id];
  const fromGuide = (text, pool) => parsePriority(text).flat()
    .filter((s) => pool.has(s) && !(profile.instantCycle && s === 'Cycle Intensity'));
  const gMain = guide && fromGuide(guide.main, MAIN_SET);
  const gSubs = guide && [...new Set(fromGuide(guide.subs, SUB_SET))];
  const useGuide = guide && !profile.override && gMain.length;
  if (guide && profile.override && gMain.length) {
    reasons.push(`Guides suggest instead: main ${guide.main}; subs ${guide.subs}.`);
  }
  if (useGuide) {
    const droppedCycle = profile.instantCycle && /cycle intensity/i.test(`${guide.main} ${guide.subs}`);
    if (!droppedCycle) reasons.splice(reasons.indexOf(profile.note), profile.note ? 1 : 0);
    reasons.push(`Recommended priority: main ${guide.main}; subs ${guide.subs}.${droppedCycle ? ' Cycle Intensity left out.' : ''}`);
  }
  // Full priority orders (best first), used to swap stats out when one is capped.
  const mainOrder = useGuide ? [...gMain, ...ranked(MAIN_SET).filter((s) => !gMain.includes(s))] : ranked(MAIN_SET);
  const subOrder = useGuide ? [...gSubs, ...ranked(SUB_SET).filter((s) => !gSubs.includes(s))] : ranked(SUB_SET);
  const main = mainOrder[0] ?? 'ATK%';
  const subs = subOrder.slice(0, 4);
  while (subs.length < 4) subs.push(['ATK%', 'HP%', 'CRIT Rate', 'DEF%'].find((s) => !subs.includes(s)));
  if (useGuide) reasons.splice(0, reasons.length, ...reasons.filter((r) => r === profile.note || r.startsWith('Recommended priority')));
  for (const [stat, text] of useGuide ? [] : tied) if (main === stat || subs.includes(stat)) reasons.push(text);
  if (!reasons.length) reasons.push(`Follows ${c.name}’s ${c.roles.join(' / ')} role${c.roles.length > 1 ? 's' : ''}.`);
  if (profile.altMain) reasons.push(profile.altMain[1]);
  return { main, subs, reasons, mainOrder, subOrder, altMain: profile.altMain?.[0] ?? null };
}

// Stats an Esper favours on a Cartridge (from recommendStats), for the editors'
// "Rec." marks: { main: Map stat → rank, subs: Map stat → rank, text } (rank 0 = best).
const favCache = new Map();
export function favouredStats(characterOrId, cartridgeId = null) {
  const c = typeof characterOrId === 'string' ? CHARACTER_BY_ID[characterOrId] : characterOrId;
  if (!c) return null;
  const key = `${c.id}|${cartridgeId ?? ''}`;
  if (favCache.has(key)) return favCache.get(key);
  const r = recommendStats(c, cartridgeId);
  const out = {
    // The top two main stats, plus a profile's alternative (rank 1: as good as the second).
    main: new Map([...r.mainOrder.slice(0, 2).map((s, i) => [s, i]), ...(r.altMain && !r.mainOrder.slice(0, 2).includes(r.altMain) ? [[r.altMain, 1]] : [])]),
    subs: new Map(r.subs.map((s, i) => [s, i])),
    text: r.subs.join(' > '),
  };
  favCache.set(key, out);
  return out;
}
