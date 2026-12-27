// 999 Nights: the tabletop side mode added in 1.2, with its own classes and
// gear. Builds: Challenge and Nightmare setups most guides share (Kaiden,
// FroGGy, GameWith, LDShop, Game8), with the community sheet's own setup as
// `alt`. Effects and Level 100 stats: Game8's item pages and NTEBuild. Route
// and special finds: the community sheet's 999 Nights tab. Dec 27, 2026; see
// SOURCES.md. text: null = effect not on the site yet.

export const NIGHTS_AREAS = ['Chocolate Volcano', 'Milk Ice Mountain', 'Amber Syrup Lake', 'Crimson Castle'];

export const NIGHTS_MODES = [
  {
    id: 'story',
    name: 'Story',
    text: 'Follow the quest marker and wear the highest-rated gear you find. If you’re under level, respawn enemies at a campfire. Beat the Crimson Castle dragon, leave 999 Nights, come back and pick “Challenge Difficulty”.',
  },
  {
    id: 'challenge',
    name: 'Challenge',
    text: 'Every campfire has to be lit again, in the same order. Level up to 100 on the way and collect the sets below. Beat the dragon again to open Nightmare.',
  },
  {
    id: 'nightmare',
    name: 'Nightmare',
    text: 'The campfires reset once more. This is where Mythic weapons and accessories (always Lv 100) drop best, and where Mystery Buttons are farmed for outfits.',
  },
];

export const FLAMES = [
  ['Crimson Flame', 'The basic burn. Weapons and sets turn it into one of the two below.'],
  ['White Lightflame', 'A burn that stacks, 10 by default. The strongest builds spread it over whole groups; Lightdance Twinblades removes the stack limit.'],
  ['Eclipseflame Mark', 'A mark that waits to be detonated for burst damage. Shinku sets it off when her Menacing Gaze ends.'],
];

// Armor sets: [class, 2 pieces, 4 pieces].
export const NIGHTS_SETS = {
  'Whiteflame Ballad': ['zero', 'Allies’ attacks ignore 3% of enemy DEF.', 'Applies White Lightflame in a large area every 3s, even off-field.'],
  'Nightfall Embers': ['zero', null, null],
  'Flame of Dawn': ['zero', 'Allies regain 3 Charge when they attack a target with Crimson Flame (once per second).', 'Allies regain 6 Charge instead.'],
  'Sunseeker Light': ['mint', 'Allies’ CRIT DMG +13.5%.', 'White Lightflame from allies spreads to nearby targets.'],
  'Night Hunt': ['mint', null, null],
  Fieldstalker: [
    'mint',
    'Allies’ critical hits have a 5% chance to put Hunter’s Mark on the target for 5s, up to 10 stacks. At 10 stacks, or when the target dies, it explodes for 80,000 + 30,000 per stack.',
    'The explosion adds 2 more stacks to everything it hits and deals 400% more DMG.',
  ],
  'Sunward Windrider': ['mint', 'Allies’ CRIT DMG +300% against targets with Crimson Flame.', 'CRIT DMG +600% instead.'],
  'Shared Emberdream': [
    'iroi',
    'Allies’ ATK +15%.',
    'The wearer’s Crimson Flame never runs out. Her Redirect Skill raises White Lightflame on everyone in range to the highest stack count there.',
  ],
  'Dragonflame Suite': ['iroi', 'Allies regain 1.5% HP when they attack a target with Crimson Flame (once per second).', 'Allies regain 3% HP instead.'],
  'Blessed Nightfall': ['shinku', 'Crimson Flame DMG taken −40%. While active: ATK +450% and DEF +250%.', 'Crimson Flame DMG taken −80%. While active: ATK +900% and DEF +500%.'],
  'Cloudbreak Dawn': ['shinku', 'Crimson Flame DMG taken −40%. While active: ATK +450% and DEF +250%.', 'Crimson Flame DMG taken −80%. While active: ATK +900% and DEF +500%.'],
  'Dragon and Dragonhunter': ['shinku', 'Crimson Flame DMG taken −40%. While active: DEF +400% and harder to interrupt.', 'Crimson Flame DMG taken −80%. While active: DEF +800% and harder to interrupt.'],
};

// Weapons: [class, rank, effect].
export const NIGHTS_WEAPONS = {
  'Morningstar Longsword': ['zero', 'Legendary', 'Turns the wearer’s Crimson Flame into White Lightflame, and allies’ White Lightflame ticks twice as often. Burns last 10s longer, and every attack has a 50% chance to burn.'],
  'Eclipseflame Longsword': ['zero', 'Mythic', 'Every attack has a 50% chance to leave an Eclipseflame Mark, which comes back after allies detonate it. Mark DMG grows 0.5% for good with each enemy the detonations defeat. When Crimson Flame ends, the target takes 300% DMG.'],
  'Sunsinge Twinblades': ['mint', 'Legendary', 'Turns the wearer’s Crimson Flame into White Lightflame. Each stack on a target raises the DMG it takes by 300%.'],
  'Lightdance Twinblades': ['mint', 'Mythic', 'Removes the limit on White Lightflame stacks. Turns the wearer’s Crimson Flame into White Lightflame, and each stack on a target raises the DMG it takes by 300%.'],
  'Flamecrown Codex': ['iroi', 'Legendary', 'Doubles the White Lightflame stacks allies apply. Burns on allies heal them, and her Ultimate sets allies and the target alight.'],
  'Dayrite Codex': ['iroi', 'Mythic', 'Doubles the White Lightflame stacks allies apply, and gives 1 more to every target in range that already has it. Burns on allies heal them, and her Ultimate sets allies and the target alight.'],
  'Heartbane Codex': ['iroi', 'Legendary', 'Turns her Crimson Flame into Eclipseflame Marks. Each Mark allies apply also gives ATK −30%, RES −20% or DEF −30%.'],
  'Radiant Sun': ['shinku', 'Legendary', null],
  Sunpiercer: ['shinku', 'Legendary', null],
  'Tempered Flame': ['shinku', 'Mythic', 'Dodging hits targets in range and leaves Eclipseflame Marks. In Menacing Gaze: Movement Speed +50% and 25% HP back every second; when it ends, every Mark detonates.'],
};

// Accessories: [rank, main stat, effect].
export const NIGHTS_ACCESSORIES = {
  'Fate Stone': ['Legendary', null, 'Counts as a missing set piece. With two of them, 2 + 2 armor gets both 4-piece bonuses.'],
  'Twin Necklace: Lumen': ['Legendary', 'CRIT DMG', 'When allies’ White Lightflame ends, the target gets an Eclipseflame Mark (once per second).'],
  'Twin Necklace: Umbra': ['Legendary', 'CRIT Rate', 'After allies detonate an Eclipseflame Mark, the target gets White Lightflame (once per second).'],
  'Tempering Stone': ['Epic', 'CRIT Rate', 'Allies deal 80% more DMG but have 80% less DEF.'],
  'Family Portrait': ['Epic', 'CRIT Rate', 'Allies’ DMG +20% for each ally at full HP and −20% for each fallen one. Only one works per team.'],
  'Secret Syrup': ['Epic', 'CRIT Rate', 'Hits splash nearby targets for 25% of the damage (every 0.25s).'],
  'Fuzzy Charm': ['Epic', 'CRIT DMG', 'The wearer’s Ultimate shields allies for 50% of their Max HP for 12s.'],
  'Cloudrider Charm': ['Epic', 'CRIT Rate', 'The wearer’s Stamina costs are halved. Only one works per team.'],
  'Swiftfeather Charm': ['Epic', 'CRIT DMG', 'Raises sprint speed.'],
  Cinderbone: ['Mythic', 'CRIT DMG', 'DEF +100% each time the wearer is hit, up to 700%, with a 50% chance to stun the attacker and strike everything nearby for 1,000% DMG (every 3s). The stun doesn’t work on bosses.'],
  Shadow: ['Mythic', 'CRIT DMG', 'Shinku only. Widens the reach of her Eclipseflame Marks with each perfect dodge.'],
  'Iron Will': [null, null, 'Movement Speed −60% and no dashing, but 20% of Max HP back every second.'],
};

export const CLASSES = { zero: 'Swordsman', mint: 'Barbarian', iroi: 'Mage', shinku: 'Dragon Knight' };

const b = (id, weapon, sets, accessories, why, alt = null) => ({ id, weapon, sets, accessories, why, alt });
// sets: [name, pieces].
export const NIGHTS_BUILDS = {
  challenge: [
    b('zero', 'Morningstar Longsword', [['Whiteflame Ballad', 4]], ['Family Portrait', 'Secret Syrup'], 'Burns everything around the team without being on the field.'),
    b('mint', 'Sunsinge Twinblades', [['Sunseeker Light', 4]], ['Secret Syrup', 'Tempering Stone'], 'Spreads the burn and multiplies its damage. Your main attacker.', 'The community sheet uses 4 Fieldstalker here.'),
    b('iroi', 'Flamecrown Codex', [['Shared Emberdream', 4]], ['Family Portrait', 'Tempering Stone'], 'Doubles and syncs the stacks, and heals.', 'The community sheet uses Heartbane Codex with both Twin Necklaces.'),
    b('shinku', 'Radiant Sun', [['Blessed Nightfall', 4]], ['Swiftfeather Charm', 'Cloudrider Charm'], 'Tanks, pulls enemies together and runs between groups.', 'The community sheet uses Sunpiercer with 2 Cloudbreak Dawn and 2 Blessed Nightfall.'),
  ],
  nightmare: [
    b('zero', 'Eclipseflame Longsword', [['Whiteflame Ballad', 2], ['Nightfall Embers', 2]], ['Fate Stone', 'Fate Stone'], 'Two Fate Stones complete both sets, so Zero applies both flames.'),
    b('mint', 'Lightdance Twinblades', [['Sunseeker Light', 2], ['Night Hunt', 2]], ['Fate Stone', 'Fate Stone'], 'No stack limit, and both flames spread.', 'The community sheet uses 2 Fieldstalker and 2 Sunseeker Light. Without Fate Stones: 4 Sunseeker Light and two Tempering Stones.'),
    b('iroi', 'Dayrite Codex', [['Shared Emberdream', 4]], ['Twin Necklace: Umbra', 'Twin Necklace: Lumen'], 'The two necklaces keep turning one flame into the other.'),
    b('shinku', 'Tempered Flame', [['Cloudbreak Dawn', 4]], ['Shadow', 'Shadow'], 'Perfect-dodge until the pack is dead: each dodge marks everything in reach.', 'Blessed Nightfall works the same, as do 2 pieces of each. To play hands-off, swap Shadow for Cinderbone.'),
  ],
};

// Main stats of Lv 100 Legendary armor, and what each sub stat is worth at Lv 100.
export const NIGHTS_ARMOR = [
  ['Body Armor', 'HP +455%'],
  ['Leg Armor', 'DEF +605.8%'],
  ['Pauldrons', 'Universal DMG +151.6%'],
  ['Boots', 'Universal DMG +151.6%'],
];
export const NIGHTS_SUBS = [
  ['CRIT Rate', '7.2%'],
  ['CRIT DMG', '49.5%'],
  ['ATK', '53.5%'],
  ['Universal DMG', '53.3%'],
  ['HP', '80%'],
  ['DEF', '106.5%'],
];

export const NIGHTS_TIPS = [
  'All the Nightmare gear above drops in Crimson Castle. The Tattered Silk Lane bonfire is a good loop: clear it, use Refresh Monsters, repeat.',
  'Fate Stones come from bosses and mini-bosses (the enemies with an HP bar at the top), at a low rate.',
  'Before a boss, stack White Lightflame on normal enemies, then use Iroi’s Redirect Skill next to the boss to copy the stacks over.',
];

// One-of-a-kind items worth locking or looking out for: [name, where, note].
export const NIGHTS_FINDS = [
  ['Lionheart Fuzzy’s Sword', 'Rex Fuzzendae side quest', 'One of a kind, so lock it.'],
  ['Pom-pom Yarn Ball', 'Keeper Fuzzies', 'A keepsake.'],
  ['Dusty Gear', 'Mysterious Fuzzy Merchant', 'Repairs the broken elevators.'],
  ['Fuzzy-Rolling Pin', 'Area bosses', 'A lucky drop.'],
  ['Chess Piece: Pawn', 'Fuzzy Village merchant', 'Bought.'],
  ['Chess Piece: King', 'Fuzzy Village merchant', 'Bought.'],
  ['Chess Piece: Knight', 'Fuzzy Club Arena', 'Appears by the “???” sheep after the first wave.'],
  ['Chess Piece: Rook', 'End of Milk Ice Mountain', 'In the chest after the boss.'],
  ['Chess Piece: Bishop', 'End of Crimson Castle', 'In the chest after the boss.'],
  ['Chess Piece: Queen', 'Red Haze Incursion special challenge', 'Dropped by the last enemy. A Mistlight Lantern helps against the Red Haze.'],
];
