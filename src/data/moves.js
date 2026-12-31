// What each button does in numbers, for the damage sim. Sources: SOURCES.md.
//
// moves: [id, button, what it does, % of ATK at skill Lv. 10 (all hits), kind,
//   uses in the default combo, { mental, group, unit }]
//   mental: the part of the hit that is Mental DMG, also % of ATK (skips DEF).
// kind picks the DMG Bonus that raises it. always: passives that stay on in a fight.
// stacks: RES the moves ignore per stack; el and me: the rows that count the stacks.
// after: buffs the listed moves get when `from` is in the combo (max: how many add up).
// three, six: what this Esper gains from having any 3, or all 6, awakenings.
// with: more from the same source while another awakening is picked too.
// awakenings: what each one adds to this Esper's own damage. dmg, atk, critRate, critDmg
//   and resCut count for everything; resBy: RES lowered by using a row, up to 12; on: DMG Bonus for one move; crit: CRIT Rate for one
//   move; times: a bigger % of ATK for one move, by this much.
const B = 'basic';
const R = 'redirect';
const U = 'ultimate';
const S = 'support';
const F = 'followup';

export const KIND_LABEL = { basic: 'Basic Attack', redirect: 'Redirect Skill', ultimate: 'Ultimate', support: 'Support Skill', followup: 'Follow-up Attack' };

export const MOVES = {
  nitsa: {
    always: { atk: 7.5 },
    note: 'Her full loop as the main damage: fill to 100, Hyperempathy, three strikes, the burst, then her Ultimate.',
    moves: [
      ['re', 'Redirect', 'Gives 30 Scattered Thoughts', 598.8, R, 2],
      ['ba', 'Attack ×5', 'Gives about 40 more', 906.4, B, 1, { mental: 414.1 }],
      ['hy', 'Redirect at 100', 'Enters Hyperempathy', 195.6, R, 1, { mental: 169.9 }],
      ['dm', 'Redirect ×3', 'Three strikes, the last one heavy', 890.6, R, 1, { mental: 846.2 }],
      ['ch', 'Hold Attack', 'Spends Condensed Emotion on a burst', 167.9, R, 1, { mental: 105.2 }],
      ['fr', 'Teammate’s skill', 'Her hit from off the field, instead of Hold Attack', 628.1, R, 0],
      ['ult', 'Ultimate', 'Heavy Psyche hits', 816.4, U, 1],
      // Mental: the game's skill screen in gateoo's guide says 432.84% per stack
      // at Lv. 11, where the Ultimate is 73.4% ×6 + 441.1%; scaled to Lv. 10.
      // Psyche: that row is off screen, so measured next to the Ultimate's last
      // hit in two runs, 554.7% (gateoo, 3 stacks) and 554.1% (Mayonakarasu, 5).
      ['rr', 'Ultimate, each Renewed Resolve', 'Extra Mental hit; Hold Attack gives up to 3', 0, U, 3, { mental: 400.8 }],
      ['rs', 'Ultimate, each Reforged Self', 'Extra Psyche hit; teammates’ skills give up to 3', 554.4, U, 0],
      ['su', 'Cycle swap', 'Pulls the enemy in and kicks', 399.8, S, 0],
    ],
    awakenings: { A1: { resBy: { me: ['ch', 12], el: ['fr', 4] } }, A2: { critRate: 12 }, A3: {}, A4: { dmg: 20 }, A5: {}, A6: { atk: 20 } },
    stacks: { moves: ['ult', 'rr', 'rs'], el: 'rs', me: 'rr', per: 4, max: 5 },
    after: [
      { from: 'ch', moves: ['ch', 'ult', 'rr', 'rs'], atk: 7.5, critDmg: 10, mental: 12 },
      { from: 'fr', moves: ['ult', 'rs'], element: 8, max: 3 },
    ],
    three: { times: { ult: 40, rr: 40, rs: 40 } },
    missing: 'Counted for you: the RES her stacks ignore on the Ultimate (4% each, up to 20%), Hold Attack’s buffs with three Condensed Emotion, the Psyche DMG from teammates’ skills, and the +40% on her Ultimate and its stacks once you pick 3 or more awakenings. Not counted: A3, her two extra hits after an Esper Cycle, Nova and the 6-awakening Crit DMG. Each Ultimate can spend 5 stacks of each kind at most.',
  },
  exe: {
    always: { dmg: 10 },
    note: 'One Ultimate window with two Redirects.',
    moves: [
      ['su', 'Cycle swap', 'Nova takes his Rating to SS', 399.8, S, 1],
      ['re', 'Redirect', 'Spends Frames on Digital Echoes', 581.7, R, 2],
      ['ult', 'Ultimate', '15 seconds of more Echoes', 1164.4, U, 1],
      ['ba', 'Attack ×5', 'Builds Frames', 833.6, B, 2],
      ['ec', 'Digital Echo', 'Each Echo hits once', 155.1, B, 25],
    ],
    awakenings: { A1: { dmg: 20 }, A2: { atk: 20 }, A3: { resCut: 15 }, A4: { dmg: 10, on: { ec: 30 } }, A5: {}, A6: {} },
    three: { with: { A2: { atk: 10 } } },
    missing: 'Echoes cost 10 Frames each. The most each button can make: Redirect 5 (10 during his Ultimate), Ultimate 10, Cycle swap or a counter 1 (3 during his Ultimate), the 5th Attack 1. Change the Echo number to what you manage. A2 is counted at SS, or at SSS with 3 or more awakenings, when his Rating stops dropping.',
  },
  akane: {
    note: 'Her Ultimate window: mark the enemy, fill String Energy twice, end with the second Ultimate.',
    moves: [
      ['ult', 'Ultimate', 'First hit; ATK +20% for 20 seconds', 1295, U, 1],
      ['re', 'Redirect, tap', 'Marks one enemy with Overtone', 719.6, R, 1],
      // 1,166% for the four hits, ×1.4 on a target with Overtone.
      ['ba', 'Attack ×4 on the marked enemy', 'Gives 10 String Energy; the 4th hit is the big one', 1632.4, B, 5],
      ['sr', 'Redirect at 30 String Energy', 'Synced Resonance: her biggest hit', 2248.9, R, 2],
      ['u2', 'Ultimate again', 'After 4 seconds: the second, bigger hit', 1835.1, U, 1],
      // 150%, +20% for each second of Remora left: usually 2.
      ['rm', 'Remora refreshed', 'By her passive, every 3 seconds once your team starts Remora', 210, R, 0],
      ['su', 'Cycle swap', 'Gives 4 String Energy', 399.8, S, 0],
    ],
    after: [{ from: 'ult', moves: ['re', 'ba', 'sr', 'u2', 'rm'], atk: 20 }],
    awakenings: {
      A1: {},
      A2: { resCut: 12 },
      A3: { extra: { re: 1000 } },
      A4: { after: [{ from: 'sr', moves: ['ba', 'u2', 'rm'], critDmg: 30 }] },
      // 64% instead of 40% on the marked enemy.
      A5: { times: { ba: 17.143 } },
      A6: { defCut: 16 },
    },
    three: { extra: { sr: 800, u2: 1000 } },
    six: { after: [{ from: 'sr', moves: ['ba', 'sr', 'u2', 'rm'], critDmg: 64 }] },
    missing: 'This is the tapped Redirect against one enemy. Held, her big hit is 2,024% and hits everyone in the field. With 3 awakenings she starts with full String Energy, so add one more big Redirect; with all 6, another. Pick Stain if Blackbird or Haniel gives it.',
  },
  elyms: {
    always: { critDmg: 10 },
    note: 'The quick support visit against one enemy: two Redirects, her Ultimate at Medium Connection, then swap out.',
    moves: [
      ['re', 'Redirect', 'Gives 100 Cycle Energy', 340.2, R, 1],
      ['ie', 'Redirect again', 'Connection goes to Medium', 199.6, R, 1],
      ['ult', 'Ultimate at Medium', 'Team ATK buff', 1349.3, U, 1],
      ['fo', 'Off-field hit, Medium', 'Six in all, one every 3 seconds, while she’s swapped out', 360, F, 6],
      ['cr', 'Attack ×3 at Medium', 'Unlocks the last Redirect', 284.6, B, 0],
      ['go', 'Last Redirect', 'Connection goes to Strong; counted with 1 Optical Illusion', 510.6, R, 0],
      ['us', 'Ultimate at Strong', 'Instead of the one at Medium', 1799, U, 0],
      ['fs', 'Off-field hit, Strong', 'Instead of the ones at Medium', 480, F, 0],
      ['su', 'Cycle swap', 'Connection goes to Medium', 399.8, S, 0],
    ],
    after: [
      { from: 'ult', moves: ['fo'], atk: 20, dmg: 10 },
      { from: 'us', moves: ['fs'], atk: 20, dmg: 10 },
    ],
    awakenings: {
      A1: { after: [{ from: 'go', moves: ['us', 'fs'], critDmg: 10 }] },
      A2: { times: { ult: 30, us: 30 } },
      A3: {
        times: { go: 150 },
        with: {
          A1: { after: [{ from: 'go', moves: ['us', 'fs'], critDmg: 30 }] },
          A6: { after: [{ from: 'go', moves: ['fs'], dmg: 75 }] },
        },
      },
      A4: { critDmg: 20 },
      A5: { times: { re: 100 } },
      A6: { after: [{ from: 'go', moves: ['fs'], dmg: 25 }] },
    },
    six: { resCut: 12 },
    missing: 'Her own damage only: what she adds to your main Esper (team ATK, Cosmos DMG from Charge, CRIT DMG) goes under Teammates’ buffs on their page. For the longer version, count Attack ×3, the last Redirect and the two Strong rows, and set the Medium Ultimate and its off-field hits to 0. Her passive’s Cosmos DMG, the DEF ignored by A2 and the extra hit at 6 awakenings aren’t counted.',
  },
  jiuyuan: {
    note: 'As the main damage: bind, fire six bullets, then the Ultimate.',
    moves: [
      ['re', 'Redirect', 'Pulls enemies in and binds them', 600.3, R, 1],
      ['ba', 'Attack ×5', 'Gives bullets, the 5th hit binds', 520.9, B, 1],
      ['ho', 'Hold Attack', 'The shot', 159.9, B, 1],
      ['bu', 'Rose Pact Bullet', 'Each bullet fired with it', 66.6, B, 6],
      ['pa', 'Bind goes off', 'Each time a bind is set off', 199.9, R, 2],
      ['ult', 'Ultimate', 'Dashes, explodes, sets off every bind', 1199.3, U, 1],
      ['su', 'Cycle swap', 'A curving bullet', 399.8, S, 0],
    ],
    awakenings: { A1: { atk: 5 }, A4: { times: { pa: 50 } }, A5: { dmg: 8 } },
    missing: 'The bind’s own damage over time (30% of ATK a second) and A2, A3 and A6 aren’t counted.',
  },
  linko: {
    note: 'One visit with a strike from Xiaozhen, then her Ultimate.',
    moves: [
      ['re', 'Redirect', 'Several hits, then a Synced Strike', 200, R, 1],
      ['xz', 'Xiaozhen’s strike', 'When he does the strike', 399.7, S, 1],
      ['ss', 'Linko’s own strike', 'When she’s the one you picked', 999.5, S, 0],
      ['ult', 'Ultimate', 'Links your team, ends in a big burst', 2307.4, U, 1],
      ['ba', 'Attack ×5', 'The full combo', 689.9, B, 1],
      ['su', 'Cycle swap', 'Xiaozhen hits an area', 399.8, S, 0],
    ],
    awakenings: { A2: { extra: { ult: 441 } } },
    missing: 'Your teammates’ own Synced Strikes aren’t counted here: they’re most of what she brings.',
  },
  zero: {
    note: 'The usual quick visit: two buttons and out.',
    moves: [
      ['su', 'Cycle swap', 'Two area hits', 399.8, S, 1],
      ['ult', 'Ultimate', 'The sword sweep', 999.5, U, 1],
      ['re', 'Redirect', 'Fills the Cycle by itself', 599.8, R, 1],
      ['ba', 'Attack ×5', 'The full combo', 674.8, B, 0],
    ],
    always: { on: { ult: 25 } },
    awakenings: { A3: { crit: { ult: 50 } }, A4: { on: { ult: 25 } }, A5: { atk: 10 } },
    missing: 'Extra damage against enemies below Zero’s level (Redirect and A1, A6) isn’t counted. A4 is counted at its most.',
  },
  iroi: {
    note: 'Her support visit. Raise the last two to try her as the main damage.',
    moves: [
      ['re', 'Redirect', 'Tap: heals, buffs ATK, three lambs attack', 800.4, R, 1],
      ['ult', 'Ultimate', 'Dream gates; the first big hit', 599.7, U, 1],
      ['su', 'Cycle swap', 'Heals everyone', 399.8, S, 1],
      ['ba', 'Attack ×5', 'Builds Imagination', 707.2, B, 0],
      ['ho', 'Hold Attack', 'With Imagination: a long barrage', 1659, B, 0],
    ],
    awakenings: {},
    missing: 'Her held Redirect and the Ultimate’s damage over time aren’t counted. Her ATK buff isn’t either: add it under Teammates’ buffs.',
  },
};

export const ENEMIES = {
  crucible: { label: 'Hunter’s Crucible', res: 20 },
  weak: { label: 'Hunter’s Crucible, weak to them', res: 16 },
  rails: { label: 'Beyond the Rails, last stop', res: 30, level: 90 },
  railsWeak: { label: 'Beyond the Rails, last stop, weak to them', res: 10, level: 90 },
};
