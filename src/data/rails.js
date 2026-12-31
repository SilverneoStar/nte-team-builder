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
    // The fewest teams that hit a weakness of every boss at stops 10 to 12.
    cover: [
      { els: ['incantation'], bosses: ['Serenetti', 'Mammon', 'Teehee Bear'], when: 'Stops 10 to 12' },
      { els: ['psyche', 'chaos'], bosses: ['Black Tome', 'Debt Collector', 'Nestbound Bird'], when: 'Stops 10 to 12' },
      { els: ['cosmos'], bosses: ['Bopp'], when: 'Stop 12 only' },
    ],
    // Teams to try: this site's own matching (Dec 31, 2026) of teams already in
    // presets.js to each boss's weaknesses, or to its buff. Not tested on these
    // bosses. Within a stop, teams of the same kind never share an Esper.
    picks: [
      {
        title: 'Stops 10 and 11',
        free: [
          { boss: 'Serenetti', team: ['baicang', 'daffodill', 'sakiri', 'adler'], why: 'Both weaknesses, plus Scorch. Adler shields.' },
          { boss: 'Black Tome', team: ['hathor', 'zero', 'haniel', 'jiuyuan'], why: 'Hathor is Lakshana, Haniel adds Stain.' },
          { boss: 'Mammon', team: ['mint', 'sakiri', 'zero', 'jiuyuan'], why: 'Anima and Incantation give Hexed.' },
          { boss: 'Debt Collector', team: ['aurelia', 'daffodill', 'haniel', 'fadia'], why: 'Psyche and Chaos give Nova. Fadia protects.' },
        ],
        one: [
          { boss: 'Serenetti', team: ['exe', 'daffodill', 'sakiri', 'haniel'], why: 'Exe carries, Sakiri and Haniel buff him.' },
          { boss: 'Black Tome', team: ['chaos', 'hathor', 'zero', 'jiuyuan'], why: 'Two Lakshana damage dealers with Remora.' },
          { boss: 'Mammon', team: ['linko', 'mint', 'sakiri', 'zero'], why: 'Same idea, with Linko’s Synced Strikes.' },
          { boss: 'Debt Collector', team: ['nitsa', 'daffodill', 'haniel', 'edgar'], why: 'Nitsa carries, Edgar keeps you alive.' },
        ],
        weakness: [
          { boss: 'Serenetti', team: ['zankou', 'lacrimosa', 'haniel', 'sakiri'], why: 'Zankou and Sakiri are Incantation, Lacrimosa is Chaos. Her damage over time feeds Zankou’s Scorch.' },
          { boss: 'Black Tome', team: ['akane', 'nitsa', 'blackbird', 'elyms'], why: 'Akane Rin is Lakshana, Nitsa and Blackbird are Psyche, and together they give Stain.' },
          { boss: 'Mammon', team: ['zankou', 'linko', 'lacrimosa', 'sakiri'], why: 'Zankou and Linko cover both weaknesses, and give Hexed together.' },
          { boss: 'Debt Collector', team: ['nitsa', 'daffodill', 'blackbird', 'iroi'], why: 'Hits both elements, and Daffodill keeps Nova going, which is Mental DMG.' },
        ],
        buff: [
          { boss: 'Any boss', team: ['blackbird', 'hotori', 'fadia', 'lacrimosa'], why: 'Blackbird, Hotori and Fadia lean on their Ultimates.' },
          { boss: 'Any boss', team: ['shinku', 'elyms', 'akane', 'iroi'], why: 'Shinku does her big damage inside her Ultimate, and Elyms’ Ultimate buffs the team.' },
        ],
      },
      {
        title: 'Stop 12',
        free: [
          { boss: 'Bopp', team: ['baicang', 'sakiri', 'adler', 'mint'], why: 'Baicang and Sakiri are Incantation. Mint stands in for Linko in Baicang’s usual Hexed team, which is our own idea.' },
          { boss: 'Teehee Bear', team: ['chiz', 'jiuyuan', 'hathor', 'zero'], why: 'Built on the Cosmos DMG +30%: Chiz carries with Charge.' },
          { boss: 'Nestbound Bird', team: ['aurelia', 'daffodill', 'haniel', 'fadia'], why: 'Psyche and Chaos give Nova. Fadia protects.' },
        ],
        one: [
          { boss: 'Bopp', team: ['linko', 'mint', 'sakiri', 'zero'], why: 'Linko and Mint give Hexed with Sakiri, and Zero is Cosmos.' },
          { boss: 'Teehee Bear', team: ['elyms', 'chiz', 'hathor', 'jiuyuan'], why: 'The same team with Elyms, a second Cosmos Esper.' },
          { boss: 'Nestbound Bird', team: ['nitsa', 'daffodill', 'haniel', 'edgar'], why: 'Nitsa carries and Edgar keeps the team alive.' },
        ],
        weakness: [
          { boss: 'Bopp', team: ['shinku', 'elyms', 'akane', 'iroi'], why: 'Shinku and Elyms hit its Cosmos weakness, which saves your Psyche and Incantation Espers.' },
          { boss: 'Teehee Bear', team: ['zankou', 'linko', 'lacrimosa', 'sakiri'], why: 'Zankou and Sakiri are Incantation, with Hexed and Scorch on top.' },
          { boss: 'Nestbound Bird', team: ['nitsa', 'daffodill', 'blackbird', 'haniel'], why: 'All four hit a weakness, and Nova adds Mental DMG. No healer.' },
        ],
        buff: [
          { boss: 'Bopp', team: ['shinku', 'akane', 'zero', 'iroi'], why: 'Zero fills the Esper Cycle by himself, so the DMG +20% keeps coming back.' },
          { boss: 'Teehee Bear', team: ['exe', 'daffodill', 'sakiri', 'haniel'], why: 'Exe and Daffodill are Chaos (+30%), and Exe’s Echoes are summons (+15%).' },
          { boss: 'Nestbound Bird', team: ['blackbird', 'hotori', 'fadia', 'lacrimosa'], why: 'Three Espers who lean on their Ultimates (+30%), and it hits both weaknesses too.' },
        ],
      },
    ],
    // A 3-Seal clear of stop 12, one team per enemy in order: a player's
    // in-game screen, used with permission (Dec 31, 2026). The reasons are this
    // site's own, from the enemies and buffs above.
    clears: [
      {
        by: 'SilverStarneo',
        note: 'The project owner’s own run, all 36 Seals. Haniel was only Lv 70.',
        teams: [
          { line: 'Inbound', team: ['nitsa', 'lacrimosa', 'haniel', 'sakiri'], time: '1:10', why: 'Nitsa and Lacrimosa give Nova, which is Mental DMG, and Nitsa, Haniel and Sakiri all hit a weakness.' },
          { line: 'Midline', team: ['shinku', 'elyms', 'hathor', 'iroi'], time: '1:19', why: 'Built on the Cosmos DMG +30%. Hathor does Akane Rin’s job here: Remora for Shinku’s Charge.' },
          { line: 'Outbound', team: ['zankou', 'daffodill', 'blackbird', 'exe'], time: '1:14', why: 'Exe, Daffodill and Blackbird hit both weaknesses and give Nova, and Zankou adds Scorch.' },
        ],
      },
      {
        by: 'Mayonakarasu',
        note: 'Shared with permission. We don’t know their awakenings or Arcs, so don’t expect the same times. The videos are slower runs with the same teams.',
        teams: [
          {
            line: 'Inbound',
            team: ['nitsa', 'exe', 'sakiri', 'haniel'],
            time: '0:14',
            play: 'In the video (0:23): Sakiri’s and Haniel’s Ultimates, then Exe and Nitsa take turns. Nitsa enters Hyperempathy, lands all three strikes and ends with her Ultimate at five stacks of each kind.',
            why: 'Nitsa with Exe gives Nova, which is Mental DMG. Nitsa, Haniel and Sakiri all hit a weakness, and each Esper Cycle feeds this enemy’s buff.',
          },
          {
            line: 'Midline',
            team: ['shinku', 'elyms', 'akane', 'iroi'],
            time: '0:17',
            play: 'In the video (0:33): Shinku fills Defiant Spirit first. Then Iroi’s, Elyms’s and Akane Rin’s Ultimates, and Shinku’s last: stronger Redirects, then her Ultimate again.',
            why: 'None of them hits a weakness, but the buff gives Cosmos DMG +30%, which suits Shinku and Elyms. Saves your Psyche and Incantation Espers for the other two.',
          },
          {
            line: 'Outbound',
            team: ['zankou', 'daffodill', 'blackbird', 'linko'],
            time: '0:08',
            play: 'In the video (0:32): Daffodill’s and Linko’s Ultimates, then Blackbird’s witch form. Zankou and Daffodill fill the gaps, and Zankou’s Ultimate ends it.',
            why: 'Daffodill and Blackbird hit both weaknesses and give Nova. Zankou adds Scorch, and Ultimates get DMG +30%.',
          },
        ],
      },
      {
        by: 'a community player',
        note: 'Passed on by the project owner. Awakenings and Arcs not shown.',
        teams: [
          { line: 'Inbound', team: ['zankou', 'daffodill', 'sakiri', 'linko'], time: '0:25', why: 'Zankou and Sakiri hit Incantation, Linko gives Hexed and Daffodill Scorch.' },
          { line: 'Midline', team: ['akane', 'elyms', 'iroi', 'fadia'], time: '1:02', why: 'Akane Rin leads, Elyms uses the Cosmos buff and Fadia adds Stain.' },
          { line: 'Outbound', team: ['nitsa', 'lacrimosa', 'haniel', 'blackbird'], time: '0:43', why: 'All four hit a weakness, and Nova adds Mental DMG.' },
        ],
      },
      {
        by: 'a community player',
        note: 'Passed on by the project owner. Awakenings and Arcs not shown.',
        teams: [
          { line: 'Inbound', team: ['shinku', 'akane', 'elyms', 'iroi'], time: '0:25', why: 'Shinku and Elyms hit its Cosmos weakness.' },
          { line: 'Midline', team: ['blackbird', 'daffodill', 'fadia', 'sakiri'], time: '0:55', why: 'Blackbird is the only limited Esper. Daffodill uses the Chaos DMG +30%.' },
          { line: 'Outbound', team: ['zankou', 'lacrimosa', 'haniel', 'nitsa'], time: '0:59', why: 'Nitsa and Lacrimosa give Nova, Zankou adds Scorch.' },
        ],
      },
      {
        by: 'a community player',
        note: 'Passed on by the project owner. Awakenings and Arcs not shown.',
        teams: [
          { line: 'Inbound', team: ['nanally', 'adler', 'zero', 'linko'], time: '0:50', why: 'Nanally carries with Linko’s Synced Strikes. Adler is A-rank and Zero is free.' },
          { line: 'Midline', team: ['shinku', 'iroi', 'elyms', 'hathor'], time: '0:34', why: 'Built on the Cosmos DMG +30%, with Hathor for Remora.' },
          { line: 'Outbound', team: ['blackbird', 'zankou', 'lacrimosa', 'sakiri'], time: '0:45', why: 'Blackbird and Lacrimosa hit both weaknesses, with Discord.' },
        ],
      },
      {
        by: 'a community player',
        note: 'Passed on by the project owner. Awakenings and Arcs not shown.',
        teams: [
          { line: 'Inbound', team: ['zankou', 'lacrimosa', 'sakiri', 'linko'], time: '0:34', why: 'Hexed and Scorch together, with two Incantation Espers.' },
          { line: 'Midline', team: ['shinku', 'akane', 'elyms', 'iroi'], time: '1:03', why: 'Built on the Cosmos DMG +30%.' },
          { line: 'Outbound', team: ['blackbird', 'daffodill', 'haniel', 'nitsa'], time: '0:55', why: 'All four hit a weakness. Daffodill keeps Nova going.' },
        ],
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
