// Beyond the Rails, the main endgame mode, for the Endgame page.
// Dates: the official notices (server time); Heartforge's start and every buff,
// enemy, HP and weakness (10% RES against the usual 30%): the community sheet's
// End Game tab, Dec 27, 2026.
const e = (stop, part, name, level, hp, weak, mental = false, icon = null) => ({
  stop,
  part,
  name,
  level,
  hp,
  weak,
  mental,
  icon,
});

// Newest last. enemies: stops 9 to 12; null when the line-up isn't on the site.
export const CIRCLES = [
  {
    id: 'heartforge',
    name: 'Heartforge Circle',
    dates: 'Dec 16 – Dec 31, 04:59 (server time)',
    from: '2026-12-16T05:00:00+08:00',
    until: '2026-12-31T05:00:00+08:00',
    buff: 'Chaos and Psyche DMG +30%, Mental DMG +15%.',
    buffEls: ['chaos', 'psyche'],
    enemies: null,
  },
  {
    id: 'muted',
    name: 'Muted Circle',
    dates: 'Dec 31, 05:00 – Jan 14, 04:59 (server time)',
    from: '2026-12-31T05:00:00+08:00',
    until: '2027-01-14T05:00:00+08:00',
    buffName: 'Final Silence',
    buffIcon: 'icons/rails/final-silence.webp',
    buff: 'The whole team ignores 25% of every RES, Mental included. Ultimate DMG +30%.',
    buffEls: [],
    // Stops 10 to 12 checked in game (project owner's screenshots, Dec 31, 2026):
    // levels and element weaknesses. HP and Mental are still the sheet's.
    enemies: [
      e(9, 1, 'Beat King', 80, 4586485, ['chaos', 'psyche'], true, 'icons/rails/beat-king.webp?v=2'),
      e(9, 2, 'Octowpus', 80, 4586485, ['incantation', 'psyche'], true),
      e(10, 1, 'Serenetti', 82, 4910264, ['incantation', 'chaos'], false, 'icons/rails/serenetti.webp?v=2'),
      e(10, 2, 'Black Tome', 82, 4910264, ['psyche', 'lakshana'], true, 'icons/rails/black-tome.webp?v=2'),
      e(11, 1, 'Mammon', 85, 5056070, ['anima', 'incantation'], false, 'icons/rails/mammon.webp?v=2'),
      e(11, 2, 'Debt Collector', 85, 5056070, ['chaos', 'psyche'], true, 'icons/rails/debt-collector.webp?v=2'),
      e(12, 1, 'Bopp', 90, 2730933, ['cosmos', 'incantation', 'psyche'], true, 'icons/rails/bopp.webp?v=2'),
      e(12, 2, 'Teehee Bear', 90, 3823304, ['incantation', 'psyche'], true, 'icons/rails/teehee-bear.webp?v=2'),
      e(12, 3, 'Nestbound Bird', 90, 4369491, ['chaos', 'psyche'], true, 'icons/rails/nestbound-bird.webp?v=2'),
    ],
    // Stop 12 has its own buff for each enemy, in order. Names, icons and text
    // checked in game (project owner's screenshots, Dec 31, 2026).
    finalBuffs: [
      {
        name: 'Shine in Sync',
        icon: 'icons/rails/shine-in-sync.webp',
        text: 'The team ignores 25% of every RES, Mental included. Triggering an Esper Cycle gives the characters involved DMG +20% for 12s; triggering it again restarts the time.',
      },
      { name: 'Chorus of Life', icon: 'icons/rails/chorus-of-life.webp', text: 'Chaos and Cosmos DMG +30%, summon DMG +15%.' },
      {
        name: 'Final Silence',
        icon: 'icons/rails/final-silence.webp',
        text: 'The team ignores 25% of every RES, Mental included. Ultimate DMG +30%.',
      },
    ],
    // A 3-Seal clear of stop 12, one team per enemy in order: a player's
    // in-game screen, used with permission (Dec 31, 2026). The reasons are this
    // site's own, from the enemies and buffs above.
    clearsBy: 'Mayonakarasu',
    clears: [
      {
        line: 'Inbound',
        team: ['nitsa', 'exe', 'sakiri', 'haniel'],
        time: '0:14',
        why: 'Nitsa with Exe gives Nova, which is Mental DMG. Nitsa, Haniel and Sakiri all hit a weakness, and each Esper Cycle feeds this enemy’s buff.',
      },
      {
        line: 'Midline',
        team: ['shinku', 'elyms', 'akane', 'iroi'],
        time: '0:17',
        why: 'None of them hits a weakness, but the buff gives Cosmos DMG +30%, which suits Shinku and Elyms. Saves your Psyche and Incantation Espers for the other two.',
      },
      {
        line: 'Outbound',
        team: ['zankou', 'daffodill', 'blackbird', 'linko'],
        time: '0:08',
        why: 'Daffodill and Blackbird hit both weaknesses and give Nova. Zankou adds Scorch, and Ultimates get DMG +30%.',
      },
    ],
    // Used with the maker's permission (project owner, Dec 31, 2026).
    videosBy: 'Mayonakarasu',
    videos: [
      ['Inbound', 'https://www.youtube.com/watch?v=yADds1RkLQE'],
      ['Midline', 'https://www.youtube.com/watch?v=8nqnxtx7nZ4'],
      ['Outbound', 'https://www.youtube.com/watch?v=2h4jTRcM-_E'],
    ],
  },
];

// Total enemy HP of each Circle so far: [name, total HP, HP of its toughest enemy].
export const CIRCLE_HP = [
  ['Prime', 4368049, 2240025],
  ['Uncharted', 3860778, 1930389],
  ['Howling', 3860778, 1930389],
  ['Gloaming', 3860778, 1930389],
  ['Blazing', 4441156, 2220578],
  ['Cresting', 4441156, 2220578],
  ['Waxing', 4667540, 2333770],
  ['Incandescent', 5848484, 2924249],
  ['Whisper', 6467090, 3233537],
  ['Starstream', 7141898, 3570949],
  ['Sunset', 10966209, 3655302],
  ['Lucent', 7441904, 4015208],
  ['Glinting', 8620888, 4310444],
  ['Frozen', 9860880, 4930440],
  ['Convergence', 10333256, 5166628],
  ['Heartforge', 10923728, 5461864],
  ['Muted', 10923728, 4369491],
];

/** The Circle running at a time, or the next one, or the last. */
export const circleAt = (now) => CIRCLES.find((c) => now < Date.parse(c.until)) ?? CIRCLES.at(-1);
