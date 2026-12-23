// Community guides' tier lists for Version 1.6, read Dec 23–24, 2026, used by
// lib/meta.js for the "Worth pulling" verdicts. Only the placements are kept,
// as 0–1 scores. S-ranks at no Awakenings and A-ranks at A6 where a list
// splits them; the best role where an Esper is listed twice. Update when a
// new version or Esper moves the lists.
const MOBALYTICS = { 'S+': 1, S: 0.8, A: 0.6, B: 0.4, C: 0.2, D: 0.1 };
const ICY_VEINS = { S: 1, A: 0.75, B: 0.5, C: 0.25, D: 0.1 };
const NTEBUILD = { T0: 1, 'T0.5': 0.8, T1: 0.6, 'T1.5': 0.45, T2: 0.3, T3: 0.1 };

// Esper: [Mobalytics, Icy Veins, NTEBuild]
const TIERS = {
  akane: ['S+', 'S', 'T0'],
  blackbird: ['S+', 'S', 'T0'],
  elyms: ['S+', 'S', 'T0'],
  iroi: ['S+', 'S', 'T0'],
  nitsa: ['S+', 'S', 'T0'],
  zankou: ['S+', 'S', 'T0'],
  shinku: ['S+', 'S', 'T0.5'],
  hotori: ['S+', 'S', 'T0.5'],
  lacrimosa: ['S', 'S', 'T0'],
  linko: ['S', 'S', 'T0'],
  zero: ['S+', 'A', 'T0'],
  exe: ['S', 'S', 'T0.5'],
  sakiri: ['S', 'S', 'T0.5'],
  nanally: ['S', 'A', 'T0.5'],
  haniel: ['S', 'A', 'T0.5'],
  daffodill: ['A', 'S', 'T1'],
  chaos: ['A', 'A', 'T0.5'],
  chiz: ['A', 'A', 'T1.5'],
  adler: ['A', 'B', 'T1'],
  fadia: ['A', 'B', 'T1'],
  jiuyuan: ['A', 'B', 'T1'],
  hathor: ['A', 'B', 'T1.5'],
  baicang: ['B', 'A', 'T1'],
  aurelia: ['B', 'C', 'T2'],
  mint: ['C', 'C', 'T2'],
  skia: ['C', 'D', 'T2'],
  edgar: ['D', 'D', 'T3'],
};

// Espers whose guides say outright that one copy is enough, and what that copy
// brings (Iroi: AllThings.How, mone.gg; read Dec 24, 2026). Suggested by the
// project owner.
export const A0_ENOUGH = {
  iroi: 'healing, a team revive, ATK buffs and crowd control',
};

// Espers whose first Awakening is a big enough step to be worth a second copy
// (Zankou's A5: project owner, who plays it with an awakened Daffodill; Icy
// Veins and Kaiden also take A5 first, and Game8 and FroGGy A1; Dec 24, 2026).
export const MUST_FIRST = {
  zankou:
    'Her first Awakening is close to a must: A5 Bloom in Blood guarantees a Break and gives the team Break DMG +300%, even stronger with an awakened Daffodill adding to the Break. For DoT teams, many guides take A1 first instead.',
};

/** Average placement across the three lists, 0–1; null when not listed yet. */
export function tierScore(id) {
  const t = TIERS[id];
  return t ? (MOBALYTICS[t[0]] + ICY_VEINS[t[1]] + NTEBUILD[t[2]]) / 3 : null;
}
