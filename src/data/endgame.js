// Recommended endgame stats and Cartridge stat priorities per character.
// Source: published community build guides (recommended endgame stats, best
// stats and best Cartridges per character), collected Oct 2026.
// Values are written as the guides give them ("20,000+", "50% ~ 80%+"), tuned
// for the character's signature Arc.
//
// endgame keys: hp, atk, def, critRate, critDmg, universal, element (the
// character's own element DMG), cycle, break.
// main / subs: priority strings as written; parsePriority() turns them into stat names.
// builds: characters with more than one recommended build; the first is the default.

export const ENDGAME = {
  adler: {
    slug: 'adler',
    endgame: { hp: '20,000+', atk: '1000+', def: '3000+', critRate: '5%+', critDmg: '50%+', cycle: '50+', break: '75+' },
    main: 'DEF % > DEF > Break Intensity > Cycle Intensity > DMG %',
    subs: 'DEF % > DEF > Break Intensity > Cycle Intensity > DMG %',
    cartridges: ["Kingdom's Guard", 'Speedy Hedgehog'],
  },
  aurelia: {
    slug: 'aurelia',
    endgame: { hp: '17,000+', atk: '2500+', critRate: '60%+', critDmg: '90%+', universal: '15%+', element: '30%+' },
    main: 'Crit Rate > ATK % > Psyche DMG > Crit DMG',
    subs: 'Crit DMG > Crit Rate > ATK % > DMG % > Flat Attack',
    cartridges: ["Devil's Blood: Curse", 'Lost Radiance', 'Shadow Creed'],
  },
  akane: {
    slug: 'akane',
    main: 'Crit Rate > Crit DMG > ATK % > Lakshana DMG %',
    subs: 'Crit Rate = Crit DMG > ATK % > DMG % > ATK',
    notes: [
      'Street Boxer adds a lot of Crit Rate, so Crit Rate matters less with it.',
      'Lakshana DMG on the main slot is also fine when your Crit Rate and Crit DMG are balanced (about 1 : 2).',
    ],
    cartridges: ['Street Boxer'],
  },
  baicang: {
    slug: 'baicang',
    endgame: { hp: '20,000+', atk: '2000+', critRate: '75%+', critDmg: '100%+', break: '25+', universal: '10%+', element: '47.5%+' },
    notes: ['CRIT DMG is before the 80% from her Arc’s buff.'],
    main: 'Incantation DMG % > Crit Rate > Crit DMG = ATK % = Break Intensity',
    subs: 'Crit Rate > Crit DMG > ATK % = DMG % > ATK > Break Intensity',
    cartridges: ['Crimson: Twin Butterflies', 'Shadow Creed'],
  },
  blackbird: {
    slug: 'blackbird',
    endgame: { hp: '20,000+', atk: '1800+', critRate: '90%+', critDmg: '150%+', cycle: '100+', universal: '10%+', element: '10%+' },
    main: 'Crit DMG > Psyche DMG % > ATK % > Cycle Intensity',
    subs: 'Crit Rate > Crit DMG > DMG % = ATK % > ATK > Cycle Intensity',
    cartridges: ["Devil's Blood: Curse", 'Lost Radiance', 'Street Boxer'],
  },
  chaos: {
    slug: 'chaos',
    endgame: { hp: '20,000+', atk: '2000+', critRate: '64–74%+', critDmg: '160%+', universal: '15%+', element: '67.5%+' },
    notes: ['CRIT Rate is before Hathor’s Remora passive or Street Boxer’s extra 14%.'],
    main: 'Lakshana DMG % > Crit DMG > ATK % > Crit Rate',
    subs: 'Crit Rate > Crit DMG > DMG % > ATK % > ATK',
    cartridges: ['Street Boxer', 'Shadow Creed'],
  },
  chiz: {
    slug: 'chiz',
    endgame: { hp: '20,000+', atk: '2000+', critRate: '40%+', critDmg: '100%+', universal: '20%+', element: '55%+' },
    notes: ['Cosmos DMG is before the Arc bonus.'],
    main: 'Cosmos DMG > Crit DMG > DMG% > ATK %',
    subs: 'Crit DMG > DMG % > ATK % > ATK',
    cartridges: ['Lost Radiance', 'Shadow Creed'],
  },
  daffodill: {
    slug: 'daffodil',
    endgame: { hp: '20,000+', atk: '2300+', critRate: '45%+', critDmg: '90%+', universal: '10%+', element: '50%+', break: '150+' },
    endgameLabel: 'Awakening 0',
    alt: {
      label: 'Awakening 2+ (using Awakenings 3 and 5)',
      endgame: { hp: '20,000+', atk: '2300+', critRate: '30%+', critDmg: '60%+', universal: '10%+', element: '40%+', break: '350+' },
    },
    notes: ['Break Intensity becomes worth more than other stats once she has Awakenings 3 and 5.'],
    main: 'Crit Rate > Crit DMG > Break Intensity > Chaos DMG %',
    subs: 'Crit Rate > Crit DMG > ATK % > DMG % > Flat ATK > Break Intensity',
    cartridges: ['Diabolos'],
  },
  edgar: {
    slug: 'edgar',
    endgame: { hp: '50,000+', atk: '1000+', def: '1000+', critRate: '5%+', critDmg: '50%+', cycle: '50+', break: '50+' },
    main: 'Healing Bonus > HP % > Cycle Intensity > Break Intensity',
    subs: 'HP % > HP > Cycle Intensity > Break Intensity',
    cartridges: ["Thea's Night Tavern", 'Speedy Hedgehog'],
  },
  // Elyms: current community guides (Dec 23, 2026; see SOURCES.md).
  elyms: {
    slug: 'elyms',
    endgame: { hp: '20,000+', atk: '2100+', critRate: '90%+', critDmg: '120% ~ 180%+', universal: '10%+', element: '10% ~ 45%+' },
    main: 'Crit DMG > Cosmos DMG % > ATK %',
    subs: 'Crit Rate = Crit DMG > DMG % = ATK % > ATK > Cycle Intensity',
    notes: [
      'Use a CRIT Rate main stat instead if your Arc doesn’t give CRIT Rate.',
      'Speedy Hedgehog is the support pick, when nobody else on the team wears it.',
    ],
    cartridges: ['Lost Radiance', 'Speedy Hedgehog'],
  },
  // Exe: the in-game Character Guide and @Nteupdates' guide (Nov 2026), checked
  // against his confirmed kit: Chaos DMG (A1), ATK by Rating (A2, Dotted Horizon),
  // summon DMG (A4, Burst Overclock) and Nova from his Passive 1 for Diabolos.
  exe: {
    slug: 'exe',
    // CRIT Rate first (project owner, Nov 2026): Dotted Horizon already brings
    // a lot of CRIT DMG, so CRIT Rate is what his damage is short of.
    main: 'Crit Rate > Chaos DMG > Crit DMG',
    subs: 'Crit Rate > Crit DMG > ATK % > DMG % > ATK',
    cartridges: ['Diabolos', 'Shadow Creed'],
  },
  // Version 1.6. Ellie's is a beta build (this site, Dec 10, 2026) from the kit
  // shown in the 1.6 stream. Swap for guide data after release.
  // Nitsa: 轩儿Zero’s CN 1.6 build guide (Dec 17, 2026); Shadow Creed from
  // players' notes. Checked against Icy Veins, Inven Global, Mobalytics,
  // NTEBuild and GamingonPhone (Dec 22-23, 2026): all pick Devil's Blood with a
  // CRIT Rate main stat; they differ on DMG % against ATK %. Set comparison:
  // Reinx's damage sheet (Dec 23, 2026), recalculated for this site with the same
  // CRIT cap and 2-block ATK bonus for every set. Quiet Manor's stack time: gateoo's
  // video guide (Dec 27, 2026).
  nitsa: {
    slug: 'nitsa',
    // Shown in small print on her Overview and Stats tabs.
    credit: { text: 'Damage calcs by', name: 'Reinx', url: 'https://youtube.com/@reinx1' },
    endgame: { critRate: '95% ~ 100%', critDmg: '106% ~ 120%' },
    main: 'Crit Rate > Crit DMG',
    subs: 'Crit Rate = Crit DMG > DMG % > ATK %',
    cartridges: ["Devil's Blood: Curse", 'Shadow Creed', 'Quiet Manor'],
    notes: [
      'CRIT Rate 97–100% with e8=Q# or Marching Beyond Time, 95–100% with Fluff of Fearlessness, 67–74% with an Arc without CRIT Rate.',
      'Switch to a CRIT DMG main stat only when you have about 75–80% CRIT Rate in combat without a CRIT Rate Cartridge. With e8=Q# that takes A2 or Mixing 5, and CRIT Rate on nearly every module; below that, CRIT Rate does more damage. Compare gear on the Tools page checks your own build.',
      'Skip Psyche and Mental DMG main stats: her damage is split between the two, and CRIT raises both.',
      'Shadow Creed 2-piece with all 2-block modules is on par with Devil’s Blood, sometimes stronger depending on how invested she is. It doesn’t need Nova: on enemies without Nova it is 7–9% ahead in the same calcs.',
      'As main DPS the three sets are about equal: within 2% of each other in Reinx’s calcs (perfect stats, full Quiet Manor stacks, Nova active for Devil’s Blood). Wear the one with your best rolls.',
      'As sub-DPS use Devil’s Blood or Shadow Creed: Quiet Manor is about 6–8% behind them there, because more of her damage is Psyche. Some players’ tests also put it below all 2-block modules as main DPS.',
      'Quiet Manor’s stacks last only 6s and can run out before her held Basic Attack and Ultimate. gateoo’s guide suggests it only below 3 awakenings, and only if yours already has great rolls.',
    ],
  },
  ellie: {
    slug: 'ellie',
    // Early HP build (Dec 23, 2026): LDShop's preview guide (Speedy Hedgehog,
    // HP %) and neverness.gg (Thea's Night Tavern, HP); her Console bonus and
    // signature Arc are HP too. HP goal, the Crit Rate and Break options and sub
    // stats: miishyagames’ pre-release guide on X (Dec 2026).
    // Check against guides after release.
    endgame: { hp: '50,000' },
    main: 'HP % > Crit Rate = Break Intensity > Healing Bonus',
    subs: 'HP % > HP > DMG % > Crit Rate = Crit DMG',
    cartridges: ['Speedy Hedgehog', "Thea's Night Tavern"],
    notes: [
      'Planning to pull her? Before you dismantle modules, keep one of each of the six Type III shapes: together they give HP +60% on her Console.',
      'The Flower Theater’s team buff stops growing at 50,000 Max HP. If you reach that without an HP % main stat, switch to CRIT Rate for damage or Break Intensity for breaking.',
      'With The Flower Theater, six Type III modules and an HP % main stat she has about 44,600 HP at Lv 80, so flat HP and HP % sub stats need to add the last 5,400.',
      'Sub stats by goal: HP % and HP for healing; HP %, DMG % and CRIT for damage; HP %, HP, Break Intensity and DMG % for breaking.',
      'Speedy Hedgehog charges her Ultimate faster and gives the team ATK; Thea’s Night Tavern heals more and is the in-game pick on the CN server. The suggested layout works for both, so you can swap without moving modules.',
    ],
  },
  fadia: {
    slug: 'fadia',
    endgame: { hp: '60,000+', atk: '1200+', def: '1200+', critRate: '5%+', critDmg: '50%+', universal: '20%+' },
    main: 'HP % > Mental Damage > Psyche Damage',
    subs: 'HP % > HP > DMG > Crit Rate > Crit DMG',
    cartridges: ['Tiny Big Adventure', 'Quiet Manor'],
  },
  haniel: {
    slug: 'haniel',
    endgame: { hp: '17,000+', atk: '2300+', critRate: '50%+', critDmg: '90%+', universal: '15%+', element: '20%+' },
    main: 'Crit Rate > Psyche DMG > Crit DMG > Break Intensity',
    subs: 'Crit DMG > DMG % > Crit Rate > ATK % > Break Intensity > ATK',
    cartridges: ['Speedy Hedgehog', 'Fireflies and the Forest', "Devil's Blood: Curse"],
  },
  hathor: {
    slug: 'hathor',
    endgame: { hp: '20,000+', atk: '2500+', def: '1200+', critRate: '30%+', critDmg: '120%+', universal: '15%+', element: '62.5%+' },
    notes: ['CRIT Rate is before her Passive 1 or the Street Boxer set bonus.'],
    main: 'Lakshana DMG > Crit DMG > Crit Rate > ATK %',
    subs: 'Crit Rate > Crit DMG > DMG % > ATK % > ATK',
    cartridges: ['Street Boxer', "Devil's Blood: Curse", 'Fireflies and the Forest', 'Shadow Creed'],
  },
  hotori: {
    slug: 'hotori',
    endgame: { hp: '20,000+', atk: '2100+', critRate: '70%+', critDmg: '90%+', universal: '10%+', element: '50%+' },
    main: 'Crit Rate > Cosmos DMG % > Crit DMG > ATK %',
    subs: 'Crit DMG > Crit Rate > DMG % > ATK % > ATK',
    cartridges: ['Lost Radiance'],
  },
  iroi: {
    slug: 'iroi',
    endgame: { hp: '20,000+', atk: '2900+', critRate: '30%+', critDmg: '70%+', universal: '10%+', cycle: '150+' },
    main: 'Cycle Intensity > Anima DMG % > Crit DMG > Crit Rate > ATK %',
    subs: 'Cycle Intensity > Crit DMG > Crit Rate > DMG % > ATK %',
    cartridges: ['Speedy Hedgehog', 'Fireflies and the Forest'],
  },
  jiuyuan: {
    slug: 'jiuyuan',
    endgame: { hp: '20,000+', atk: '2200+', critRate: '80%+', critDmg: '100%+', universal: '10%+', element: '35%+' },
    notes: ['CRIT DMG is before the 56% from the Cartridge set bonus.'],
    main: 'Crit Rate > Crit DMG > ATK % > Anima DMG %',
    subs: 'Crit Rate > Crit DMG > ATK % = DMG % >> ATK',
    cartridges: ['Fireflies and the Forest', "Devil's Blood: Curse", 'Street Boxer', 'Shadow Creed'],
  },
  lacrimosa: {
    slug: 'lacrimosa',
    endgame: { hp: '20,000+', atk: '2200+', critRate: '50% ~ 80%+', critDmg: '100%+', universal: '10%+', element: '50% ~ 87.5%+' },
    notes: ['CRIT DMG is measured out of combat.'],
    main: 'Crit Rate > Chaos DMG % > Crit DMG > ATK %',
    subs: 'Crit DMG > Crit Rate > DMG % > ATK % > Flat ATK',
    cartridges: ['Diabolos', 'Shadow Creed'],
  },
  linko: {
    slug: 'linko',
    endgame: { hp: '20,000+', atk: '2000+', critRate: '90%+', critDmg: '90%+', universal: '15%+' },
    notes: ['CRIT DMG is before the set bonus.'],
    main: 'Anima DMG % > Crit DMG > ATK % > Cycle Intensity',
    subs: 'Crit Rate > Crit DMG > DMG % = ATK % > Cycle Intensity',
    cartridges: ['Fireflies and the Forest', 'Lost Radiance'],
  },
  mint: {
    slug: 'mint',
    endgame: { hp: '17,000+', atk: '2000+', critRate: '60%+', critDmg: '100%+', universal: '10%+', element: '47.5%+' },
    notes: ['CRIT DMG is before the 56% from the Cartridge set bonus.'],
    main: 'Anima DMG % > Crit Rate > Crit DMG > ATK %',
    subs: 'Crit Rate > Crit DMG > ATK % = DMG % >> ATK',
    cartridges: ['Fireflies and the Forest', 'Shadow Creed'],
  },
  nanally: {
    slug: 'nanally',
    endgame: { hp: '20,000+', atk: '2200+', critRate: '85%+', critDmg: '100%+', universal: '10%+', element: '47.5%+' },
    notes: ['CRIT DMG is before the 56% from the Cartridge set bonus.'],
    main: 'Anima DMG % > Crit DMG > ATK % > Crit Rate',
    subs: 'Crit Rate > Crit DMG > ATK % = DMG % >> ATK',
    cartridges: ['Fireflies and the Forest', 'Shadow Creed', 'Lost Radiance'],
  },
  sakiri: {
    slug: 'sakiri',
    endgame: { hp: '20,000+', atk: '2300+', critRate: '50%+', critDmg: '100%+', break: '50+', universal: '10%+', element: '54%+' },
    main: 'Crit Rate = Crit DMG > ATK % > Incantation DMG % > Cycle Intensity = Break Intensity',
    subs: 'Crit DMG = Crit Rate > ATK % > ATK > Break Intensity = Cycle Intensity',
    cartridges: ['Speedy Hedgehog', 'Crimson: Twin Butterflies'],
  },
  shinku: {
    slug: 'shinku',
    endgame: { hp: '20,000+', atk: '2000+', critRate: '75%+', critDmg: '150%+', universal: '15%+', element: '10%+' },
    notes: ['Cosmos DMG is before the Arc bonus.'],
    main: 'Crit Rate > Crit DMG > ATK % > Cosmos DMG %',
    subs: 'Crit Rate > Crit DMG > DMG % > ATK % > ATK',
    cartridges: ['Lost Radiance', 'Street Boxer', 'Fireflies and the Forest'],
  },
  skia: {
    slug: 'skia',
    endgame: { hp: '18,000+', atk: '2000+', def: '1200+', critRate: '30%+', critDmg: '135%+', universal: '15%+', element: '37.5%+' },
    notes: ['CRIT Rate is before Awakening 2 or the Street Boxer set bonus.'],
    main: 'Lakshana DMG > Crit DMG > Crit Rate > ATK %',
    subs: 'Crit Rate > Crit DMG > DMG % > ATK % > ATK',
    cartridges: ['Street Boxer', 'Shadow Creed'],
  },
  zankou: {
    slug: 'zankou',
    endgame: { hp: '20,000+', atk: '2000+', critRate: '60%+', critDmg: '200%+', cycle: '200+', universal: '10%+', element: '10%+' },
    main: 'Crit DMG > Cycle Intensity > Incantation DMG % > Crit Rate > ATK %',
    subs: 'Crit DMG > Cycle Intensity = Crit Rate > DMG % > ATK % > Break Intensity',
    builds: [
      {
        label: 'Sub-DPS',
        main: 'Crit DMG = Cycle Intensity > Incantation DMG % > Crit Rate = ATK %',
        subs: 'Crit DMG > Cycle Intensity = DMG % = Crit Rate > ATK % > Break Intensity',
      },
    ],
    notes: ['Break Intensity sub stats are for the Break build with Awakening 5.'],
    cartridges: ['Crimson: Twin Butterflies', 'Lost Radiance', 'Shadow Creed'],
  },
  zero: {
    slug: 'zero',
    endgameLabel: 'Day Off build',
    endgame: { hp: '20,000+', atk: '2600+', critRate: '45%+', critDmg: '100%+', universal: '10%+', cycle: '50+' },
    main: 'Crit Rate > Crit DMG > ATK %',
    subs: 'Crit DMG > Crit Rate > DMG % > ATK % > ATK',
    alt: {
      label: 'The Rain That Shook the World build',
      endgame: { hp: '20,000+', atk: '2000+', critRate: '45%+', critDmg: '90%+', universal: '10%+', cycle: '250+' },
      main: 'Cycle Intensity > Crit Rate > Crit DMG > ATK %',
      subs: 'Cycle Intensity > Crit Rate > Crit DMG > DMG % > ATK % > ATK',
    },
    cartridges: ['Speedy Hedgehog', 'Lost Radiance', 'Fireflies and the Forest', 'Shadow Creed'],
  },
};

// Display order and labels for endgame stats.
export const ENDGAME_STATS = [
  ['hp', 'HP'], ['atk', 'ATK'], ['def', 'DEF'], ['critRate', 'CRIT Rate'], ['critDmg', 'CRIT DMG'],
  ['universal', 'Universal DMG'], ['element', 'Element DMG'], ['cycle', 'Cycle Intensity'], ['break', 'Break Intensity'],
];

/** First number in a value like "20,000+" or "50% ~ 80%+", for sorting. */
export const endgameNumber = (v) => {
  const m = /[\d,.]+/.exec(v ?? '');
  return m ? Number(m[0].replace(/,/g, '')) : null;
};

// The guides' stat names → the app's stat names.
const NAME_MAP = {
  'crit rate': 'CRIT Rate',
  'crit dmg': 'CRIT DMG',
  'atk %': 'ATK%', 'atk%': 'ATK%',
  atk: 'ATK', 'flat atk': 'ATK', 'flat attack': 'ATK',
  'hp %': 'HP%', 'hp%': 'HP%', hp: 'HP',
  'def %': 'DEF%', 'def%': 'DEF%', def: 'DEF',
  'dmg %': 'DMG%', 'dmg%': 'DMG%', dmg: 'DMG%',
  'healing bonus': 'Healing%',
  'cycle intensity': 'Cycle Intensity',
  'break intensity': 'Break Intensity',
};
function statName(raw) {
  const s = raw.trim().replace(/\*+$/, '').toLowerCase();
  if (NAME_MAP[s]) return NAME_MAP[s];
  const el = /^(cosmos|anima|incantation|chaos|psyche|lakshana|mental)\s+(dmg|damage)\s*%?$/.exec(s);
  if (el) return `${el[1][0].toUpperCase()}${el[1].slice(1)} DMG%`;
  return null;
}

/**
 * "Crit Rate > Crit DMG = ATK %" → [['CRIT Rate'], ['CRIT DMG', 'ATK%']]
 * (groups of equal priority, best first; unknown names dropped).
 */
export function parsePriority(text) {
  if (!text) return [];
  return text
    .split(/>+/)
    .map((g) => g.split(/=|≈/).map(statName).filter(Boolean))
    .filter((g) => g.length);
}
