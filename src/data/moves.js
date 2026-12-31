// What each button does in numbers, for the damage sim. Sources: SOURCES.md.
//
// moves: [id, button, what it does, % of ATK at skill Lv. 10 (all hits), kind,
//   uses in the default combo, { mental, group, unit }]
//   mental: the part of the hit that is Mental DMG, also % of ATK (skips DEF).
//   by: 'def' or 'hp' when the % is of DEF or Max HP instead of ATK. flat: a fixed amount of
//   damage instead of a %, `from` what (Chiz's Grain).
//   neutral: another element than the Esper's own, so their element DMG doesn't raise it.
// kind picks the DMG Bonus that raises it. always: passives that stay on in a fight.
// stacks: RES the moves ignore per stack; el and me: the rows that count the stacks.
// after: buffs the listed moves get when `from` is in the combo (max: how many add up).
// defOn: DEF ignored by one move. fixedCrit (on a move): its CRIT Rate, whatever yours is.
// special: a buff that multiplies on its own instead of adding to DMG% (Warrant, Zankou's Hunt):
//   a number for every move, or a % for each move; what one Esper has adds up first.
// Any 3 awakenings also give Basic Attack, Redirect and Ultimate +1 skill level (LEVEL_UP),
//   so moves of those kinds and follow-ups grow; fixed: moves that don't (passives, say).
//   flatLevel: this Esper's 3 awakenings give no skill level.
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
// Damage from passives and damage over time: no DMG Bonus for one kind of move raises it.
const X = 'other';

export const KIND_LABEL = { basic: 'Basic Attack', redirect: 'Redirect Skill', ultimate: 'Ultimate', support: 'Support Skill', followup: 'Follow-up Attack' };

// One skill level in %: 432.84 / 400.78 and 215.9 / 200 from Lv. 10 to 11.
export const LEVEL_UP = 8;

export const MOVES = {
  nitsa: {
    always: { atk: 7.5 },
    fixed: ['dc'],
    note: 'Her full loop as the main damage: fill to 100, Hyperempathy, three strikes, the burst, then her Ultimate.',
    moves: [
      ['re', 'Redirect', 'Gives 30 Scattered Thoughts', 598.8, R, 2],
      ['ba', 'Attack ×5', 'Gives about 40 more', 906.4, B, 1, { mental: 414.1 }],
      ['hy', 'Redirect at 100', 'Enters Hyperempathy', 195.6, R, 1, { mental: 169.9 }],
      ['dm', 'Redirect ×3', 'Three strikes, the last one heavy', 890.6, R, 1, { mental: 846.2 }],
      ['ch', 'Hold Attack', 'Spends Condensed Emotion on a burst', 167.9, R, 1, { mental: 105.2 }],
      // Per stack spent: from Reinx's sheet (428.69% at Lv. 10, 462.98% at Lv. 11).
      ['ce', 'Hold Attack, each Condensed Emotion', 'The big Mental part of the burst, up to 3', 0, R, 3, { mental: 428.7 }],
      ['fr', 'Teammate’s skill', 'Her hit from off the field, instead of Hold Attack', 628.1, R, 0],
      ['ult', 'Ultimate', 'Heavy Psyche hits', 816.4, U, 1],
      // Mental: the game's skill screen in gateoo's guide says 432.84% per stack
      // at Lv. 11, where the Ultimate is 73.4% ×6 + 441.1%; scaled to Lv. 10.
      // Psyche: that row is off screen, so measured next to the Ultimate's last
      // hit in two runs, 554.7% (gateoo, 3 stacks) and 554.1% (Mayonakarasu, 5).
      ['rr', 'Ultimate, each Renewed Resolve', 'Extra Mental hit; Hold Attack gives up to 3', 0, U, 3, { mental: 400.8 }],
      ['rs', 'Ultimate, each Reforged Self', 'Extra Psyche hit; teammates’ skills give up to 3', 554.4, U, 0],
      // Discovered Check: 600% ×2, counted as Redirect Skill DMG.
      ['dc', 'A Cycle swap that starts Nova or Stain', 'Two extra Mental hits, once every 18 seconds', 0, R, 1, { mental: 1200 }],
      ['su', 'Cycle swap', 'Pulls the enemy in and kicks', 399.8, S, 0],
    ],
    // A3: +50%, and one more hit of 36% against a single enemy.
    awakenings: { A1: { resBy: { me: ['ch', 12], el: ['fr', 4] } }, A2: { critRate: 12 }, A3: { times: { ce: 86, fr: 86 } }, A4: { dmg: 20 }, A5: {}, A6: { atk: 20 } },
    stacks: { moves: ['ult', 'rr', 'rs'], el: 'rs', me: 'rr', per: 4, max: 5 },
    after: [
      { from: 'ch', moves: ['ch', 'ce', 'ult', 'rr', 'rs'], atk: 7.5, critDmg: 10, mental: 12 },
      { from: 'fr', moves: ['ult', 'rs'], element: 8, max: 3 },
      { from: 'dc', moves: ['re', 'ba', 'hy', 'dm', 'ch', 'ce', 'fr', 'ult', 'rr', 'rs', 'dc', 'su'], element: 20, mental: 20 },
    ],
    three: { times: { ult: 40, rr: 40, rs: 40 } },
    six: { critDmg: 50 },
    missing: 'Counted for you: the RES her stacks ignore on the Ultimate (4% each, up to 20%), Hold Attack’s buffs with three Condensed Emotion, the Psyche DMG from teammates’ skills, and Psyche and Mental DMG +20% from her first passive at both stacks, while a Cycle swap starts Nova or Stain. With 3 or more awakenings: +40% on her Ultimate and its stacks. With all 6: Crit DMG +50%, for 5 stacks spent. Not counted: Nova and the hit it leaves behind. Spend 3 Condensed Emotion on Hold Attack or on teammates’ skills, not both. Each Ultimate can spend 5 stacks of each kind at most.',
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
    // Ω Rating.
    six: { with: { A2: { atk: 50 } } },
    missing: 'Echoes cost 10 Frames each. The most each button can make: Redirect 5 (10 during his Ultimate), Ultimate 10, Cycle swap or a counter 1 (3 during his Ultimate), the 5th Attack 1. Change the Echo number to what you manage. A2 is counted at SS, at SSS with 3 or more awakenings, when his Rating stops dropping, and at Ω (another +50%) with all 6. The shockwave from A5 isn’t counted.',
  },
  akane: {
    fixed: ['rm'],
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
  nanally: {
    note: 'Her usual visit: Redirect, Ultimate, the full combo and the held one while Underboss is out.',
    moves: [
      ['re', 'Redirect', 'CRIT DMG up for 12 seconds, in Ichi-daime’s Authority', 999.5, R, 1],
      ['ult', 'Ultimate', 'Calls Underboss for 6 seconds', 1999.2, U, 1],
      ['ba', 'Attack ×5', 'The full combo', 862.3, B, 1],
      ['ub', 'Underboss joins Attack ×5', 'His hits along with yours', 660.1, F, 1],
      ['hb', 'Hold Attack ×3', 'The held combo', 679, B, 1],
      ['uh', 'Underboss joins Hold Attack ×3', 'His hits along with yours', 568.9, F, 1],
      ['du', 'Her follow-up', 'When a teammate’s Esper Cycle deals damage, every 2 seconds', 119.9, F, 5],
      ['a3', 'Follow-up from A3', 'Every second in Authority; count it only with that awakening', 99.9, F, 0],
      ['su', 'Cycle swap', 'A spinning kick', 399.8, S, 0],
    ],
    after: [{ from: 're', moves: ['ult', 'ba', 'ub', 'hb', 'uh', 'du', 'a3'], critDmg: 24 }],
    awakenings: { A1: {}, A2: {}, A3: {}, A4: { on: { ub: 100, uh: 100 } }, A5: { atk: 20 }, A6: {} },
    six: { dmg: 15 },
    missing: 'Redirect’s CRIT DMG is 30% at Lv. 13 on the page we have; 24% at Lv. 10 is worked out from how the skill grows. A5 is counted at its most. With A2 Underboss stays 3 seconds longer, so add another combo. Blossom isn’t counted, even though her passive doubles its shots.',
  },
  chaos: {
    note: 'One round: mark, Ultimate, then attack to fill Crime and hold for the big hit twice.',
    always: { special: 30 }, // Warrant
    moves: [
      ['re', 'Redirect', 'Puts Warrant on up to 2 enemies', 599.7, R, 1],
      ['ult', 'Ultimate', 'Warrant again, and Crime fills fast', 1599.5, U, 1],
      ['ba', 'Attack ×5', 'Fills Crime', 727.6, B, 3],
      ['ho', 'Hold Attack at full Crime', 'Final Verdict, both hits', 1829, B, 2],
      ['rb', 'Remora ends', 'His passive makes it explode', 800, X, 1],
      ['rs', 'Each second of Remora past 5', 'Makes that explosion bigger; Hathor gives 7 more', 342.9, X, 0],
      ['su', 'Cycle swap', 'One scythe swing', 399.8, S, 0],
    ],
    awakenings: {
      A1: {},
      A2: { defCut: 20 },
      A3: { after: [{ from: 'ult', moves: ['re', 'ba', 'ho', 'rb', 'rs'], critDmg: 30 }] },
      A4: {},
      A5: { dmg: 20 },
      A6: {},
    },
    six: { resCut: 10 },
    missing: 'The enemy is counted as marked with Warrant the whole time (+30% with his second passive), which multiplies on its own instead of adding to your DMG%. With A6 his Ultimate fills Crime at once, so add one more Hold Attack. Seven extra seconds of Remora is the most: +300%.',
  },
  lacrimosa: {
    note: 'Jelly mode: two full combos, her Ultimate and Redirect, with Nightmare ticking.',
    moves: [
      ['ba', 'Attack ×5, jelly mode', '10 Nightmare stacks', 1127.6, B, 2],
      ['bm', 'Attack ×5, pan mode', '15 or so stacks if every hit lands', 1072.7, B, 0],
      ['ult', 'Ultimate', 'Truck or car, the same total; 5 stacks', 1999.2, U, 1],
      ['re', 'Redirect', 'Her own one; 5 stacks', 599.7, R, 1],
      // 12% a second for 3 seconds.
      ['nm', 'Each Nightmare stack', 'Damage over time, for its 3 seconds', 36, X, 30, { fixedCrit: 50 }],
      ['di', 'Discord on a broken enemy', 'Her passive’s extra hit', 400, X, 0],
      ['su', 'Cycle swap', 'One area hit', 399.8, S, 0],
    ],
    awakenings: {
      A1: { times: { nm: 50 } },
      A2: { dmg: 15 },
      A3: {},
      A4: { times: { nm: 100 }, with: { A1: { times: { nm: 50 } } } },
      A5: {},
      A6: {},
    },
    six: { defCut: 20 },
    missing: 'Only 10 stacks fit on an enemy at once, so very fast combos waste some. A5 also cuts the enemy’s max HP by 200% of each Nightmare tick, which isn’t counted and is worth a lot against big bosses. Skills copied from enemies aren’t counted. That a tick has a fixed 50% CRIT Rate comes from a guide made in August.',
  },
  hotori: {
    note: 'One Time Stop: record, then her Ultimate, two katana combos and the finisher.',
    moves: [
      ['re', 'Redirect', 'Records for 5 seconds', 600.1, R, 1],
      ['ult', 'Ultimate', 'Stops time for 10 seconds', 1598.9, U, 1],
      ['ka', 'Katana, Attack ×5', 'During Time Stop', 1099.5, U, 2],
      ['fi', 'Finisher', 'After 10 hits; doubled by her second passive', 1199.4, U, 1],
      ['ba', 'Attack ×5', 'Outside Time Stop', 714.2, B, 0],
      ['su', 'Cycle swap', 'Throws her umbrella', 399.8, S, 0],
    ],
    awakenings: {
      A1: { on: { ult: 36, ka: 36, fi: 36 } },
      A2: { on: { ult: 20, ka: 20, fi: 20 } },
      A3: {},
      A4: {},
      A5: { dmg: 15 },
      A6: { defOn: { ult: 30, ka: 30, fi: 30 } },
    },
    six: { atk: 30 },
    missing: 'The teammates’ skills she replays aren’t counted: they hit with your teammates’ stats, not hers. A1 is counted with 3 skills recorded. Up to four falling attacks fit in the Time Stop too, because they don’t use up the 10 hits.',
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
    six: { resCut: 10 },
    missing: 'The bind’s own damage over time (30% of ATK a second) and A2, A3 and A6 aren’t counted.',
  },
  linko: {
    note: 'One visit: a strike from her Redirect, one from each teammate in her Ultimate, and Xiaozhen’s mark set off once.',
    moves: [
      ['re', 'Redirect', 'Several hits, then a teammate’s strike', 200, R, 1],
      ['ts', 'A teammate’s Synced Strike', 'Hits with Linko’s stats: 1 from Redirect, 3 from her Ultimate', 999.5, F, 4, { neutral: true }],
      ['ss', 'Linko’s own strike', 'When a teammate’s skill hits the enemy Xiaozhen marked', 999.5, F, 1],
      ['ult', 'Ultimate', 'Links your team, ends in a big burst', 2307.4, U, 1],
      // The burst (1,469.9%) grows 4% for each different debuff, up to 5.
      ['db', 'Each debuff on the enemy', 'Makes that last burst 4% stronger, up to 5', 58.8, U, 2],
      ['xz', 'Xiaozhen’s strike', 'If you don’t pick anyone in time', 399.7, F, 0],
      ['ba', 'Attack ×5', 'Skip it: she has no time for this', 689.9, B, 0],
      ['su', 'Cycle swap', 'Xiaozhen hits an area', 399.8, S, 0],
    ],
    awakenings: { A1: {}, A2: { extra: { ult: 441 } }, A3: {}, A4: {}, A5: {}, A6: { crit: { ts: 25, ss: 25, xz: 25 } } },
    three: { atk: 20 },
    // Inside her Resonance Field; a teammate's own strike only gains it if they are Anima or Incantation.
    six: { after: [{ from: 'ult', moves: ['re', 'ss', 'xz', 'ba', 'su'], element: 30 }] },
    missing: 'Synced Strikes count as follow-up attacks and use the element of whoever does them, so Linko’s Anima DMG doesn’t raise a teammate’s strike. Each strike also lowers the enemy’s RES to that element by 8%: type it in under Teammates’ buffs. With A3, add one more Redirect and one more strike. A1, A4, A5 and Hexed’s 10% aren’t counted.',
  },
  blackbird: {
    note: 'Her witch form as the main damage: 60 Malice, first Ultimate, three rounds of Attack and Redirect, then the second Ultimate.',
    always: { crit: { ma: 100 } },
    moves: [
      ['re', 'Redirect', 'Gives 40 Malice and 100 Cycle Energy, marks the enemy', 799.6, R, 1],
      ['bi', 'Bird attack', 'Up to 5 while teammates hit the marked enemy', 399.8, R, 5],
      ['ult', 'Ultimate', 'Witch form; team ATK +20% for 15 seconds', 840.6, U, 1],
      ['wa', 'Attack, hits 3 to 5', 'In witch form she starts from the third hit', 1088.1, B, 3],
      ['fd', 'Redirect after the fifth hit', 'Her strongest button', 839.6, R, 3],
      // 40% a point at Lv. 1 (NTEBuild), 80% at Lv. 10. Checked on gateoo's
      // footage: 128,285 extra damage for about 25 points, always at CRIT size.
      ['ma', 'Each point of Malice spent', 'Extra damage on her witch form’s hits; always hits like a CRIT', 80, B, 60],
      ['u2', 'Ultimate again', 'Ends the witch form', 1259.3, U, 1],
      ['su', 'Cycle swap', 'Gives 20 Malice with her second passive', 399.8, S, 0],
    ],
    after: [{ from: 'ult', moves: ['wa', 'fd', 'ma', 'u2'], atk: 20 }],
    awakenings: {
      A1: { times: { fd: 150 } },
      A2: { times: { re: 100 } },
      A3: { times: { ma: 50 } },
      A4: { after: [{ from: 'ult', moves: ['wa', 'fd', 'ma', 'u2'], dmg: 12 }] },
      A5: { resCut: 8 },
      A6: { after: [{ from: 'ult', moves: ['wa', 'fd', 'ma', 'u2'], element: 25 }] },
    },
    three: { times: { ult: 100, u2: 50 } },
    six: { critDmg: 30 },
    missing: 'As a support, keep Redirect, the bird attacks and both Ultimates, and set the rest to 0. The damage of each Malice point is an estimate from one video and NTEBuild; Kaiden’s table lists about a quarter of it. Her Nova damage (20% of what the enemy took) and her Hold Attack aren’t counted.',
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
    six: { atk: 12 },
    missing: 'Extra damage against enemies below Zero’s level (Redirect and A1, A6) isn’t counted. A4 is counted at its most.',
  },
  shinku: {
    note: 'One full Ultimate, once Charge is going: her stronger Redirect five times, three dashes, then the finisher.',
    always: { on: { ta: 30, sd: 30, cj: 30, dv: 30 } },
    moves: [
      ['ba', 'Attack ×5', 'Fills Defiant Spirit', 844.4, B, 1],
      ['re', 'Redirect', 'Fills more', 239.9, R, 1],
      // 200% of ATK, plus 200% for each stack (215.9% at Lv. 11).
      ['mg', 'First hit after Menacing Gaze', 'With all 8 stacks', 1800, B, 1],
      ['ch', 'Charge hit', 'Each time she gains Charge; ATK +5%, up to 10 times', 799.6, B, 5],
      ['ult', 'Ultimate', 'Enters Surging Crimson for 13 seconds', 1199.3, U, 1],
      ['ta', 'Attack ×5 in Surging Crimson', 'Lights up the stronger Redirect', 673, B, 2],
      ['sd', 'Redirect in Surging Crimson', 'Up to 5; each one gives a dash', 479.8, R, 5],
      ['cj', 'Dash', 'Up to 3', 479.6, U, 3],
      ['dv', 'Ultimate again', 'The finisher', 1199.6, U, 1],
      ['su', 'Cycle swap', 'A knee strike', 399.8, S, 0],
    ],
    after: [{ from: 'ch', moves: ['ult', 'ta', 'sd', 'cj', 'dv'], atk: 5, max: 10 }],
    awakenings: {
      A1: { defCut: 12 },
      A2: { resCut: 10 },
      A3: {},
      // 16 stacks, and one more hit worth 20%.
      A4: { extra: { mg: 2280 } },
      A5: {},
      A6: { times: { sd: 30, cj: 30, dv: 30 } },
    },
    three: { on: { ta: 30, sd: 30, cj: 30, dv: 30 } },
    six: { critRate: 10, defCut: 15 },
    missing: 'Nanally’s faster Blossom can give up to 10 Charge hits. A4 is counted at 16 stacks. The 50% extra Ultimate DMG against non-bosses isn’t counted.',
  },
  zankou: {
    note: 'Her basic round: hold Attack, Redirect into Illusion, hold and attack again, Redirect, then both Ultimates.',
    // Hunt: 25%, or 40% and always on with A1.
    always: { special: { ho: 25, h5: 25, sd: 25 } },
    moves: [
      ['ho', 'Hold Attack', 'Lights up the stronger Redirect', 521.8, B, 1],
      ['h5', 'Attack after it', 'The fifth hit, which pulls enemies in', 515.6, B, 0],
      ['sd', 'Redirect, lit up', 'Enters Illusion for 8 seconds, adds Heartwrench', 350.3, R, 1],
      ['wa', 'Hold Attack, then Attack, in Illusion', 'Goes on to the fourth hit', 1225.3, F, 1],
      ['sc', 'Redirect, lit up again', 'Leaves Illusion, readies the first Ultimate', 899.4, F, 1],
      ['br', 'First Ultimate', 'Bloodfeast Reverie; makes the next one free', 1399, F, 1],
      ['inf', 'Second Ultimate', 'The stronger Inferno Flamenco', 1099.4, U, 1],
      ['su', 'Cycle swap', 'One hit', 399.8, S, 0],
    ],
    awakenings: {
      A1: { special: { ho: 15, h5: 15, sd: 15, wa: 40, sc: 40, br: 40, inf: 40 } },
      A2: { times: { inf: 150 } },
      A3: {},
      A4: { with: { A2: { times: { br: 150 } } } },
      A5: {},
      // The last hit (499.4%) +12% per DoT stack, at 20 stacks.
      A6: { extra: { sc: 1198.6 } },
    },
    three: { times: { br: 20, inf: 20 } },
    six: { atk: 40 },
    missing: 'Hunt multiplies on its own instead of adding to your DMG%. Her direct hits only. Heartwrench, Vile Ash and Scorch aren’t counted, and they’re most of what she does with few awakenings. A2 needs a Scorch or Hexed first, and A6 is counted at 20 stacks.',
  },
  iroi: {
    note: 'Her support visit. Raise the last two to try her as the main damage.',
    always: { defCut: 5 },
    moves: [
      ['re', 'Redirect', 'Tap: heals, buffs ATK, three lambs attack', 800.4, R, 1],
      ['ult', 'Ultimate', 'Dream gates; the first big hit', 599.7, U, 1],
      ['su', 'Cycle swap', 'Heals everyone', 399.8, S, 1],
      ['ba', 'Attack ×5', 'Builds Imagination', 707.2, B, 0],
      ['ho', 'Hold Attack', 'With Imagination: a long barrage, even while swapped out', 1659, B, 0],
    ],
    after: [{ from: 're', moves: ['ult', 'su', 'ba', 'ho'], atk: 20 }],
    awakenings: { A1: {}, A2: {}, A3: {}, A4: {}, A5: { atk: 15 }, A6: {} },
    six: { critDmg: 25, dmg: 15, critRate: 5 },
    missing: 'Her held Redirect, the lambs that replace teammates, A2 and the Ultimate’s damage over time aren’t counted.',
  },
  adler: {
    note: 'His support visit: Cycle swap, Ultimate, then Redirect with full Karma.',
    // 2% for each Karma his Redirect spends, 20 at most.
    always: { on: { re: 40, dt: 40 } },
    moves: [
      ['su', 'Cycle swap', 'One round', 399.8, S, 1],
      ['ult', 'Ultimate', 'Ten strikes on a lone enemy, five on groups', 1999, U, 1, { by: 'def' }],
      ['re', 'Redirect', 'Three strikes and a shield', 419.7, R, 1, { by: 'def' }],
      ['dt', 'Redirect, each second after', 'Damage over time for 10 seconds', 40, R, 10, { by: 'def' }],
      ['ba', 'Attack ×5', 'Builds Karma', 631.1, B, 0],
    ],
    awakenings: { A1: {}, A2: {}, A3: {}, A4: {}, A5: {}, A6: {} },
    six: { dmg: 10 },
    missing: 'Redirect is counted with all 20 Karma (+40%). A2 (+3% DMG per Karma) isn’t counted, because it isn’t clear whether it still helps the Redirect that spends the Karma. The random debuff from his first passive isn’t counted either.',
  },
  aurelia: {
    note: 'One Redirect window on the jellyfish, with one perfect dodge and her Ultimate inside it.',
    moves: [
      ['re', 'Redirect', 'Starts Cadenza for 12 seconds', 199.9, R, 1],
      ['jb', 'Jellyfish blast', 'Fires by itself while she rides; each hit gives ATK +1%', 51.6, B, 10],
      ['cb', 'Perfect dodge while riding', 'Four blasts at once', 320, B, 1],
      ['ult', 'Ultimate', 'Six hits that pull enemies in', 999.8, U, 1],
      ['ba', 'Attack ×4', 'Her combo on foot', 454.5, B, 1],
      ['cr', 'Attack after a perfect dodge', 'Her counter on foot', 389.8, B, 0],
      ['nv', 'When Nova ends', 'Three more hits from her first passive', 150, X, 0],
      ['su', 'Cycle swap', 'One area hit', 399.8, S, 0],
    ],
    after: [{ from: 'jb', moves: ['jb', 'cb', 'ult', 'ba', 'cr', 'nv'], atk: 1, max: 10 }],
    awakenings: {
      A1: { critRate: 15 },
      A2: {},
      A3: { on: { ult: 20 } },
      A4: {},
      A5: { crit: { ult: 15 } },
      A6: { after: [{ from: 're', moves: ['jb', 'cb', 'ult', 'ba', 'cr', 'nv'], atk: 10 }] },
    },
    six: { dmg: 8 },
    missing: 'Everything is counted inside Cadenza. How many blasts you fit depends on your Stamina, so set that number yourself.',
  },
  baicang: {
    note: 'One Ultimate: swap in and dodge for two Silence, hold Attack for Objurgate, and let the combo add Bless.',
    moves: [
      ['su', 'Cycle swap', 'Writes a Silence', 399.8, S, 1],
      ['ult', 'Ultimate', 'Opens the domain for 12 seconds', 799.6, U, 1],
      ['dt', 'Domain, every 2 seconds', 'Damage over time', 80, U, 6],
      ['ba', 'Attack ×5', 'Writes a Bless every 3 hits', 740.6, B, 2],
      ['ho', 'Hold Attack', 'Three commands that go off after a moment', 175.9, B, 1],
      ['sc', 'Redirect after Hold Attack', 'Writes an Objurgate', 559.7, R, 1],
      ['si', 'Redirect after a dodge', 'Writes a Silence', 839.6, R, 1],
      ['sw', 'Silence goes off', 'In the domain, one target', 599.7, U, 2],
      ['ob', 'Objurgate goes off', 'In the domain, an area', 399.8, U, 1],
      ['bl', 'Bless goes off', 'In the domain; heals him', 120, U, 3],
      ['re', 'Redirect', 'On its own, no Power Word', 239.9, R, 0],
    ],
    awakenings: {
      A1: { after: [{ from: 'sw', moves: ['sc', 'si', 're'], dmg: 30 }] },
      A2: { atk: 24 },
      A3: {},
      A4: {},
      // 16 seconds: 8 ticks instead of 6.
      A5: { times: { dt: 33.3 } },
      A6: { critRate: 30 },
    },
    six: { atk: 20 },
    missing: 'His own ATK +20% isn’t added, so check that the ATK you type includes it. Scorch, his doubled Scorch and the execute under 10% HP (5% for bosses) aren’t counted, and Scorch is a big part of his damage. A2 is counted at 4 stacks, A6 as if everything lands during his Ultimate.',
  },
  chiz: {
    flatLevel: true,
    note: 'Full Grain, then her Ultimate and all three Redirects. Each Redirect adds damage equal to the Grain she holds.',
    moves: [
      ['ult', 'Ultimate', 'Opens the Grain Market for 7 seconds', 1000.1, U, 1],
      ['r1', 'Redirect, first tap', 'No Grain', 118, R, 1],
      ['r2', 'Redirect, second tap', 'Half Grain', 212.6, R, 1],
      ['r3', 'Redirect, third tap', 'Full Grain', 307.4, R, 1],
      ['g1', 'Grain damage, first tap after her Ultimate', 'Always a CRIT', 0, R, 1, { flat: 24000, from: 'Grain', fixedCrit: 100 }],
      ['gr', 'Grain damage, every other tap', 'Never a CRIT', 0, R, 2, { flat: 24000, from: 'Grain', fixedCrit: 0 }],
      ['ba', 'Attack ×5', 'Collects Grain', 651.3, B, 2],
      ['bh', 'Hold Attack', 'More Grain and some Fons', 309.8, B, 0],
      ['su', 'Cycle swap', 'One hit', 399.8, S, 0],
    ],
    awakenings: {
      A1: { times: { g1: 10, gr: 10 }, with: { A6: { times: { g1: 1.5, gr: 1.5 } } } },
      A2: {},
      A3: {},
      A4: {},
      A5: {},
      A6: { times: { g1: 15, gr: 15 } },
    },
    six: { resCut: 10 },
    missing: 'Grain is counted full, at 24,000. The market price isn’t counted: a good one adds Grain, a bad one takes it. Holding Redirect spends your Grain for even more damage, which isn’t counted. A2, A3, A4 and A5 help you fill Grain, so they don’t show here.',
  },
  daffodill: {
    note: 'Her full loop: Ultimate, Redirect at 2 stacks, then both Phantom Steps with one parry.',
    // 50% for each Resonance stack; A1 makes it 100%.
    always: { on: { ec: 100, ps: 80 } },
    moves: [
      ['ult', 'Ultimate', 'Leaves Insight and gives 2 Phantom Steps', 1598.7, U, 1],
      ['ec', 'Redirect at 2 stacks', 'Echoes; teammates’ Cycle swaps give the stacks', 599.7, R, 1],
      ['ps', 'Phantom Step', 'Goes off when you swap to her', 799, B, 2],
      ['pa', 'Parry with it', 'Extra hit that refills her Ultimate', 599.7, U, 1],
      ['su', 'Cycle swap', 'One slash', 399.8, S, 1],
      ['re', 'Redirect', 'Without stacks', 600.2, R, 0],
      ['ba', 'Attack ×5', 'Her combo', 637.5, B, 0],
      ['ho', 'Hold Attack', 'Dash and spin', 251.2, B, 0],
    ],
    after: [{ from: 'ult', moves: ['ec', 'ps', 'pa', 'su', 're', 'ba', 'ho'], dmg: 10 }],
    awakenings: { A1: { on: { ec: 100 } }, A2: {}, A3: {}, A4: {}, A5: {}, A6: { defCut: 15 } },
    missing: 'Break damage isn’t counted, and it’s half of why you bring her: A3, A4, A5 and the 6-awakening Chaos RES cut all work around it. A2 gives you the refill even when the parry fails.',
  },
  edgar: {
    note: 'His healing visit, held to the end.',
    moves: [
      ['su', 'Cycle swap', 'One hit', 399.8, S, 1],
      ['re', 'Hold Redirect', 'Seven pulses that also heal', 1119.3, R, 1],
      ['ult', 'Ultimate', 'One hit, then heals for 10 seconds', 799.6, U, 1],
      ['ba', 'Attack ×5', 'His combo', 649.1, B, 0],
    ],
    awakenings: { A1: {}, A2: {}, A3: {}, A4: { on: { re: 50 } }, A5: {}, A6: {} },
    missing: 'He’s a healer: only A4 raises his damage.',
  },
  fadia: {
    note: 'Mark the enemy, then her Ultimate once she has lost a lot of HP, with all five follow-ups.',
    always: { on: { ult: 30 } },
    moves: [
      ['re', 'Redirect', 'Marks the enemy with the most HP', 13.2, R, 1, { by: 'hp' }],
      ['ult', 'Ultimate', 'Enters Lilith form and heals', 0, U, 1, { by: 'hp', mental: 30 }],
      ['fu', 'Attack ×5 in Lilith form', 'Follow-ups; stay on the field for all five', 0, F, 1, { by: 'hp', mental: 70.2 }],
      ['su', 'Cycle swap', 'Shield swing', 399.8, S, 1],
      ['ba', 'Attack ×5', 'Her usual combo', 710.2, B, 0],
    ],
    awakenings: { A1: {}, A2: {}, A3: { hp: 30 }, A4: {}, A5: { crit: { ult: 50, fu: 50 } }, A6: {} },
    six: { atk: 10 },
    missing: 'The damage she passes on to the marked enemy (at most 8% of her Max HP, 25% with A2) depends on the hits she takes, so it isn’t counted. Her Ultimate is counted at its stronger version, after losing a lot of HP.',
  },
  haniel: {
    note: 'Hootie out, then her Ultimate. The Ensembles are your main damage dealer’s hits setting off Hootie.',
    moves: [
      ['re', 'Redirect', 'Puts Hootie out; team ATK +10% of her Base ATK', 399.8, R, 1],
      ['ult', 'Ultimate', 'Paranormal Ace for 10 seconds; another +10%', 599.7, U, 1],
      ['en', 'Ensemble', 'Every 4 hits by whoever is on the field', 40, R, 9],
      ['sy', 'Second Ensemble', 'Comes with it during her Ultimate', 60, U, 5],
      ['ea', 'Next attack after an Ensemble', 'Extra damage during her Ultimate', 60, U, 5],
      ['pc', 'Hold Attack', 'Cannon that bounces between enemies', 72, B, 0],
      ['ba', 'Attack ×5', 'Her combo', 475.2, B, 0],
      ['su', 'Cycle swap', 'One shot', 399.8, S, 0],
    ],
    after: [
      { from: 're', moves: ['ult', 'en', 'sy', 'ea', 'pc', 'ba', 'su'], atk: 10 },
      { from: 'ult', moves: ['en', 'sy', 'ea', 'pc', 'ba', 'su'], atk: 10 },
    ],
    awakenings: { A1: {}, A2: {}, A3: { critRate: 20 }, A4: { times: { ea: 100 } }, A5: { dmg: 30 }, A6: {} },
    six: { critDmg: 12 },
    missing: 'Mostly a buffer: her ATK buff for the team is worth more than these hits. Everything is counted during her Ultimate. A2 keeps Hootie out 4 seconds longer, so add 2 Ensembles for it. The extra attack damage is counted with her stats.',
  },
  hathor: {
    note: 'Hold Redirect to 6 Express Delivery Power, Ultimate, then the three Cyclone Strikes.',
    moves: [
      ['tk', 'Hold Redirect, each tick', 'While she charges', 111.1, R, 10],
      ['re', 'Hold Redirect, the release', 'The big hit at the end', 878, R, 1],
      ['ult', 'Ultimate', 'ATK +15% for each stack, 5 seconds', 1399.3, U, 1],
      ['c1', 'Redirect after it, first', 'Spends 1 stack', 600.6, R, 1],
      ['c2', 'Redirect after it, second', 'Spends 2', 799.7, R, 1],
      ['c3', 'Redirect after it, third', 'Spends 3; swap during it', 1099.4, R, 1],
      ['rt', 'Tap Redirect', 'Gives 2 stacks', 599.7, R, 0],
      ['ba', 'Attack ×5', 'Her combo', 890, B, 0],
      ['ho', 'Hold Attack', 'Lifts and slams small enemies', 479.8, B, 0],
      ['su', 'Cycle swap', 'Two hits', 399.8, S, 0],
    ],
    after: [{ from: 'ult', moves: ['c1', 'c2', 'c3'], atk: 90 }],
    awakenings: {
      A1: {},
      A2: {},
      A3: {},
      A4: { crit: { c2: 25, c3: 50 } },
      A5: { dmg: 15 },
      A6: { after: [{ from: 'ult', moves: ['c1', 'c2', 'c3'], critDmg: 30 }] },
    },
    six: { defOn: { c1: 10, c2: 10, c3: 10 } },
    missing: 'Her ATK +90% is counted at 6 stacks and as lasting through all three strikes. A5 is counted at its most (+15%). The CRIT Rate +10% against Remora and A3 (non-bosses only) aren’t counted.',
  },
  mint: {
    note: 'Her time on the field: Redirect whenever it’s back, the spin, and her Ultimate.',
    moves: [
      ['su', 'Cycle swap', 'One area hit', 399.8, S, 1],
      ['re', 'Redirect', 'Dashes out and back', 359.8, R, 3],
      ['ult', 'Ultimate', 'Wind blades and a big landing', 1599.2, U, 1],
      ['sp', 'Hold Attack, each spin hit', 'Drains Stamina', 26.6, B, 15],
      ['ba', 'Attack ×5', 'Her combo on one target', 413.9, B, 2],
      ['cr', 'Attack after a perfect dodge', 'Her counter', 347.8, B, 0],
    ],
    awakenings: {
      A1: {},
      A2: { on: { re: 40 } },
      A3: { atk: 15 },
      A4: { critRate: 12 },
      A5: { after: [{ from: 're', moves: ['ult', 'sp', 'ba', 'cr'], critDmg: 25 }] },
      A6: {},
    },
    missing: 'A3 needs a Blossom or Hexed first, A4 counts as if one enemy is left, and A6 (+15% under 40% HP) isn’t counted. With A1, each counter lets you Redirect again.',
  },
  sakiri: {
    note: 'Her support visit: hold Redirect, Ultimate, out.',
    moves: [
      ['su', 'Cycle swap', 'Kiroumaru lands on them', 399.8, S, 1],
      ['re', 'Hold Redirect', 'Pulls in and lifts small enemies', 799.6, R, 1],
      ['ult', 'Ultimate', 'Team ATK +30% of her Base ATK for 20 seconds', 1799.2, U, 1],
      ['ba', 'Attack ×5', 'Her combo', 823.7, B, 0],
    ],
    awakenings: { A1: {}, A2: {}, A3: {}, A4: {}, A5: {}, A6: {} },
    six: { dmg: 12 },
    missing: 'Her ATK buffs don’t raise her own damage; for a teammate, type them in under Teammates’ buffs. Tapping Redirect hits just as hard. On bosses A2 and her DEF cut don’t work. A3 needs defeated enemies (up to +60%), and the 6-awakening bonus is counted at its most.',
  },
  skia: {
    note: 'Ultimate, Redirect, then run through the marked enemy as the hound.',
    moves: [
      ['su', 'Cycle swap', 'One area bite', 399.8, S, 1],
      ['ult', 'Ultimate', 'Fang Thrusts hit harder for 15 seconds', 999.2, U, 1],
      ['re', 'Redirect', 'Marks each target with 3 Fang Thrusts', 300, R, 1],
      ['fx', 'Run into a marked enemy', 'Once every 0.4 seconds, for up to 5 seconds', 109.9, R, 10],
      ['ou', 'Leave the hound form', 'One last hit', 100, R, 1],
      ['ft', 'Fang Thrust', 'Follows his Attacks by itself', 20, B, 8],
      ['ba', 'Attack ×5', 'Each hit sends a Fang Thrust', 517.1, B, 1],
    ],
    // 10% from the Ultimate and 10% from his second passive.
    after: [{ from: 'ult', moves: ['fx', 'ft'], dmg: 20 }],
    awakenings: {
      A1: { times: { ft: 60 } },
      A2: { critRate: 10 },
      A3: { dmg: 8 },
      A4: {},
      A5: {},
      A6: { times: { fx: 20 } },
    },
    six: { resCut: 6 },
    missing: 'A3 is counted against a single marked enemy. A4 isn’t counted: marked enemies take 2% more Fang Thrust damage per second, up to 40%, so it grows with the fight.',
  },
};

// defLevel: Beyond the Rails enemies have the DEF of enemies 10 levels lower.
export const ENEMIES = {
  crucible: { label: 'Hunter’s Crucible', res: 20 },
  weak: { label: 'Hunter’s Crucible, weak to them', res: 16 },
  rails: { label: 'Beyond the Rails, last stop', res: 30, level: 90, defLevel: 80 },
  railsWeak: { label: 'Beyond the Rails, last stop, weak to them', res: 10, level: 90, defLevel: 80 },
};
