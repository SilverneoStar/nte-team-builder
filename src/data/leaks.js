// Datamined kit crumbs for unreleased Espers: names and numbers found in game
// files, shared by the community and passed on by the project owner. Not
// official, often unfinished, and likely to change; the site shows them only
// with beta info turned on, and leaves out the sharers' own guesses.
export const LEAKS = {
  ellie: {
    when: 'Nov 2026, 1.6 files',
    note: 'The reported changes come from a community recap instead, and aren’t confirmed yet.',
    groups: [
      // Community recap passed on by the project owner (Dec 30, 2026). Once
      // confirmed, move into awakenings.js and passives.js and drop this group.
      {
        title: 'Reported changes (Dec 30, not confirmed)',
        items: [
          'A1: DMG +15%, down from 20%.',
          'Resonance at 3 awakenings: String Stage’s DMG cap is 8,000% of Base ATK, down from 10,000%.',
          'Resonance at 6 awakenings: a value on the final hits of Intermezzo and her Ultimate drops from 1,200% to 800%.',
          'Team buffs without awakenings: Summon DMG +10% (the beta text said 25%), ATK +15% and Cycle Intensity +50.',
        ],
      },
      {
        title: 'Ultimate: Spotlight',
        items: [
          'Three tiers: Crit DMG +4/7/10%, ATK +12/15/18% and enemy Break speed +8/12/15%. The files don’t say what sets the tier.',
          'Instant and over-time healing, and a scene-change effect.',
        ],
      },
      {
        title: 'Audience mark',
        items: ['Lowers an enemy’s DEF by 8% for 15s. An enhanced version of the mark also exists.'],
      },
      {
        title: 'Attacks',
        items: [
          'Five-stage Basic Attack; the second stage branches, and the fifth lands up to 5 hits, 0.2s apart.',
          'An entry attack of 2 hits that pulls enemies in.',
          'A 2-hit skill, a 2-hit Ultimate, and separate spread damage.',
        ],
      },
    ],
  },
};
