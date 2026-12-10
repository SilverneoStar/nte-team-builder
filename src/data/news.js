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
      { who: 'nitsa', name: 'Theory of Fluidity', perks: 'Flux Perks: Flights of Fancy glider (50 rolls), Phantom Flame livery (120), Indigo Moon outfit (200)' },
      { who: 'iroi', name: 'The Lifeline', rerun: true },
    ],
    arcs: [
      { arc: 'e8-q', program: 'Endgame Special' },
      { arc: 'the-wrong-gate', program: 'Dreamgate Special' },
    ],
  },
  {
    phase: 'Phase 2',
    from: 'Jan 13 (after update)',
    to: 'Feb 3, 05:59',
    boards: [
      { who: 'ellie', name: 'The Paradox of Puppetry', perks: 'Skin Perks include the Iris Concerto outfit' },
      { who: 'zankou', name: 'Alluring Shadows', rerun: true },
    ],
    arcs: [
      { arc: 'the-flower-theater', program: 'Bouquet Special' },
      { arc: 'ravenous-blade', program: 'Spellbound Special' },
    ],
  },
];

export const BOARD_NOTES = [
  'All Limited Boards share one S-class pity counter, Points Gift progress and Board Modification progress.',
  'Skin Perks progress is kept per board, and carries over between boards with the same name.',
  'Limited Arc Research Programs share their pulls and pity progress.',
];

export const EVENTS = [
  { name: 'Anomaly Rumble', when: 'Dec 23 (after update) – Feb 3, 05:59', text: 'Hethereau’s strongest Anomaly against its strongest Anomaly Hunter.' },
  { name: 'Shadows of the Past', when: 'Dec 23 (after update) – Feb 3, 05:59', text: 'Fragments of memory bring back stories of the past.' },
  { name: 'Stamina Recharge', when: 'Dec 21, 05:00 – Jan 4, 04:59 (server time)', text: 'Spend double City Stamina in some Hethereau Hobbies for double rewards.' },
  { name: 'Zero’s Companion – Pukaland Edition', when: 'Dec 31, 05:00 – Feb 3, 05:59', text: 'Companion Quests raise your Companion Level for Annulith, Fons, Senior Hunter Guides, Colorless Dye and Beetle Coins.' },
  { name: 'Beyond the Rails: Muted Circle', when: 'Dec 31, 05:00 – Jan 14, 04:59 (server time)', text: 'The next Beyond the Rails route.' },
  { name: 'Dvořák Super Cup', when: 'Jan 13 (after update) – Feb 3, 05:59', text: 'Cycling courses sponsored by the Dvořák Family; collect Dvořák Super Cup Coins along the way.' },
  { name: 'Pixel Surge', when: 'Jan 18, 05:00 – Jan 25, 04:59 (server time)', text: 'Character Pixels spent in Houdinii’s Magic Stage, Houdinii’s Schemes, Bubble Can Factory and Rabbit Hole give double rewards.' },
  { name: 'Teatime Treasure Hunt', when: 'Jan 21, 05:00 – Feb 3, 05:59', text: 'What’s hiding beneath the pastries?' },
  { name: 'Anomaly Pilgrimage: Inquisitor', when: 'From 1.6', image: 'news/inquisitor.webp', text: 'The Inquisitor, main boss of the 1.4 story, becomes a weekly Anomaly Pilgrimage boss. Its other form, the Arbiter, is the Heart and Feather stage of Hunter’s Crucible. A Tier IV Organism Anomaly born from the Witch-Hunt anomaly: it controls fire and grows stronger from people’s accusations. It drops Ellie’s Smoldering Branches.' },
  { name: 'Circle Gifts', when: '1.6', text: 'Seven-day sign-in with dice each day (3 on day 7).' },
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
  { who: 'nitsa', items: [
    ['Stillwater Reverie', 'Mall'],
    ['Snowfall’s Hush', 'Mall (from Dec 23)'],
    ['Indigo Moon', 'Theory of Fluidity Skin Perks'],
    ['Tender Thoughts', 'Bond Level 10'],
  ] },
  { who: 'ellie', items: [
    ['Iris Concerto', 'The Paradox of Puppetry Skin Perks'],
    ['Wild Rose', 'Mall'],
    ['Until Next Dream', 'Bond Level 10'],
  ] },
];

export const EXTRAS = [
  { title: 'Vehicles', items: [
    ['OFFLINE', 'An RV you can set up a camp around, with chairs, tables, grills and more. From Mystery Boxes.'],
    ['Miracle Float', 'A Pukaland parade float. From Mystery Boxes.'],
    ['Novus SW01 RS', 'A sports wagon. Bought with Fons.'],
  ] },
  { title: 'Open world', items: [
    ['Starborn Tree', 'A festive tree that zaps nearby enemies. From Mystery Boxes.'],
    ['Character interactions', 'Nitsa plays chess at the table; Ellie takes the swing.'],
    ['Ellie’s open-world ability', 'Weaker open-world monsters go down in one hit, and when they drop upgrade materials they also drop bonus skill upgrade materials (Heterogeneous Units), up to a daily cap.'],
    ['Nitsa’s open-world ability', 'She swings between buildings using her twin tails.'],
  ] },
  { title: 'Improvements', items: [
    ['AMD FSR 4', 'Support for AMD FidelityFX Super Resolution 4.'],
    ['More team slots', 'Saved teams go from 6 to 15.'],
    ['File Resource Manager', 'Delete the files of finished quests in Settings to shrink the install.'],
    ['Auction', 'Ellie joins “Going, Going, Gone!” as an auction assistant.'],
    ['Item Conversion', 'Turn upgrade items into ones you need at set rates.'],
    ['Minimap', 'A wider view, and an option to rotate it while driving or walking.'],
  ] },
];

// Shown as "in future updates" by the official recap; these are for 2.0 and later.
export const FUTURE = {
  title: 'Version 2.0 and beyond',
  locations: ['Halfport District', 'Harborfront Industrial Park', 'Deepbay Harbor', 'Wavecho District'],
  characters: ['Yao', 'Ailin', 'Maliya', 'Lisieux', 'Nemi', 'Nemo', 'Ria', 'Carmen', 'Nocti', 'Hevross'],
  free: { name: 'Sinclair', full: 'Sinclair Dvořák', note: 'A free playable Esper.' },
  images: { characters: 'news/upcoming-characters.webp', sinclair: 'news/sinclair.webp' },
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
