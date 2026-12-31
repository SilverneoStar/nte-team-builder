// "What to press": the shortest version of how to play each Esper, in this
// site's own words. steps: [button, what it does]. `short`: her or his quick
// visit when someone else is the main damage. Rewritten from playstyle.js,
// skills.js and passives.js, so the same sources apply (see SOURCES.md).
const OUT = 'Swap out';
const IN = 'Cycle swap';

export const PRESS = {
  nitsa: {
    job: 'Fill Scattered Thoughts, enter Hyperempathy, then cash it all in.',
    steps: [
      ['Redirect', 'Gives 30 Scattered Thoughts'],
      ['Attack ×5', 'Gives 40 more'],
      ['Redirect', 'Now you have 100'],
      ['Redirect', 'Enters Hyperempathy'],
      ['Redirect ×3', 'Three Condensed Emotion'],
      ['Hold Attack', 'Spends them on a big burst'],
      ['Ultimate', 'Stronger for what you just did'],
    ],
    after: 'As a sub-DPS, swap out instead of holding Attack: teammates’ Redirect and Support Skills spend Condensed Emotion for you.',
    remember: 'Don’t swap out before the third strike in Hyperempathy.',
  },
  baicang: {
    job: 'Stock up Power Words, then set them all off.',
    steps: [
      [IN, 'Puts Scorch on the enemy'],
      ['Attack ×5', 'Writes Power Words'],
      ['Redirect', 'Writes more'],
      ['Ultimate', 'Sets them all off'],
    ],
    after: 'On a lone boss, dodge first and then press Redirect.',
    remember: 'He pays with his own HP, so bring a healer or a shield.',
  },
  blackbird: {
    job: 'Build Malice, then use it up in her witch form.',
    steps: [
      ['Redirect', 'Builds Malice and fills the Cycle'],
      [OUT, 'To a teammate who reacts with her'],
      ['Ultimate', 'Come back in witch form'],
      ['Attack ×5', 'Unlocks the stronger Redirect'],
      ['Redirect', 'The stronger one'],
      ['Hold Attack', 'Then repeat, up to 3 times'],
      ['Ultimate', 'Again: the second part'],
    ],
    after: 'As a support: Redirect, swap out, and keep the Ultimate for its team ATK buff.',
    remember: 'Fill Malice before the Ultimate, not after.',
  },
  chaos: {
    job: 'Mark enemies, fill Crime, hold for the big verdict.',
    steps: [
      ['Redirect', 'Marked enemies take more damage'],
      ['Ultimate', 'Marks them and fills Crime fast'],
      ['Hold Attack', 'The big hit, from about 850 Crime'],
      ['Attack', 'Fills Crime again'],
      ['Hold Attack', 'The big hit again'],
    ],
    remember: 'Refresh the mark with Redirect just before it runs out.',
  },
  chiz: {
    job: 'Collect Grain, sell it when the market is up.',
    steps: [
      ['Attack', 'Collects Grain'],
      ['Ultimate', 'Opens the market for 7 s'],
      ['Redirect', 'First one when the market is positive'],
      ['Redirect ×3', 'The rest at −5% or better'],
    ],
    after: 'If the market opens low, swap out, use a teammate’s quick skill and come back when it rises.',
    remember: 'Finishing a boss? Hold Redirect to spend half your Grain at once.',
  },
  daffodill: {
    job: 'Come in, hit, leave. Then do it twice more.',
    steps: [
      ['Ultimate', 'Gives two Phantom Steps'],
      ['Redirect', 'Much stronger at 2 Resonance'],
      [OUT, ''],
      ['Swap in', 'The first Phantom Step goes off'],
      [OUT, ''],
      ['Swap in', 'The second one'],
    ],
    remember: 'Teammates’ Support Skills charge her Redirect, so keep swapping.',
  },
  zero: {
    job: 'Fill the Cycle for the next teammate and leave.',
    steps: [
      ['Ultimate', 'First, while you’re close'],
      ['Redirect', 'Fills the Cycle by itself'],
      [OUT, 'To Anima for Blossom, Lakshana for Remora'],
    ],
    remember: 'Ultimate before Redirect: the Redirect pushes Zero back and the Ultimate can miss.',
  },
  fadia: {
    job: 'Mark the toughest enemy, then guard from the back.',
    steps: [
      ['Redirect', 'Marks the enemy with the most HP'],
      [OUT, 'She takes part of the team’s damage'],
      ['Ultimate', 'Come back when she’s low: heals her'],
      ['Attack', 'Strong hits that grow with her Max HP'],
    ],
    remember: 'Mark again when the damage sharing runs out.',
  },
  hathor: {
    job: 'Charge up, trigger a reaction, ram everything.',
    steps: [
      ['Hold Redirect', 'Until the power is full, about 10 ticks'],
      [OUT, 'To Cosmos for Remora, Psyche for Stain'],
      ['Ultimate', 'The motorcycle'],
      ['Redirect ×3', 'The stronger ones'],
      [OUT, 'During the third'],
    ],
    remember: 'You don’t need to hold Redirect to the very end.',
  },
  hotori: {
    job: 'Record your team’s skills, then replay them all.',
    steps: [
      ['Redirect', 'Records for 5 s'],
      [OUT, 'Use up to 3 teammates’ Redirects or Support Skills'],
      ['Ultimate', 'Stops time and plays them back'],
      ['Attack', 'Katana combos, then the finisher'],
    ],
    remember: 'Skills you cancel, or that finish after the 5 seconds, aren’t recorded.',
  },
  iroi: {
    job: 'Heal, buff ATK, leave.',
    steps: [
      ['Redirect', 'Tap: healing and team ATK'],
      ['Ultimate', 'Heals or hurts, stronger with more Imagination'],
      [OUT, ''],
    ],
    after: 'Spend Imagination on a stronger Ultimate, or hold Attack.',
    remember: 'Tap Redirect. Holding it turns your team into lambs who can’t act.',
  },
  jiuyuan: {
    job: 'Bind enemies, then settle the bill.',
    steps: [
      ['Redirect', 'Binds enemies'],
      ['Ultimate', 'Sets off every bind'],
      [OUT, ''],
    ],
    after: 'As the main damage: Attack ×5 and Redirect first, hold Attack to fire up to 6 bullets into the bound enemy, then the Ultimate.',
    remember: 'The Ultimate binds nobody, so use it only on enemies who are already bound.',
  },
  lacrimosa: {
    job: 'Stack Nightmare, then drive over them.',
    steps: [
      ['Attack', 'Until the enemy has 10 Nightmare'],
      ['Ultimate', 'Truck in pan mode, car in jelly mode'],
      ['Redirect', 'Adds more Nightmare'],
    ],
    remember: 'Save Discord for a broken enemy: it then hits for an extra 400% ATK.',
  },
  linko: {
    job: 'Pick a teammate; they attack along with her.',
    steps: [
      ['Redirect', 'Pick your main damage; enemy RES goes down'],
      ['Ultimate', 'Links up to 3 teammates'],
      ['Redirect', 'During it: sets off their strikes'],
      [OUT, ''],
    ],
    remember: 'You can swap out during her Redirect. The strike still happens.',
  },
  nanally: {
    job: 'Two buttons, then stay in and attack.',
    steps: [
      ['Redirect', 'CRIT DMG for her'],
      ['Ultimate', 'Calls Underboss to follow up'],
      ['Attack ×5', 'The full combo'],
      ['Hold Attack', 'Three more hits'],
    ],
    after: 'Keep attacking until his follow-ups run out.',
    remember: 'Always Redirect before the Ultimate. Dodging doesn’t break her combo.',
  },
  sakiri: {
    job: 'Pull, buff, leave.',
    steps: [
      ['Redirect', 'Pulls enemies in, DEF −10%'],
      ['Ultimate', 'Team ATK for 20 s'],
      [OUT, ''],
    ],
    remember: 'On a lone boss, skip the Redirect.',
  },
  shinku: {
    job: 'Fill Defiant Spirit, then go all out.',
    steps: [
      ['Attack ×5', 'Builds Defiant Spirit'],
      ['Redirect', 'Builds more'],
      ['Ultimate', 'Enters Surging Crimson'],
      ['Attack', 'Until the stronger Redirect lights up'],
      ['Redirect', 'Five times in all'],
      ['Dash ×3', ''],
      ['Ultimate', 'Again: the finisher'],
    ],
    remember: 'Get Charge going before her Ultimate, and dodge: she’s easy to interrupt.',
  },
  zankou: {
    job: 'Attack, Redirect, attack, two Ultimates.',
    steps: [
      ['Hold Attack', 'Readies the stronger Redirect'],
      ['Redirect', 'Right after: Illusion for 8 s'],
      ['Attack', 'Until Heartwrench has 10 stacks'],
      ['Redirect', 'Again when it’s ready'],
      ['Ultimate', ''],
      ['Ultimate', 'The second one is free'],
    ],
    remember: 'Don’t swap out before the end: it cancels Illusion.',
  },
  akane: {
    job: 'Mark, play to 30, Redirect.',
    steps: [
      ['Redirect', 'Tap: marks one enemy'],
      ['Hold Attack', 'Until String Energy is 30'],
      ['Redirect', 'Now the big one'],
      ['Ultimate', 'When it’s ready'],
      ['Ultimate', 'Again after 4 s: a bigger hit'],
    ],
    remember: 'Let the 4th hit land. It’s the strongest and builds the most.',
  },
  elyms: {
    job: 'Raise her Connection, press the Ultimate, leave.',
    steps: [
      ['Redirect ×2', 'Connection goes to Medium'],
      ['Attack ×3', 'Unlocks the last Redirect'],
      ['Redirect', 'Connection goes to Strong'],
      ['Ultimate', 'Team ATK buff; she keeps hitting off-field'],
      [OUT, ''],
    ],
    after: 'Short version: Redirect ×2, Ultimate, swap out.',
    remember: 'The stronger the Connection, the stronger the Ultimate.',
  },
  exe: {
    job: 'Get your Rating up, then flood them with Echoes.',
    steps: [
      [IN, 'Nova takes his Rating straight to SS'],
      ['Redirect', 'Spends Frames on Digital Echoes'],
      ['Ultimate', '15 s of more Echoes'],
      ['Attack', 'Redirect again each time it’s back'],
      ['Hold Attack', 'Finishes non-bosses under 15% HP'],
    ],
    remember: 'Don’t start the Ultimate with no Frames. Attack first if you’re short.',
  },
  ellie: {
    job: 'Collect Applause, spend it all, let others shine.',
    steps: [
      ['Redirect', 'Heals the team, gives 40 Applause'],
      ['Ultimate', 'Spends all Applause: heal and buff'],
      [OUT, 'To someone who reacts with her: a free reaction'],
    ],
    after: 'Then use your team’s Redirects and Ultimates on the enemies in her Spotlight.',
    remember: 'More Applause makes a stronger Ultimate (120 is the most).',
  },
  adler: {
    job: 'Shield the team and leave.',
    steps: [
      ['Ultimate', 'Fills Karma'],
      ['Redirect', 'Damage and a shield'],
      [OUT, ''],
    ],
    remember: 'Come back whenever his Redirect is ready to renew the shield.',
  },
  aurelia: {
    job: 'Ride a jellyfish and keep shooting.',
    steps: [
      ['Redirect', '12 s of stronger jellyfish'],
      ['Hold Dodge', 'Ride one'],
      ['Attack', 'Keep going'],
      ['Ultimate', 'Inside those 12 s'],
    ],
    remember: 'Riding uses Stamina, and she can’t start below 40.',
  },
  edgar: {
    job: 'Hold to heal, then leave.',
    steps: [
      ['Hold Redirect', 'Heals whoever has the least HP'],
      ['Ultimate', 'Heals whoever is on field for 10 s'],
      [OUT, ''],
    ],
    remember: 'Use the Ultimate early. It heals slowly.',
  },
  haniel: {
    job: 'Put Hootie out, buff ATK, leave.',
    steps: [
      ['Redirect', 'Hootie stays and gives team ATK'],
      ['Ultimate', 'More team ATK'],
      [OUT, 'Just before your main damage’s turn'],
    ],
    remember: 'Use both back to back. Her Ultimate pauses Hootie’s timer.',
  },
  mint: {
    job: 'Dash through, then spin.',
    steps: [
      ['Ultimate', ''],
      ['Redirect', 'Out and back, two hits'],
      ['Hold Attack', 'Spins through groups'],
      ['Redirect', 'Again as soon as it’s back'],
    ],
    after: 'Against one enemy, do Attack ×5 instead of spinning.',
    remember: 'Best spin time: when the enemy is broken or stunned.',
  },
  skia: {
    job: 'Send the shadows in, then run through the marked enemies.',
    steps: [
      [IN, 'Stain or Remora first'],
      ['Ultimate', 'Stand close; 15 s of stronger shadows'],
      ['Redirect', 'Marks up to 3 enemies'],
      ['Run into them', 'As the shadow hound'],
    ],
    remember: 'You can’t dodge hits while he’s the hound.',
  },
};

// What the button names mean, shown under the card.
export const PRESS_KEY = [
  ['Redirect', 'the skill button'],
  ['Cycle swap', 'swap to them when the Esper Cycle is full, for a Support Skill and a reaction'],
  ['Hold', 'keep the button down until the move comes out'],
];
