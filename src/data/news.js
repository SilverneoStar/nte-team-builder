// What's New: the current and next game versions, from the official preview
// streams and recap images (Version 1.6 preview stream and recap, Dec 9, 2026)
// and the official Version 1.6 update notice (Dec 21, 2026), which wins where
// the two differ.
// Dates are as the official posts give them; UTC+8 unless marked server time.

// For the countdown on What's New. Update times aren't given, so these use
// 11:00 (UTC+8), when the update usually opens. `expected`: not announced yet.
export const MILESTONES = [
  { label: 'Version 1.6 and Phase 1', detail: 'Nitsa and Iroi’s boards', at: '2026-12-23T11:00:00+08:00' },
  { label: '1.6 Phase 2', detail: 'Ellie and Zankou’s boards', at: '2027-01-13T11:00:00+08:00' },
  { label: 'Version 2.0', detail: 'When 1.6’s boards end', at: '2027-02-03T06:00:00+08:00', expected: true },
];

export const VERSION = {
  id: '1.6',
  title: 'Crimson Vows and Final Bows',
  release: 'Dec 23, 2026',
  story: 'Main Episode: “A Carnival Night to Forget”',
  image: 'news/v16-story.webp',
};

// What to do first, from the official 1.6 update notice.
export const START = [
  ['Check your in-game mail', 'Annulith ×600 for the maintenance (300) and bug fixes (300), for accounts made before Dec 23, 06:00 (UTC+8).'],
  ['Main Episode', 'Opens after finishing “Meet Me in the Data Stream”.'],
  ['Inquisitor pilgrimage', 'Opens after finishing “A Carnival Night to Forget”.'],
  ['Nitsa’s Hangouts and Home Time', 'Open as you raise her Bond Level.'],
];

// Limited boards, in phases. `who` is the Esper id; `rerun` marks a returning Esper.
export const BOARDS = [
  {
    phase: 'Phase 1',
    featured: ['mint', 'edgar', 'adler'],
    from: 'Dec 23 (after update)',
    to: 'Jan 13, 05:59',
    boards: [
      { who: 'nitsa', name: 'Theory of Fluidity', image: 'news/board-nitsa.webp', perks: 'Flux Perks: Flights of Fancy glider (50 rolls), Phantom Flame livery (120), Indigo Moon outfit (200)' },
      { who: 'iroi', name: 'The Lifeline', image: 'news/board-iroi.webp', rerun: true, perks: 'Skin Perks at 50, 120 and 200 rolls' },
    ],
    arcs: [
      { arc: 'e8-q', program: 'Endgame Special', image: 'news/arc-endgame.webp' },
      { arc: 'the-wrong-gate', program: 'Dreamgate Special', image: 'news/arc-dreamgate.webp' },
    ],
  },
  {
    phase: 'Phase 2',
    from: 'Jan 13 (after update)',
    to: 'Feb 3, 05:59',
    boards: [
      { who: 'ellie', name: 'The Paradox of Puppetry', image: 'news/board-ellie.webp', perks: 'Skin Perks include the Iris Concerto outfit' },
      { who: 'zankou', name: 'Alluring Shadows', image: 'news/board-zankou.webp', rerun: true },
    ],
    arcs: [
      { arc: 'the-flower-theater', program: 'Bouquet Special', image: 'news/arc-bouquet.webp' },
      { arc: 'ravenous-blade', program: 'Spellbound Special', image: 'news/arc-spellbound.webp' },
    ],
  },
];

export const BOARD_NOTES = [
  'All Limited Boards share one S-class pity counter, Points Gift progress and Board Modification progress.',
  'Skin Perks progress is kept per board, and carries over between boards with the same name.',
  'Limited Arc Research Programs share their pulls and pity progress.',
];

export const EVENTS = [
  { name: 'Anomaly Rumble', image: 'news/ev-rumble.webp', when: 'Dec 23 (after update) – Feb 3, 05:59', text: 'Hethereau’s strongest Anomaly against its strongest Anomaly Hunter.' },
  { name: 'Shadows of the Past', image: 'news/ev-shadows.webp', when: 'Dec 23 (after update) – Feb 3, 05:59', text: 'Fragments of memory bring back stories of the past.' },
  { name: 'Stamina Recharge', image: 'news/ev-stamina.webp', when: 'Dec 28, 05:00 – Jan 11, 04:59 (server time)', text: 'Spend double City Stamina in some Hethereau Hobbies for double rewards.' },
  { name: 'Zero’s Companion – Pukaland Edition', image: 'news/ev-companion.webp', when: 'Dec 31, 05:00 – Feb 3, 05:59', text: 'Companion Quests raise your Companion Level for Annulith, Fons, Elite Hunter Guides and more.' },
  { name: 'Beyond the Rails: Muted Circle', image: 'news/ev-rails.webp', when: 'Dec 31, 05:00 – Jan 14, 04:59 (server time)', text: 'The next Beyond the Rails route.' },
  { name: 'Dvořák Super Cup', image: 'news/ev-dvorak.webp', when: 'Jan 13 (after update) – Feb 3, 05:59', text: 'Cycling courses sponsored by the Dvořák Family. Collect Dvořák Super Cup Coins along the way.' },
  { name: 'Pixel Surge', image: 'news/ev-pixel.webp', when: 'Jan 18, 05:00 – Jan 25, 04:59 (server time)', text: 'Character Pixels spent in Houdinii’s Magic Stage, Houdinii’s Schemes, Bubble Can Factory and Rabbit Hole give double rewards.' },
  { name: 'Teatime Treasure Hunt', image: 'news/ev-teatime.webp', when: 'Jan 21, 05:00 – Feb 3, 05:59', text: 'What’s hiding beneath the pastries?' },
  { name: 'Anomaly Pilgrimage: Inquisitor', when: 'Permanent', image: 'news/inquisitor.webp', text: 'The 1.4 story boss becomes a weekly boss, and its Arbiter form is the Heart and Feather stage of Hunter’s Crucible. It drops Ellie’s Smoldering Branches.' },
  { name: 'Circle Gifts', image: 'news/ev-circle.webp', when: 'Version 1.6', text: 'Sign in on 7 days for 10 Solid Dice in total.' },
  { name: 'Circle Bounty', when: 'Dec 23 – Feb 2, 23:59', text: 'This version’s Circle Bounty. Opens after the main quest “Relax Time”.' },
  { name: 'Camp & Roam Mystery Boxes', image: 'news/veh-offline.webp', when: 'Dec 23 (after update) – Feb 3', text: '15 boxes for Fons or Annulith, each costing more than the last. Inside: the OFFLINE RV, Miracle Float, 3 Starborn Trees, an avatar frame and a namecard.' },
];

// Redeem codes. official: announced by the game (WINTERGIFTNTE: the official
// holiday card, passed on by the project owner, Dec 24, 2026; MIRTH: @NTE_GL on X,
// passed on by the project owner, Dec 31, 2026); the others are from
// trackers that disagree, so the page says they're only worth a try. ends: when a
// code drops off the page.
export const CODES = {
  checked: 'Dec 31',
  list: [
    {
      code: 'MIRTH',
      official: true,
      ends: '2027-01-31T00:00:00+08:00',
      rewards: 'Annulith ×50, Fons ×20,000, Senior Hunter Guide ×3',
      note: 'New Year gift. Until Jan 31, 2027, 0:00 (UTC+8), so Jan 30 is the last full day.',
    },
    {
      code: 'WINTERGIFTNTE',
      official: true,
      ends: '2027-01-31T23:59:59+08:00',
      rewards: 'Annulith ×30, Senior Hunter Guide ×3, Fons ×50,000',
      note: 'Holiday gift from Mint. Until Jan 31, 2027, 23:59 (UTC+8).',
    },
    { code: 'COMEBACK', rewards: 'Fabricated Dice ×1', note: 'Worked on Dec 11; some trackers say it ended Dec 13.' },
    {
      code: 'NTEGIFT',
      rewards: 'Annulith ×50, Rising Hunter Guide ×5, Light Dye ×5',
      note: 'Works for some players and not others.',
    },
  ],
  ended: [
    ['CRAZYPUKALAND, RVRomance, FINALE1223', 'Dec 13, 23:59 (PST)'],
    ['CALLELYMS', 'Nov 30'],
  ],
};

export const OUTFITS = [
  { who: 'nitsa', image: 'news/outfits-nitsa.webp', items: [
    ['Stillwater Reverie', 'Mall: 2,680 Riftcrystals until Feb 3, then 3,280'],
    ['Snowfall’s Hush', 'Mall: 1,680 Riftcrystals until Feb 3, then 2,480'],
    ['Indigo Moon', 'Theory of Fluidity Skin Perks'],
    ['Tender Thoughts', 'Bond Level 10'],
  ] },
  { who: 'ellie', image: 'news/outfits-ellie.webp', items: [
    ['Iris Concerto', 'The Paradox of Puppetry Skin Perks'],
    ['Wild Rose', 'Mall'],
    ['Until Next Dream', 'Bond Level 10'],
  ] },
];

export const EXTRAS = [
  { title: 'Vehicles', items: [
    ['OFFLINE', 'An RV you can set up a camp around, with chairs, tables, grills and more. From Mystery Boxes; it starts the quest “Operation Tacotea”.', 'news/veh-offline.webp'],
    ['Miracle Float', 'A Pukaland parade float. From Mystery Boxes.', 'news/veh-float.webp'],
    ['Novus SW01 RS', 'A sports wagon, for 1,000,000 Fons.', 'news/veh-novus.webp'],
  ] },
  { title: 'Open world', items: [
    ['Starborn Tree', 'A festive tree that zaps nearby enemies. From Mystery Boxes.', 'news/world-tree.webp'],
    ['Character interactions', 'Nitsa plays chess at the table and Ellie takes the swing.', 'news/world-nitsa.webp'],
    ['Ellie’s open-world ability', 'Weaker open-world monsters go down in one hit, and when they drop upgrade materials they also drop bonus skill upgrade materials (Heterogeneous Units), up to a daily cap.'],
    ['Nitsa’s open-world ability', 'She swings between buildings using her twin tails.'],
  ] },
  { title: 'Improvements', items: [
    ['Roadside Assistance', 'A new kind of City Delivery job.'],
    ['Resource Tiers', 'Choose how much of the game to install, in the PC launcher.'],
    ['AMD FSR 4', 'Support for AMD FidelityFX Super Resolution 4.', 'news/imp-fsr.webp'],
    ['More team slots', 'Saved teams go from 6 to 15.', 'news/imp-teams.webp'],
    ['File Resource Manager', 'Delete the files of finished quests to shrink the install: Settings › Account, on PC, Android and iOS.', 'news/imp-files.webp'],
    ['Auction', 'Ellie joins “Going, Going, Gone!” as an auction assistant.', 'news/imp-auction.webp'],
    ['Item Conversion', 'Turn upgrade items into ones you need at set rates.', 'news/imp-convert.webp'],
    ['Minimap', 'A wider view, and an option to rotate it while driving or walking.', 'news/imp-minimap.webp'],
  ] },
];

// Shown as "in future updates" by the official recap; these are for 2.0 and later.
export const FUTURE = {
  title: 'Version 2.0 and beyond',
  locations: ['Halfport District', 'Harborfront Industrial Park', 'Deepbay Harbor', 'Wavecho District'],
  characters: ['Yao', 'Ailin', 'Maliya', 'Lisieux', 'Nemi', 'Nemo', 'Ria', 'Carmen', 'Nocti', 'Hevross'],
  // Official character previews ahead of 2.0, newest first (preview posters from
  // the project owner). Add the same Esper's rank and element to ANNOUNCED below.
  revealed: [
    {
      name: 'Yao',
      image: 'news/yao.webp',
      kicker: 'S-rank · Lakshana',
      text: 'The second Esper previewed for Version 2.0 (Dec 27). Her role, kit and board dates aren’t out yet, and details may change before release.',
    },
    {
      name: 'Nemo',
      image: 'news/nemo.webp',
      kicker: 'S-rank · Incantation',
      text: 'The first Esper previewed for Version 2.0 (Dec 26). Her role, kit and board dates aren’t out yet, and details may change before release.',
    },
  ],
  free: { name: 'Sinclair', full: 'Sinclair Dvořák', note: 'A free playable Esper.' },
  images: { characters: 'news/upcoming-characters.webp', sinclair: 'news/sinclair.webp', locations: 'news/locations.webp' },
};

// Espers announced without a kit or date yet, most without an element either (1.6 preview recap:
// "New characters will be introduced in future updates"; Version 2.x and
// later). Shown on the Espers page under "Unknown & upcoming", not in the
// roster, so they can't be picked for teams until they're out.
// Bump when the portraits change, so browsers don't keep the old images.
export const ANNOUNCED_ART_VERSION = 2;

export const ANNOUNCED = [
  // Officially previewed: rank and element known.
  { id: 'nemo', name: 'Nemo', rarity: 'S', element: 'incantation' },
  { id: 'yao', name: 'Yao', rarity: 'S', element: 'lakshana' },
  ...['Ailin', 'Maliya', 'Lisieux', 'Nemi', 'Ria', 'Carmen'].map((name) => ({ id: name.toLowerCase(), name })),
  { id: 'sinclair', name: 'Sinclair', full: 'Sinclair Dvořák', note: 'Free' },
  // Two more Espers seen in the 1.6 trailer, not named yet.
  // Seen in the 1.6 trailer; names from the project owner (Dec 10, 2026).
  { id: 'nocti', name: 'Nocti', full: 'Nocti (bat ears, black and pink hair)' },
  { id: 'hevross', name: 'Hevross', full: 'Hevross (silver hair)' },
];
