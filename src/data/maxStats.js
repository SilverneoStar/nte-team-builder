// Character stats at Level 80, without Arc or Console (Cartridge/module) stats.
// Source: in-game character screens, provided by the project owner (Oct 2026).
// Percentages are stored as numbers (83 = 83%). Element DMG bonuses and
// resistances not listed are 0%.
//
// TO REVISIT (Oct 2026) — adjust when new screenshots or corrections come in:
// - Daffodil, Nanally, Hathor, Chiz, Jiuyuan, Zankou, Iroi, Shinku, Lacrimosa, Chaos, Blackbird, Akane, Linko, Hotori, Zero, Sakiri, Baicang, Adler, Skia, Mint, Fadia, Aurelia, Haniel, Edgar: rows below Break Intensity
//   (Universal DMG, Healing, element DMG/RES) not captured yet; 0 assumed.
// - ATK_GROWTH (7.95x) comes from the five bare screens; recheck once more
//   characters are measured bare.

import { CHARACTERS } from './characters.js';

export const MAX_STATS_LEVEL = 80;

const s = (hp, atk, def, adv, dmg = {}, res = {}) => ({
  hp, atk, def, stamina: 200,
  ...adv,
  healing: 0,
  healingReceived: 0,
  dmg,
  res,
});

const MEASURED = {
  // Bare Level 80 (nothing equipped), Oct 2026. Rows below Break Intensity
  // (Universal DMG, Healing, DMG bonuses) not captured yet; 0 assumed.
  daffodill: s(16180, 644, 873, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  nanally: s(15998, 636, 909, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  hathor: s(15998, 644, 884, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  chiz: s(15514, 660, 909, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  // Raw Level 80 values from neverness.gg's stats-by-level tables, Nov 2026.
  blackbird: s(15514, 668, 884, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  akane: s(15998, 636, 921, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  zero: s(15150, 676, 909, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }), // the male version's table
  fadia: s(17089, 596, 909, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  aurelia: s(11878, 604, 727, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  haniel: s(13696, 493, 848, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  edgar: s(16362, 421, 824, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  mint: s(12120, 596, 727, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  skia: s(13332, 557, 667, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  adler: s(14302, 437, 994, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  baicang: s(16604, 644, 800, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  sakiri: s(16483, 620, 909, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  hotori: s(16120, 652, 848, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  linko: s(15514, 652, 921, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  chaos: s(15756, 636, 921, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  lacrimosa: s(15998, 636, 909, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  shinku: s(16120, 636, 897, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  iroi: s(17210, 596, 909, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  zankou: s(15514, 660, 909, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  jiuyuan: s(15635, 652, 909, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  // neverness.gg's stats-by-level table (Dec 2026); matches the level rule exactly.
  exe: s(15271, 676, 884, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  // Bare Level 80 Attributes screen (project owner, Nov 2026): 15,392 HP,
  // 660 + 6 ATK, 909 + 12 DEF, CRIT DMG 64% (the + parts: PROPERTY_BONUS and Pity System).
  elyms: s(15392, 666, 921, { critRate: 5, critDmg: 64, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  // Bare Level 80 Attributes screen (project owner, Dec 23, 2026): 15,756 HP,
  // 652 + 6 ATK, 897 + 12 DEF, CRIT DMG 54% (the + parts: PROPERTY_BONUS).
  nitsa: s(15756, 658, 909, { critRate: 5, critDmg: 54, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
  // neverness.gg's stats-by-level table (Dec 23, 2026), before her release.
  ellie: s(17332, 588, 909, { critRate: 5, critDmg: 50, charge: 100, cycle: 0, breakInt: 0, universal: 0 }),
};

// Bonuses every Esper gets from the account, at their maximum (community
// sheet, Consoles tab, Dec 27, 2026). The game shows them in the green "+" on
// bare stats: Elyms's and Nitsa's screens (Nov and Dec 2026) had CRIT DMG +4%
// with ATK +6 and DEF +12, a partly raised Property bonus.
export const PROPERTY_BONUS = { ATK: 20, DEF: 30, 'CRIT DMG': 4 };

// Where that bonus comes from: Anomaly Furniture in your homes, Lv 1 to 10,
// growing by the same step each level (GameWith, Dec 27, 2026; its Lv 8-10 ATK
// and DEF were blank, filled from the sheet's maximum). City Tycoon levels
// themselves give no stats. Full Lv 10 at
// Skyview Halls (blade, shell) or Golden Capital (boxer); Lv 6 elsewhere.
export const STAT_FURNITURE = [
  { id: 'blade', name: 'Nameless Blade', stat: 'ATK', step: 2 },
  { id: 'shell', name: 'Empty Shell', stat: 'DEF', step: 3 },
  { id: 'boxer', name: 'Resting Boxer', stat: 'CRIT DMG', step: 0.4 },
];
export const FURNITURE_MAX = 10;

// Puka Boot Camp: total stats at each level, 1 to 20 (community sheet, Random
// tab). [ATK, DEF, HP, CRIT Rate, CRIT DMG, Cycle Intensity, Break Intensity]
export const CAMP_STATS = ['ATK', 'DEF', 'HP', 'CRIT Rate', 'CRIT DMG', 'Cycle Intensity', 'Break Intensity'];
export const BOOT_CAMP = [
  [2, 0, 0, 0.1, 0, 0, 0],
  [2, 2, 0, 0.1, 0.2, 0, 0],
  [2, 2, 20, 0.1, 0.2, 1, 0],
  [2, 2, 20, 0.2, 0.2, 1, 1],
  [7, 7, 100, 0.7, 1.2, 3, 3],
  [7, 9, 100, 0.7, 1.2, 4, 3],
  [7, 9, 120, 0.7, 1.2, 4, 4],
  [7, 11, 120, 0.8, 1.2, 4, 4],
  [9, 11, 120, 0.8, 1.4, 4, 4],
  [14, 16, 200, 1.3, 2.4, 6, 6],
  [14, 16, 220, 1.3, 2.4, 6, 7],
  [14, 16, 240, 1.4, 2.4, 6, 7],
  [16, 16, 240, 1.4, 2.6, 6, 7],
  [16, 18, 240, 1.4, 2.6, 7, 7],
  [21, 23, 320, 1.9, 3.6, 9, 9],
  [23, 23, 320, 1.9, 3.8, 9, 9],
  [23, 25, 320, 1.9, 4, 9, 9],
  [23, 25, 340, 1.9, 4, 10, 9],
  [23, 25, 340, 2, 4, 10, 10],
  [28, 30, 420, 2.5, 5, 12, 12],
];

// Passives that sit on the Attributes screen all the time (Elyms's bare screen, Nov 2026).
export const SCREEN_PASSIVE = {
  elyms: { name: 'Pity System', stats: { 'CRIT DMG': 10 } },
};

// Estimated Level 80 HP, ATK and DEF for characters without in-game values yet,
// from their Level 1 stats. Bare Level 80 screens (Daffodil, Nanally, Hathor,
// Chiz, Jiuyuan) show HP and DEF at 12.12x Level 1 and ATK at 7.95x. (An
// earlier 13.2x ATK figure came from screens with an Arc equipped.) Advanced
// stats (CRIT, Cycle, Break, DMG bonuses) can't be estimated and stay null.
// Marked `estimated` so the UI can flag them; replace with in-game values
// when available.
export const HP_DEF_GROWTH = 12.12;
export const ATK_GROWTH = 7.95;
const ESTIMATED = Object.fromEntries(
  CHARACTERS.filter((c) => c.stats && !MEASURED[c.id]).map((c) => [c.id, {
    hp: Math.round(c.stats.hp * HP_DEF_GROWTH),
    atk: Math.round(c.stats.atk * ATK_GROWTH),
    def: Math.round(c.stats.def * HP_DEF_GROWTH),
    stamina: 200,
    critRate: null, critDmg: null, charge: null, cycle: null, breakInt: null, universal: null,
    healing: null, healingReceived: null,
    dmg: {}, res: {},
    estimated: true,
  }]),
);

// Characters with no stats at all yet (upcoming, or just released): the average Level 80
// HP, ATK and DEF of released characters with the same rank and main role
// (falling back to the same rank). Flagged `fromPeers` so the UI says so.
const known = { ...ESTIMATED, ...MEASURED };
const peersOf = (c, sameRole) => CHARACTERS.filter((o) => !o.upcoming && known[o.id] && o.rarity === c.rarity
  && (!sameRole || o.roles[0] === c.roles[0]));
const avg = (list, k) => Math.round(list.reduce((t, o) => t + known[o.id][k], 0) / list.length);
const FROM_PEERS = Object.fromEntries(
  CHARACTERS.filter((c) => !known[c.id]).map((c) => {
    const peers = peersOf(c, true).length ? peersOf(c, true) : peersOf(c, false);
    if (!peers.length) return [c.id, null];
    return [c.id, {
      hp: avg(peers, 'hp'), atk: avg(peers, 'atk'), def: avg(peers, 'def'),
      stamina: 200,
      critRate: null, critDmg: null, charge: null, cycle: null, breakInt: null, universal: null,
      healing: null, healingReceived: null,
      dmg: {}, res: {},
      estimated: true,
      upcoming: !!c.upcoming,
      fromPeers: `${c.rarity}-rank ${peersOf(c, true).length ? `${c.roles[0]} ` : ''}characters`,
    }];
  }).filter(([, v]) => v),
);

export const MAX_STATS = { ...FROM_PEERS, ...ESTIMATED, ...MEASURED };

// Level 80 stats are shown on the site and cards only once confirmed against
// fresh in-game screens (no Arc or Console). Until then the Stats tab shows
// the stats to focus on instead. Add a character's id here to show theirs.
export const CONFIRMED_STATS = new Set(['nitsa']); // bare Level 80 screen, Dec 23, 2026
export const confirmedStats = (id) => (CONFIRMED_STATS.has(id) ? MAX_STATS[id] ?? null : null);

// Damage types in the order the game lists them.
export const DMG_TYPES = ['cosmos', 'anima', 'incantation', 'chaos', 'psyche', 'lakshana', 'mental'];
