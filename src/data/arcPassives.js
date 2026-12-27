// Full passive text for every Arc, keyed by Arc id.
// `text` is the effect with a single copy (M1); `max` lists the values that
// change when the Arc is fully mixed (M5). Everything else stays the same.
// Sources (Oct 2026): GameWith Arc pages (Default and max mixing), Icy Veins
// weapon pages for Crime and Punishment, Ravenous Blade and Voice of the
// Voyager. Dec 27, 2026: every Arc checked against the community sheet's Arcs
// tab; where they differed (Blushing Mirage, What's Desired, Far Side of the
// Moon, Drawn Blade, Time Bandit) Icy Veins agreed with the sheet.

export const ARC_PASSIVES = {
  // e8=Q#: release text (Icy Veins, NTEBuild, Dec 23, 2026); fully mixed
  // values from Icy Veins' Arc list; Reinx's sheet and TopUpLive agree on DMG and Crit DMG.
  'e8-q': {
    name: 'Lone Pawn',
    text: ['Crit Rate +10%.', 'The wearer’s Mental DMG +16% and Psyche DMG +16%.', 'When the wearer deals Mental DMG, their Crit DMG +48% for 25s.'],
    max: 'Crit Rate +20%; Mental DMG +32% and Psyche DMG +32%; Crit DMG +96%.',
  },
  // The Flower Theater: preview values, matching in LDShop's guide and
  // miishyagames’ pre-release guide on X (Dec 2026). Not out until Jan 13, 2027.
  'the-flower-theater': {
    name: 'Preview values',
    text: [
      'HP +30%.',
      'Healing an ally gives them universal DMG +0.3% and Cycle Intensity +1 for every 1,000 Max HP the wearer has, up to 50 stacks (+15% and +50 at 50,000 HP). Lasts 20s; healing them again resets the duration.',
    ],
    max: 'HP +60%; universal DMG +0.6% and Cycle Intensity +2 per 1,000 Max HP (+30% and +100 at 50,000 HP).',
  },
  // Version 1.5 Arcs. Dotted Horizon: Mixing T1 text from an in-game
  // screenshot posted by CN players (Nov 2026); the top-mix values from
  // Icy Veins' Arc list and the community sheet (Dec 27, 2026). Materials: NTE Updates on X, Nov 2026.
  'dotted-horizon': {
    name: 'Ethereal Bond',
    text: [
      'CRIT DMG +28%.',
      'The wearer’s ATK +28%. Whenever the wearer deals Chaos DMG, DMG dealt by their summons increases by 2% for 20s, up to 10 stacks (triggering again resets the duration).',
    ],
    max: 'CRIT DMG +40%; ATK +56%; summon DMG +4% per stack.',
  },
  // Echoes on Hold: confirmed by the CN 1.5 release (translated in-game
  // text shared by NTE Updates on X, Nov 5 2026).
  'echoes-on-hold': {
    name: 'Recall',
    text: [
      'ATK +15%.',
      'When the wearer’s Ultimate lands 3 hits of follow-up DMG, the whole team ignores 12% of enemy DEF and the wearer ignores another 10% for 20s.',
      'When the wearer uses their Redirect Skill, the whole team ignores 8% of the enemy’s Cosmos RES for 20s.',
      'Both effects refresh when triggered again, don’t stack with another copy in the team, and trigger as soon as the wearer enters combat.',
    ],
    max: 'ATK +30%; team ignores 20% DEF (wearer another 20%); team ignores 20% Cosmos RES.',
  },
  'blow-up-the-crowd': {
    name: 'Beat King',
    text: [
      'While the wearer is on standby, the current character’s ATK +10%. Each time the wearer deals damage, this bonus gains another +2% ATK (up to 4 stacks, at most 1 stack every 2s). The bonus is removed when the wearer is switched in.',
      'While the wearer is the current character, their Psyche Esper Ability DMG +12%. Each Basic Attack that deals Psyche DMG adds another +2% (up to 10 stacks, at most once every 0.3s). The stacks reset when the wearer is switched out.',
    ],
    max: 'Standby ATK +14%, +3.2% per stack; Psyche Esper Ability DMG +20%, +3.2% per stack.',
  },
  'blushing-mirage': {
    name: 'Moonphase Shift',
    text: [
      'ATK +20%.',
      'After the wearer uses their Ultimate, their Cosmos DMG +32% and they ignore 12% of enemy DEF for 20s. Triggering it again resets the duration.',
    ],
    max: 'ATK +32%; Cosmos DMG +51.2%; ignores 19.2% DEF.',
  },
  'camellia-society': {
    name: 'Silent Garden',
    text: [
      'When the wearer’s HP drops without taking damage (such as an HP cost), their CRIT DMG +12% for 5s (up to 4 stacks), and the Arc Effect “Silent Garden” becomes available.',
      'Silent Garden consumes 5% of the wearer’s current HP and randomly casts one of two attacks (25s cooldown): Scathing Reproach, 5 hits of Incantation DMG at 24% ATK each, or Endless Slander, 6 hits at 18% ATK each with the final hit dealing double.',
    ],
    max: 'CRIT DMG +20% per stack; Scathing Reproach 40% ATK per hit; Endless Slander 30% ATK per hit.',
  },
  'contemplative-cat': {
    name: 'Mammon',
    text: ['For every 100,000 Fons the wearer holds, their Cosmos DMG +2.5% (up to 10 stacks).'],
    max: 'Cosmos DMG +4.5% per stack.',
  },
  'crime-and-punishment': {
    name: 'Twinflight',
    text: [
      'Cycle Intensity +72. The wearer’s Psyche DMG +20%.',
      'For 15s after the wearer casts their Ultimate, the whole team’s CRIT DMG +16%, and the wearer gains an extra +32% CRIT DMG. Triggering it again resets the duration.',
    ],
    max: 'Cycle Intensity +144; Psyche DMG +40%; team CRIT DMG +32%, wearer another +64%.',
  },
  'day-off': {
    name: 'Eclipse',
    text: [
      'The wearer’s ATK +30%.',
      'Unlocks the Tuned Arc “Eclipse”: for 40s, each enemy defeated restores 6 Ultimate Energy (up to 5 times). 300s cooldown.',
    ],
    max: 'ATK +50%.',
  },
  'eternal-waltz': {
    name: 'Arachne',
    text: ['HP +20%.', 'When the wearer uses their Ultimate, their Mental DMG +10% for 10s.'],
    max: 'HP +32%; Mental DMG +18%.',
  },
  'far-side-of-the-moon': {
    name: 'Gravitide',
    text: [
      'CRIT Rate +15%. The wearer’s Redirect Skill DMG +28%.',
      'For 15s after casting a Redirect Skill, the wearer’s Basic Attack DMG +28% and Lakshana DMG +20%.',
    ],
    max: 'CRIT Rate +27%; Redirect Skill and Basic Attack DMG +56%; Lakshana DMG +40%.',
  },
  'fluff-of-fearlessness': {
    name: 'Popping Candy',
    text: ['After the wearer uses their Ultimate, their ATK +25% for 10s. This effect does not stack.'],
    max: 'ATK +45%.',
  },
  'fluff-of-ferocity': {
    name: 'Knight’s Candy',
    text: ['Each time the wearer scores a critical hit, their CRIT DMG +4% for 10s (up to 10 stacks). Adding a stack refreshes the duration.'],
    max: 'CRIT DMG +7.2% per stack.',
  },
  'fluff-of-finesse': {
    name: 'Thief’s Candy',
    text: ['Each time the wearer performs a Critical Dodge, their DMG dealt +8% for 10s (up to 3 stacks). Adding a stack refreshes the duration.'],
    max: 'DMG dealt +14.4% per stack.',
  },
  'fluff-of-fleetness': {
    name: 'Motor Candy',
    text: ['While the wearer is the current character, their ATK +5% every second (up to 5 stacks). The stacks reset when the wearer returns to standby.'],
    max: 'ATK +9% per stack.',
  },
  'fluff-of-fortitude': {
    name: 'Jawbreaker’s Candy',
    text: ['The wearer’s DMG dealt +22%, rising to +28% against enemies below 50% HP.'],
    max: 'DMG dealt +38%, or +52% against enemies below 50% HP.',
  },
  'good-boys-grand-adventure': {
    name: 'Morphix',
    text: [
      'Charge Efficiency +18%.',
      'When the wearer uses their Ultimate, all team members’ ATK +10% for 20s. If enemies are hit by the Ultimate’s interrupt effect, all team members gain another +6% ATK. Effects of the same name don’t stack.',
    ],
    max: 'Charge Efficiency +30%; team ATK +16%, plus another +10%.',
  },
  'hethereaus-keeper': {
    name: 'Justice Executioner',
    text: [
      'ATK +15%. DMG dealt to bosses +15%.',
      'Unlocks the Arc Effect “Officer Whisker”: summons a helper that attacks continuously for 30s, each attack dealing 100% of the wearer’s ATK. 60s cooldown.',
    ],
    max: 'ATK +25%; boss DMG +25%; Officer Whisker attacks deal 200% ATK.',
  },
  'marching-beyond-time': {
    name: 'Time Beyond Time',
    text: [
      'ATK +16%.',
      'After using a Redirect Skill, the wearer enters the “Wastelab” state and clears their Wastetime stacks. Each teammate Redirect or Support Skill grants a Wastetime stack (up to 3).',
      'An Ultimate used in Wastelab consumes all stacks for Ultimate CRIT DMG +24%, plus +8% per stack consumed. Consuming 3 stacks at once also ignores 12% of enemy DEF for 70s.',
    ],
    max: 'ATK +32%; Ultimate CRIT DMG +48%, plus +16% per stack; ignores 24% DEF.',
  },
  'raging-flames': {
    name: 'Headless Rider',
    text: [
      'Lakshana Esper Ability DMG +15%.',
      'Using an Ultimate raises the wearer’s Redirect Skill and Ultimate DMG +10% for 10s. While it’s active, each Redirect Skill adds another +5% Redirect Skill DMG (up to 2 stacks).',
    ],
    max: 'Lakshana Esper Ability DMG +25%; Redirect Skill and Ultimate DMG +20%; +9% per Redirect Skill stack.',
  },
  'ravenous-blade': {
    name: 'Cursed Blade - Soulbound',
    text: [
      'CRIT Rate +16%.',
      'When the wearer deals Incantation DMG, their CRIT DMG +9% for 15s (up to 7 stacks, at most 1 stack every 0.3s). Triggering it again resets the duration.',
    ],
    max: 'CRIT Rate +32%; CRIT DMG +18% per stack.',
  },
  'ready-ready': {
    name: 'Commander Tiger Talisman',
    text: [
      'ATK +15%.',
      'Using a Redirect Skill or Ultimate raises the wearer’s Basic Attack and Critical Riposte DMG +15% for 15s (up to 2 stacks).',
      'A Redirect Skill grants the “Left Tiger Talisman” and an Ultimate grants the “Right Tiger Talisman”. Getting the other talisman within 15s unlocks the Arc Effect “Commander Tiger Talisman”: DMG dealt to bosses +10% for 10s.',
    ],
    max: 'ATK +30%; Basic Attack and Critical Riposte DMG +30% per stack.',
  },
  'reality-refuge': {
    name: 'Swallowtail',
    text: [
      'Anima Esper Ability DMG +15%.',
      'The wearer’s Attachment DMG +10%. After using an Ultimate, the bonus becomes +20% for 6s. This effect does not stack.',
    ],
    max: 'Anima Esper Ability DMG +25%; Attachment DMG +15%, or +30% after an Ultimate.',
  },
  'song-of-the-whale': {
    name: 'Deep Blue Sorrow',
    text: [
      'ATK +12%. The wearer’s DMG dealt to Broken enemies +12%.',
      'Defeating an enemy while it’s Broken restores 30% of the wearer’s HP. Can trigger once every 30s.',
    ],
    max: 'ATK +20%; DMG to Broken enemies +20%.',
  },
  'stellar-veil': {
    name: 'Aqua Astra',
    text: [
      'The wearer’s Psyche Esper Ability DMG +12%.',
      'When the wearer deals Psyche Esper Ability DMG, their CRIT DMG +2% for 5s (up to 10 stacks, at most 1 stack every 0.1s).',
    ],
    max: 'Psyche Esper Ability DMG +21%; CRIT DMG +3.6% per stack.',
  },
  'tears-beneath-the-mask': {
    name: 'Nestbound Bird',
    text: ['When the wearer hits an enemy with their Ultimate, it inflicts “Warning Gaze”: the enemy’s DMG dealt −18% for 20s. This effect does not stack.'],
    max: 'Enemy DMG dealt −30%.',
  },
  'the-last-rose': {
    name: 'Bohemian Rose',
    text: [
      'ATK +14%.',
      'Each time the wearer deals DoT, they gain 1 stack of “Chaos Thorn”: CRIT DMG +6% for 3s (up to 10 stacks, at most once every 0.3s). Adding a stack refreshes the duration. Using a Redirect Skill grants 10 stacks at once.',
      'Damaging a Broken enemy extends its Broken state by 3s (once per Broken state per enemy).',
    ],
    max: 'ATK +28%; CRIT DMG +12% per Chaos Thorn stack.',
  },
  'the-rain-that-shook-the-world': {
    name: 'Hypervortex',
    text: [
      'The wearer’s Cosmos Esper Ability DMG from Redirect Skills and Ultimates +30%.',
      'After using a Redirect Skill, the wearer’s Cycle Intensity +36 for 15s. Triggering it again refreshes the duration.',
    ],
    max: 'Cosmos Esper Ability DMG +42%; Cycle Intensity +72.',
  },
  'the-wrong-gate': {
    name: 'Reverie Gate',
    text: [
      'ATK +16%.',
      'When the wearer heals, allies’ DMG dealt +15% and the wearer’s Anima DMG +30% for 20s. Triggering it again resets the duration. Only one copy of this effect works per team.',
    ],
    max: 'ATK +32%; allies’ DMG +30%; Anima DMG +60%.',
  },
  'voice-of-the-voyager': {
    name: 'Golden Record',
    text: [
      'ATK +24%. The wearer’s Support Skill CRIT DMG +66%.',
      'Dealing DMG with a triggered Support Skill raises the wearer’s Ultimate CRIT DMG +22% for 3s (up to 3 stacks). Triggering it again resets the duration.',
    ],
    max: 'ATK +48%; Support Skill CRIT DMG +132%; Ultimate CRIT DMG +44% per stack.',
  },
  'whats-desired': {
    name: 'Golden Fleece',
    text: [
      'The wearer’s Lakshana DMG +20%.',
      'When the wearer casts a Redirect Skill or Ultimate, their CRIT DMG +40% for 20s. Triggering it again resets the duration.',
    ],
    max: 'Lakshana DMG +40%; CRIT DMG +80%.',
  },
  'your-happiness-is-priceless': {
    name: 'Nacupeda',
    text: [
      'HP +24%.',
      'When the wearer uses their Ultimate, one of these happens at random (once every 30s): the team member with the lowest HP % recovers 20% of their max HP; the wearer gains a shield worth 20% of their max HP for 15s; or all team members recover 10% HP.',
    ],
    max: 'HP +40%; heal 40%; shield 40%; team heal 20%.',
  },
  'youthful-fantasy': {
    name: 'Black Tome',
    text: [
      'Break Intensity +60.',
      'The Black Tome starts sealed by two chains. Each Support Skill used by any team member breaks one. Once both are broken, the Black Tome is summoned for 20s and marks one enemy every 5s.',
      'The wearer’s Chaos Esper Ability DMG against the marked enemy +20%. When the marked enemy takes Break DMG, the Black Tome deals Chaos Esper Ability DMG equal to 200% of the wearer’s ATK.',
    ],
    max: 'Break Intensity +88; DMG vs marked enemy +36%; Black Tome hit 320% ATK.',
  },
  // A and B-rank Arcs (added Dec 2026): effects and the M1 → M5 values from the
  // Arc lists on allthings.how and Game8 (they agree), and Failing You, Heavy in
  // My Heart from GameTrek. Passive names are left out where no source gives them.
  'a-time-will-come': {
    text: [
      "When the team has at least 3 different Esper types, the wearer’s ATK +10%, DEF +10% and HP +10%.",
    ],
    max: "ATK, DEF and HP +18% each.",
  },
  'call-of-the-twisted-city': {
    text: [
      "After the wearer casts a Redirect Skill, Healing Bonus +12% for 10s. Doesn’t stack.",
    ],
    max: "Healing Bonus +20%.",
  },
  'clear-skies': {
    text: [
      "Anima DMG dealt by the wearer’s Redirect Skill and Ultimate +20%.",
    ],
    max: "Anima DMG +35%.",
  },
  'cosmos-daze-wild-reverie': {
    text: [
      "After the wearer casts a Support Skill, DMG +18% for 10s (once every 20s).",
    ],
    max: "DMG +30%.",
  },
  'drawn-blade': {
    text: [
      "Each Parry Attack deals extra Incantation DMG equal to 200% of the wearer’s ATK.",
    ],
    max: "Extra Incantation DMG equal to 320% of ATK.",
  },
  'failing-you-heavy-in-my-heart': {
    name: "Spider Knowledge Collector",
    text: [
      "When the wearer deals damage with a Basic Attack, they gain 1 stack of Spider Knowledge (up to 8, once every 0.5s).",
      "When the wearer casts their Ultimate, all stacks are consumed: the whole team’s ATK +1% per stack for 10s, up to 8 stacks.",
      "With all 8 stacks consumed, the whole team’s ATK +2% more.",
    ],
    max: "ATK +1.6% per stack, and +3.2% more at 8 stacks.",
  },
  'mind-royale': {
    text: [
      "Casting a Redirect Skill restores 10 Ultimate Energy (once every 20s).",
    ],
    max: "Restores 18 Ultimate Energy.",
  },
  'oraora': {
    text: [
      "Each Basic Attack hit gives Basic Attack DMG +2%, up to 10 stacks (each timed on its own).",
    ],
    max: "Basic Attack DMG +3.6% per stack.",
  },
  'shiny-days': {
    text: [
      "Break Intensity +48.",
      "DMG +10% against Broken enemies.",
    ],
    max: "Break Intensity +84, DMG +18% against Broken enemies.",
  },
  'the-fools-spring': {
    text: [
      "ATK +18% while the wearer has a Shield.",
    ],
    max: "ATK +30%.",
  },
  'the-forgotten': {
    text: [
      "ATK +20% while the wearer is above 50% HP.",
      "DEF +20% while the wearer is at or below 50% HP.",
    ],
    max: "ATK +36% / DEF +36%.",
  },
  'the-good-the-bad-the-bitter': {
    text: [
      "When the wearer takes damage, DEF +26% for 10s (once every 20s).",
    ],
    max: "DEF +46%.",
  },
  'the-great-thief': {
    text: [
      "When the team has 3 or more Espers of one type, allies of that type get Break Intensity +70.",
    ],
    max: "Break Intensity +126.",
  },
  'time-bandit': {
    text: [
      "After the wearer casts a Redirect Skill, Break Intensity +90 for 50s. Doesn’t stack. Also summons Picky to open nearby locks.",
    ],
    max: "Break Intensity +162.",
  },
  'umbrella': {
    text: [
      "HP +10%.",
      "While the wearer is above 50% HP, Shields they give are 10% stronger.",
    ],
    max: "HP +18%, Shields 18% stronger.",
  },
  'watch-your-heads': {
    text: [
      "ATK +10% and Lakshana DMG +10% against enemies with Remora or Stain.",
    ],
    max: "ATK +18%, Lakshana DMG +18%.",
  },
  'be-happy': {
    text: [
      "Defeating an enemy restores 12% of the wearer’s HP (once every 20s).",
    ],
    max: "Restores 20% HP.",
  },
  'dangerous-game': {
    text: [
      "When the wearer reduces an enemy’s Break, Break Intensity +60 for 10s (once every 20s).",
    ],
    max: "Break Intensity +84.",
  },
  'first-step-to-success': {
    text: [
      "After the wearer casts a Redirect Skill, ATK +12% for 10s (once every 20s).",
    ],
    max: "ATK +16%.",
  },
  'real-music': {
    text: [
      "Redirect Skill DMG +12%.",
    ],
    max: "Redirect Skill DMG +16%.",
  },
  'us': {
    text: [
      "Basic Attack DMG +12%.",
    ],
    max: "Basic Attack DMG +16%.",
  },
};
