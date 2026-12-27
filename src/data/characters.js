// Character roster. Update this file when a new patch adds characters.
// Sources (Oct 2026): neverness.gg and Icy Veins character lists (rank, element,
// role, arc type; some sources call Condensate "Synthesis"); Dexerto wiki profiles (faction, Esper ability, role tags,
// Level 1 base stats, kept for reference; role tags checked against in-game character screens, Oct 2026; the app shows Level 80 stats from maxStats.js). Fields set to null are not yet published by those sources.
//
// roles: one role per Esper, the one shown in-game (their main job); the role
// tags under it (Burst DPS, DMG Boost…) go in "tags". "summons" names the unit an
// Esper calls in, for those who summon without the Summoner tag (Nov 2026 leak:
// Exe's summon boosts reach them too).
// "unit" is a squad inside the faction (e.g. ETD-6 in the Bureau of Anomaly Control).
// "formerFaction" is shown with a "Former" tag.
// "version": the game version the character was released in (launch is 1.0;
// 1.1+ from the banner history; upcoming ones are leaked and may change; null = unknown).
// "upcoming: true" hides a character unless the "Show upcoming" filter is on.
export const DATA_VERSION = '1.6';

export const ARC_TYPES = ['Solid', 'Liquid', 'Gas', 'Plasma', 'Condensate'];

// Standard (permanent) S-rank characters. Unlike many gacha games, NTE doesn't
// hand them out on limited banners (no losing a 50/50 to them), so their
// copies only come from the standard banner (or the Warp Exchange shop). Esper Zero is a standard S-rank
// too but isn't on any banner; his copies come from playing the game. Chiz
// isn't on a banner either: she's earned through City Tycoon.
// Every other S-rank is limited.
export const STANDARD_S = new Set(['baicang', 'daffodill', 'fadia', 'hathor', 'jiuyuan', 'sakiri']);
export const FREE_S = new Set(['zero', 'chiz']);
/** Where a free S-rank's copies come from. */
export const EARNED_FROM = { zero: 'playing the game', chiz: 'City Tycoon' };

/** What unlocks an Awakening: a duplicate, or for Esper Zero a Mind Shard from the Exploration Guide and story. */
export const awakenUnit = (id) => (id === 'zero' ? 'Mind Shard' : 'duplicate');
export const ZERO_AWAKENS =
  'Zero isn’t on any banner. Each Mind Shard: Zero unlocks one awakening of your choice; they come from Exploration Guide chapters and the Riddle of Fate story episodes.';

/** 'limited', 'standard', 'free' or 'a-rank': where a character's copies come from. */
export const acquisition = (c) =>
  c.rarity === 'A' ? 'a-rank' : FREE_S.has(c.id) ? 'free' : STANDARD_S.has(c.id) ? 'standard' : 'limited';

const stats = (hp, atk, def) => ({ hp, atk, def, critRate: 5, critDmg: 50 });

export const CHARACTERS = [
  // S-rank
  {
    id: 'baicang', name: 'Baicang', rarity: 'S', version: '1.0', element: 'incantation', roles: ['Damage'],
    arcType: 'Condensate', faction: 'Bureau of Anomaly Control', unit: 'ETD-4', ability: 'Verdict and Autumn',
    tags: ['Main DPS', 'DoT'], stats: stats(1370, 81, 66),
  },
  {
    id: 'blackbird', name: 'Blackbird', rarity: 'S', version: '1.4', element: 'psyche', roles: ['Damage'],
    arcType: 'Gas', faction: 'Yggash Court', ability: 'Naenia Merula',
    summons: 'Forsaken Bird',
    tags: ['Instant Cycle', 'Main DPS', 'DMG Boost'], stats: stats(1280, 84, 73),
  },
  {
    id: 'chaos', name: 'Chaos', rarity: 'S', version: '1.1', element: 'lakshana', roles: ['Damage'],
    arcType: 'Condensate', faction: 'Bureau of Anomaly Control', unit: 'ETD-6', ability: 'In the beginning, none could tell heaven from earth.',
    summons: 'Tindalos',
    tags: ['Main DPS'], stats: stats(1300, 80, 76),
  },
  {
    id: 'chiz', name: 'Chiz', rarity: 'S', version: '1.0', element: 'cosmos', roles: ['Damage'],
    arcType: 'Gas', faction: 'Dvořák Family', ability: 'A World of Dew',
    tags: ['Main DPS'], stats: stats(1280, 83, 75),
  },
  {
    id: 'daffodill', name: 'Daffodill', rarity: 'S', version: '1.0', element: 'chaos', roles: ['Damage'],
    arcType: 'Liquid', faction: 'Eibon Antique Shop', ability: 'Thousand Blades, Thousand Eyes',
    tags: ['Burst DPS', 'Break Boost'], stats: stats(1335, 81, 72),
  },
  {
    id: 'zero', name: 'Esper Zero', rarity: 'S', version: '1.0', element: 'cosmos', roles: ['Damage'],
    arcType: 'Solid', faction: 'Eibon Antique Shop', ability: 'Zeroth Sense',
    tags: ['Burst DPS', 'Instant Cycle'], stats: stats(1250, 85, 75),
  },
  {
    id: 'fadia', name: 'Fadia', rarity: 'S', version: '1.0', element: 'psyche', roles: ['Survival'],
    arcType: 'Condensate', faction: 'Bureau of Anomaly Control', unit: 'ETD-4', ability: 'Lilith',
    tags: ['DMG Redirection'], stats: stats(1410, 75, 75),
  },
  {
    id: 'hathor', name: 'Hathor', rarity: 'S', version: '1.0', element: 'lakshana', roles: ['Damage'],
    arcType: 'Plasma', faction: 'Sterry Express', ability: "Wanderer's Pact",
    tags: ['Burst DPS'], stats: stats(1320, 81, 73),
  },
  {
    id: 'hotori', name: 'Hotori', rarity: 'S', version: '1.0', element: 'cosmos', roles: ['Buff'],
    arcType: 'Solid', faction: 'Eibon Antique Shop', ability: 'Duino Elegies',
    tags: ['Burst DPS', 'DMG Boost'], stats: stats(1330, 82, 70),
  },
  {
    id: 'iroi', name: 'Iroi', rarity: 'S', version: '1.2', element: 'anima', roles: ['Survival'],
    arcType: 'Liquid', faction: 'Bureau of Anomaly Control', unit: 'CSU-2', ability: 'Infant Dream',
    summons: 'Lambs',
    tags: ['Healing', 'DMG Boost'], stats: stats(1420, 75, 75),
    banner: { name: 'The Lifeline (rerun)', from: 'Dec 23 (after update)', to: 'Jan 13, 05:59' },
  },
  {
    id: 'jiuyuan', name: 'Jiuyuan', rarity: 'S', version: '1.0', element: 'anima', roles: ['Damage'],
    arcType: 'Solid', faction: 'Sterry Express', ability: 'Ordinance of Cycles',
    tags: ['Burst DPS', 'Control'], stats: stats(1290, 82, 75),
  },
  {
    id: 'lacrimosa', name: 'Lacrimosa', rarity: 'S', version: '1.1', element: 'chaos', roles: ['Damage'],
    arcType: 'Liquid', faction: 'Bureau of Anomaly Control', unit: 'ETD-4', ability: 'Requiem',
    tags: ['Main DPS', 'DoT'], stats: stats(1320, 80, 75),
  },
  {
    id: 'linko', name: 'Linko', rarity: 'S', version: '1.3', element: 'anima', roles: ['Damage'],
    arcType: 'Plasma', faction: 'Bureau of Anomaly Control', unit: 'ETD-6', ability: 'Telepathy',
    tags: ['Burst DPS', 'Follow-up Attack'], stats: stats(1280, 82, 76),
  },
  {
    id: 'nanally', name: 'Nanally', rarity: 'S', version: '1.0', element: 'anima', roles: ['Damage'],
    arcType: 'Plasma', faction: 'Eibon Antique Shop', ability: 'Genius Ichi-daime: Earth Flip',
    summons: 'Underboss',
    tags: ['Main DPS', 'Follow-up Attack'], stats: stats(1320, 80, 75),
  },
  {
    id: 'sakiri', name: 'Sakiri', rarity: 'S', version: '1.0', element: 'incantation', roles: ['Buff'],
    arcType: 'Gas', faction: 'Eibon Antique Shop', ability: 'Ghosteater',
    tags: ['Control', 'DMG Boost'], stats: stats(1360, 78, 75),
  },
  {
    id: 'shinku', name: 'Shinku', rarity: 'S', version: '1.2', element: 'cosmos', roles: ['Damage'],
    arcType: 'Condensate', faction: 'Bureau of Anomaly Control', unit: 'CSU-2', ability: 'Moonlit Crimson Dragon',
    tags: ['Main DPS'], stats: stats(1330, 80, 74),
  },
  {
    id: 'zankou', name: 'Zankou', rarity: 'S', version: '1.3', element: 'incantation', roles: ['Damage'],
    arcType: 'Gas', faction: null, formerFaction: 'The Scarlet Letter', ability: 'Eye of Delusion',
    tags: ['Main DPS', 'DoT', 'Follow-up Attack'], stats: stats(1280, 83, 75),
    banner: { name: 'Alluring Shadows (rerun)', from: 'Jan 13 (after update)', to: 'Feb 3, 05:59' },
  },
  {
    id: 'akane', name: 'Akane Rin', rarity: 'S', version: '1.4', element: 'lakshana', roles: ['Damage'],
    arcType: 'Liquid', faction: 'StarSign', ability: 'Unwritten Star',
    tags: ['Main DPS'], stats: stats(1320, 80, 76),
  },
  // Version 1.5: revealed in the "Once Upon a Glitched Call" preview stream
  // (Oct 28, 2026): role tags, element (banner icons), Arc type (the disc on
  // their signature Arc banners), materials and banner dates. Kits, stats and
  // Esper abilities aren't out yet. "banner": limited board, dates in UTC+8.
  {
    id: 'elyms', name: 'Elyms', rarity: 'S', version: '1.5', element: 'cosmos', roles: ['Buff'],
    arcType: 'Solid', faction: 'Bureau of Anomaly Control', unit: 'ETD-6', ability: null,
    // Level 1 stats from the in-game Attributes screen (project owner, Nov 2026).
    tags: ['Instant Cycle', 'DMG Boost', 'Burst DPS'], stats: stats(1270, 83, 75),
    banner: { name: 'Android Dreams', from: 'Nov 11 (after update)', to: 'Dec 2, 05:59' },
  },
  {
    id: 'exe', name: 'Exe', rarity: 'S', version: '1.5', element: 'chaos', roles: ['Damage'],
    arcType: 'Plasma', faction: 'Bureau of Anomaly Control', unit: 'ETD-6', ability: null,
    summons: 'Digital Echoes',
    tags: ['Main DPS', 'Summoner'], stats: stats(1260, 85, 73), // banner Dec 2–23, 2026; stats: neverness.gg's stats-by-level table
    banner: { name: 'Offline Equations', from: 'Dec 2 (after update)', to: 'Dec 23, 05:59' },
  },
  // Version 1.6: Nitsa out Dec 23, 2026 (Phase 1); Ellie from Jan 13, 2027
  // (Phase 2). Arc type, role tags and voice actors: 1.6 preview stream (Dec 9,
  // 2026); Ellie's Survival role: project owner. Nitsa's Esper ability: Fandom.
  {
    id: 'nitsa', name: 'Nitsa', rarity: 'S', version: '1.6', element: 'psyche', roles: ['Damage'],
    arcType: 'Solid', faction: 'Bureau of Anomaly Control', unit: 'ETD-6', ability: 'Plastic Ego',
    voice: 'Madeline Dorroh',
    // Level 1 stats from the growth rule and her Level 80 screen (project owner, Dec 23, 2026).
    tags: ['Main DPS'], stats: stats(1300, 82, 74),
    banner: { name: 'Theory of Fluidity', from: 'Dec 23 (after update)', to: 'Jan 13, 05:59' },
  },
  {
    id: 'ellie', name: 'Ellie', rarity: 'S', version: '1.6', element: 'incantation', roles: ['Survival'],
    arcType: 'Condensate', faction: 'Puka Park', ability: null, betaAbility: 'Waltz of the Flowers', // project owner (Dec 23, 2026): she owns the park; neverness.gg's ETD-4 is wrong
    voice: 'Abigail Blythe', summons: 'Crimson Knight',
    tags: ['Instant Cycle', 'Healing', 'DMG Boost'], upcoming: true,
    stats: stats(1430, 74, 75), // neverness.gg's stats-by-level table (Dec 23, 2026)
    banner: { name: 'The Paradox of Puppetry', from: 'Jan 13 (after update)', to: 'Feb 3, 05:59' },
  },
  // A-rank
  {
    id: 'adler', name: 'Adler', rarity: 'A', version: '1.0', element: 'incantation', roles: ['Survival'],
    arcType: 'Condensate', faction: 'Eibon Antique Shop', ability: 'Ayatana',
    summons: 'Sunya',
    tags: ['Shield', 'DoT'], stats: stats(1180, 55, 82),
  },
  {
    id: 'aurelia', name: 'Aurelia', rarity: 'A', version: '1.0', element: 'psyche', roles: ['Damage'],
    arcType: 'Plasma', faction: 'Tamamochi Street Resident Association', ability: 'Nostalgia for Youth',
    tags: ['Main DPS'], stats: stats(980, 76, 60),
  },
  {
    id: 'edgar', name: 'Edgar', rarity: 'A', version: '1.0', element: 'cosmos', roles: ['Survival'],
    arcType: 'Liquid', faction: 'Eibon Antique Shop', ability: "Finnegan's Vigil",
    tags: ['Healing'], stats: stats(1350, 53, 68),
  },
  {
    id: 'haniel', name: 'Haniel', rarity: 'A', version: '1.0', element: 'psyche', roles: ['Buff'],
    arcType: 'Solid', faction: 'Sterry Express', ability: 'Amazing Grace',
    summons: 'Hootie',
    tags: ['DMG Boost'], stats: stats(1130, 62, 70),
  },
  {
    id: 'mint', name: 'Mint', rarity: 'A', version: '1.0', element: 'anima', roles: ['Damage'],
    arcType: 'Liquid', faction: 'Bureau of Anomaly Control', unit: 'CSU-2', ability: 'Nya-choo!',
    tags: ['Main DPS'], stats: stats(1000, 75, 60),
  },
  {
    id: 'skia', name: 'Skia', rarity: 'A', version: '1.0', element: 'lakshana', roles: ['Damage'],
    arcType: 'Gas', faction: 'Bureau of Anomaly Control', unit: 'ETD-4', ability: 'Faust',
    tags: ['Main DPS'], stats: stats(1100, 70, 55),
  },
];

export const CHARACTER_BY_ID = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));
