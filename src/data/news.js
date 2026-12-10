// What's New: the current and next game versions, from the official preview
// streams and recap images (Version 1.6 preview stream and recap, Dec 9, 2026).
// Dates are as the official posts give them; UTC+8 unless marked server time.
// Things the stream marked "for illustration purposes only" may still change.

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
  release: 'Dec 23, 2026 (after update)',
  story: 'Main Episode: “A Carnival Night to Forget”',
  image: 'news/v16-story.webp',
};

// Limited boards, in phases. `who` is the Esper id; `rerun` marks a returning Esper.
export const BOARDS = [
  {
    phase: 'Phase 1',
    from: 'Dec 23 (after update)',
    to: 'Jan 13, 05:59',
    boards: [
      { who: 'nitsa', name: 'Theory of Fluidity', image: 'news/board-nitsa.webp', perks: 'Flux Perks: Flights of Fancy glider (50 rolls), Phantom Flame livery (120), Indigo Moon outfit (200)' },
      { who: 'iroi', name: 'The Lifeline', image: 'news/board-iroi.webp', rerun: true },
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
  { name: 'Stamina Recharge', image: 'news/ev-stamina.webp', when: 'Dec 21, 05:00 – Jan 4, 04:59 (server time)', text: 'Spend double City Stamina in some Hethereau Hobbies for double rewards.' },
  { name: 'Zero’s Companion – Pukaland Edition', image: 'news/ev-companion.webp', when: 'Dec 31, 05:00 – Feb 3, 05:59', text: 'Companion Quests raise your Companion Level for Annulith, Fons, Senior Hunter Guides, Colorless Dye and Beetle Coins.' },
  { name: 'Beyond the Rails: Muted Circle', image: 'news/ev-rails.webp', when: 'Dec 31, 05:00 – Jan 14, 04:59 (server time)', text: 'The next Beyond the Rails route.' },
  { name: 'Dvořák Super Cup', image: 'news/ev-dvorak.webp', when: 'Jan 13 (after update) – Feb 3, 05:59', text: 'Cycling courses sponsored by the Dvořák Family. Collect Dvořák Super Cup Coins along the way.' },
  { name: 'Pixel Surge', image: 'news/ev-pixel.webp', when: 'Jan 18, 05:00 – Jan 25, 04:59 (server time)', text: 'Character Pixels spent in Houdinii’s Magic Stage, Houdinii’s Schemes, Bubble Can Factory and Rabbit Hole give double rewards.' },
  { name: 'Teatime Treasure Hunt', image: 'news/ev-teatime.webp', when: 'Jan 21, 05:00 – Feb 3, 05:59', text: 'What’s hiding beneath the pastries?' },
  { name: 'Anomaly Pilgrimage: Inquisitor', when: 'From 1.6', image: 'news/inquisitor.webp', text: 'The 1.4 story boss becomes a weekly boss, and its Arbiter form is the Heart and Feather stage of Hunter’s Crucible. It drops Ellie’s Smoldering Branches.' },
  { name: 'Circle Gifts', image: 'news/ev-circle.webp', when: '1.6', text: 'Seven-day sign-in with dice each day (3 on day 7).' },
];

// Redeem codes from the stream. Valid until Dec 13, 23:59 (PST).
export const CODES = {
  until: 'Dec 13, 23:59 (PST)',
  list: [
    { code: 'CRAZYPUKALAND', rewards: 'Annulith ×100, Rising Hunter Guide ×5, Light Dye ×5, Beetle Coin ×4,000' },
    { code: 'RVRomance', rewards: 'Annulith ×100, Senior Hunter Guide ×5, Colorless Dye ×5, Beetle Coin ×8,000' },
    { code: 'FINALE1223', rewards: 'Annulith ×100, Elite Hunter Guide ×2, Chaotic Dye ×2, Beetle Coin ×12,000' },
  ],
};

export const OUTFITS = [
  { who: 'nitsa', image: 'news/outfits-nitsa.webp', items: [
    ['Stillwater Reverie', 'Mall'],
    ['Snowfall’s Hush', 'Mall (from Dec 23)'],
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
    ['OFFLINE', 'An RV you can set up a camp around, with chairs, tables, grills and more. From Mystery Boxes.', 'news/veh-offline.webp'],
    ['Miracle Float', 'A Pukaland parade float. From Mystery Boxes.', 'news/veh-float.webp'],
    ['Novus SW01 RS', 'A sports wagon. Bought with Fons.', 'news/veh-novus.webp'],
  ] },
  { title: 'Open world', items: [
    ['Starborn Tree', 'A festive tree that zaps nearby enemies. From Mystery Boxes.', 'news/world-tree.webp'],
    ['Character interactions', 'Nitsa plays chess at the table and Ellie takes the swing.', 'news/world-nitsa.webp'],
    ['Ellie’s open-world ability', 'Weaker open-world monsters go down in one hit, and when they drop upgrade materials they also drop bonus skill upgrade materials (Heterogeneous Units), up to a daily cap.'],
    ['Nitsa’s open-world ability', 'She swings between buildings using her twin tails.'],
  ] },
  { title: 'Improvements', items: [
    ['AMD FSR 4', 'Support for AMD FidelityFX Super Resolution 4.', 'news/imp-fsr.webp'],
    ['More team slots', 'Saved teams go from 6 to 15.', 'news/imp-teams.webp'],
    ['File Resource Manager', 'Delete the files of finished quests in Settings to shrink the install.', 'news/imp-files.webp'],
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
  free: { name: 'Sinclair', full: 'Sinclair Dvořák', note: 'A free playable Esper.' },
  images: { characters: 'news/upcoming-characters.webp', sinclair: 'news/sinclair.webp', locations: 'news/locations.webp' },
};

// Espers announced without a kit, element or date yet (1.6 preview recap:
// "New characters will be introduced in future updates"; Version 2.x and
// later). Shown on the Espers page under "Unknown & upcoming", not in the
// roster, so they can't be picked for teams until they're out.
// Bump when the portraits change, so browsers don't keep the old images.
export const ANNOUNCED_ART_VERSION = 2;

export const ANNOUNCED = [
  ...['Yao', 'Ailin', 'Maliya', 'Lisieux', 'Nemi', 'Nemo', 'Ria', 'Carmen'].map((name) => ({ id: name.toLowerCase(), name })),
  { id: 'sinclair', name: 'Sinclair', full: 'Sinclair Dvořák', note: 'Free' },
  // Two more Espers seen in the 1.6 trailer, not named yet.
  // Seen in the 1.6 trailer; names from the project owner (Dec 10, 2026).
  { id: 'nocti', name: 'Nocti', full: 'Nocti (bat ears, black and pink hair)' },
  { id: 'hevross', name: 'Hevross', full: 'Hevross (silver hair)' },
];
