// The game's own names in plain words, per Esper: [name, kind, what it is,
// another spelling]. And CHANGES: why the same button does something else.
// Rewritten from skills.js, passives.js and playstyle.js (sources in SOURCES.md).
export const KINDS = {
  Meter: 'fills up as you fight; full, or full enough, it unlocks something',
  Charge: 'a few points you save and spend',
  Mark: 'sits on the enemy',
  Buff: 'makes your team or this Esper stronger',
  Mode: 'changes what the buttons do for a while',
  Move: 'one attack',
  Zone: 'an area on the ground',
  Helper: 'fights next to you',
  Reaction: 'what two elements do together on the Esper Cycle',
};

// Used in many kits.
const COMMON = [
  ['Blossom', 'Reaction', 'Cosmos and Anima. Leaves Vita Buds that shoot at enemies.'],
  ['Remora', 'Reaction', 'Cosmos and Lakshana. Slows the enemy for a few seconds.'],
  ['Charge', 'Reaction', 'Blossom and Remora together: when Vita Buds hit an enemy in Remora, whoever is on the field gains Ultimate Energy.'],
  ['Scorch', 'Reaction', 'Incantation and Chaos. Burns the enemy over time.'],
  ['Nova', 'Reaction', 'Chaos and Psyche. A mark that deals big Mental DMG when it ends, after 5 seconds.'],
  ['Discord', 'Reaction', 'Nova and Scorch together. Takes away part of the enemy’s Break bar.'],
  ['Hexed', 'Reaction', 'Anima and Incantation. Their hits on the enemy add 20% follow-up damage.'],
  ['Stain', 'Reaction', 'Psyche and Lakshana. The enemy takes 20% more Psyche and Lakshana DMG.'],
  ['Vita Buds', 'Helper', 'Flowers left by Blossom that shoot at enemies.', 'Vita Bud'],
  ['Vita Pistils', 'Move', 'The shots a Vita Bud fires.', 'Vita Pistil'],
];

const OWN = {
  nitsa: [
    ['Scattered Thoughts', 'Meter', 'Up to 100. Redirect gives 30 and the full Attack combo about 40. When it’s full, Redirect puts her in Hyperempathy.'],
    ['Hyperempathy', 'Mode', 'Redirect becomes three heavy strikes. Swap out and you lose the ones you haven’t used.'],
    ['Condensed Emotion', 'Charge', 'Up to 3, one per strike in Hyperempathy. Hold Attack to spend them all, or swap out and let teammates’ skills spend them.'],
    ['Renewed Resolve', 'Buff', 'From holding Attack. Makes her next Ultimate’s Mental DMG stronger. Lasts 60 seconds.'],
    ['Reforged Self', 'Buff', 'From teammates’ skills. Makes her next Ultimate’s Psyche DMG stronger. Lasts 60 seconds.'],
    ['Sow Fear', 'Skill', 'Her normal Redirect.'],
    ['Dread Manifest', 'Move', 'The three Redirect strikes in Hyperempathy.'],
    ['Checkmate', 'Move', 'Hold Attack with Condensed Emotion: the big burst.'],
    ['Fractured Psyche', 'Move', 'The hit she does from the back when a teammate uses a skill.'],
    ['Dreadforms', 'Helper', 'Her monsters. They come with her Ultimate and the three strikes.'],
  ],
  baicang: [
    ['Power Words', 'Charge', 'Words that wait on the field until his Ultimate sets them all off.', 'Power Word'],
    ['Bless', 'Charge', 'The healing word, written by his attacks.'],
    ['Silence', 'Charge', 'The word written by Redirect after a dodge.'],
    ['Objurgate', 'Charge', 'The word written by Redirect after some of his attacks.'],
  ],
  blackbird: [
    ['Malice', 'Meter', 'Up to 60. Attacks and Redirect fill it. Her witch form uses it up.'],
    ['Forsaken Feather', 'Mark', 'From her Redirect. Birds keep attacking the enemy, even after you swap out.'],
    ['Witch form', 'Mode', 'After her Ultimate: heavy damage, and nothing interrupts her.'],
  ],
  chaos: [
    ['Crime', 'Meter', 'Up to 1,000. Attacks fill it, and it fills fast after his Ultimate. Hold Attack to spend it.'],
    ['Final Verdict', 'Move', 'Hold Attack at full Crime. His biggest hit. You can start holding at about 850.'],
    ['Warrant', 'Mark', 'From Redirect and the Ultimate. The enemy takes more damage.'],
    ['Dread Echo', 'Mode', 'After his Ultimate: Crime fills fast.'],
  ],
  chiz: [
    ['Grain', 'Charge', 'Attacks collect it. Redirect turns it into damage.'],
    ['Grain Market', 'Mode', 'About 7 seconds after her Ultimate. A price goes up and down, and Redirect hits harder when it’s high.'],
  ],
  daffodill: [
    ['Resonance', 'Charge', 'Up to 2, one per teammate’s Support Skill. At 2, her Redirect is much stronger.'],
    ['Echoes', 'Move', 'Her stronger, faster Redirect at 2 Resonance.'],
    ['Phantom Step', 'Charge', 'Two from her Ultimate. Each goes off when you swap to her.', 'Phantom Steps'],
    ['Insight', 'Mark', 'Left by her Ultimate.'],
  ],
  zero: [['Divide by Zero', 'Ultimate', 'The sword sweep.']],
  fadia: [['Lilith state', 'Mode', 'After her Ultimate: Attack becomes strong hits that grow with her Max HP.']],
  hathor: [
    ['Express Delivery Power', 'Meter', 'Hold Redirect to fill it, about 10 ticks. It makes her next moves stronger.'],
    ['Emergency Delivery', 'Mode', 'After her Ultimate: faster, more ATK, and a stronger Redirect.'],
    ['Cyclone Strike', 'Move', 'The stronger Redirect after her Ultimate. You get three.'],
  ],
  hotori: [
    ['Time Stop', 'Mode', 'During her Ultimate. Enemies and the timer freeze, and you can’t swap.'],
    ['World’s Tide', 'Ultimate', 'Stops time and replays the skills you recorded.'],
  ],
  iroi: [['Imagination', 'Meter', 'Attacks, tapped Redirects and her Support Skill fill it. Makes her Ultimate or a held Attack stronger.']],
  jiuyuan: [
    ['Lethal Rose Pact', 'Mark', 'The bind on an enemy, from Redirect or the 5th attack. Her Ultimate sets off every one.'],
    ['Fatal Rose Pact', 'Mark', 'The bind on an enemy; hitting them again gives an extra hit.'],
    ['Rose Pact Bullets', 'Charge', 'Up to 6, from attacks and Redirect. Hold Attack to fire them.'],
  ],
  lacrimosa: [
    ['Nightmare', 'Mark', 'Damage over time that stacks. Everything she does adds it.'],
    ['Red Jelly', 'Mode', 'Her ranged stance. The Ultimate is a car in this one, a truck with the pan.'],
    ['Morning Tomato', 'Skill', 'Her Redirect: a thrown helper that hits around it.'],
    ['Tomato Metal', 'Move', 'One of her normal combos.'],
    ['Tomato Percussion', 'Move', 'One of her normal combos.'],
  ],
  linko: [
    ['Xiaozhen', 'Helper', 'Her partner, who attacks along with you.'],
    ['Synced Strikes', 'Move', 'A teammate attacks together with her, and the enemy’s RES to their element drops.', 'Synced Strike'],
    ['Modulation', 'Meter', 'Attacks fill it, for synced follow-ups.'],
    ['Resonance Field', 'Zone', 'From her Ultimate. Links up to 3 teammates to her attacks.'],
  ],
  nanally: [
    ['Underboss', 'Helper', 'Called by her Ultimate. He follows up on your attacks a set number of times.'],
    ['Ichi-daime’s Authority', 'Mode', 'The time after her Ultimate, while Underboss is out.'],
  ],
  sakiri: [
    ['Kiroumaru', 'Helper', 'The creature she rides. It eats weak enemies.'],
    ['Suppresses', 'Mark', 'Pins the enemy in place.'],
  ],
  shinku: [
    ['Defiant Spirit', 'Meter', 'Attacks, Redirect and perfect dodges fill it. Her Ultimate spends it.'],
    ['Surging Crimson', 'Mode', 'After her Ultimate: attack until the stronger Redirect lights up.'],
  ],
  zankou: [
    ['Illusion Form', 'Mode', 'From the stronger Redirect, 8 seconds. Swapping out ends it.', 'Illusion'],
    ['Heartwrench', 'Mark', 'Attacks during Illusion stack it. Aim for 10.'],
    ['Hunt', 'Charge', 'From the last hit of her combo.'],
    ['Vile Ash', 'Mark', 'Left by her first Ultimate.'],
    ['Bloodfeast Reverie', 'Move', 'Her first Ultimate. It gets the second one ready for free.'],
    ['Inferno Flamenco', 'Ultimate', 'Her second Ultimate, the big one.'],
  ],
  akane: [
    ['String Energy', 'Meter', 'Up to 30. Attacks fill it, the 4th hit most. At 30, Redirect becomes the big one.'],
    ['Synced Resonance', 'Move', 'Her Redirect at 30 String Energy.'],
    ['Overtone', 'Mark', 'From a tapped Redirect, on one enemy.'],
    ['Reverb Field', 'Zone', 'From a held Redirect: marks everyone inside.'],
    ['Solo Cadenza', 'Mode', 'After her Ultimate. Press it again after about 4 seconds for the bigger hit.'],
    ['Sonic Boom', 'Ultimate', 'The first big hit.'],
  ],
  elyms: [
    ['Connection', 'Meter', 'Weak, Medium, Strong. The higher it is, the stronger her Ultimate. Her Ultimate sets it back to Weak.'],
    ['Optical Illusion', 'Charge', 'Makes her last Redirect stronger. Lasts 15 seconds.'],
    ['Goodbye to You', 'Move', 'The Redirect after three attacks. Takes Connection to Strong.'],
    ['Intermittent Existence', 'Move', 'The second Redirect press. Takes Connection to Medium.'],
    ['Crosstalk', 'Move', 'Her three-hit Attack at Medium or Strong.'],
    ['On the Line', 'Mode', 'After her Ultimate: she keeps hitting from off the field.'],
    ['Remembrance', 'Move', 'Those off-field hits.'],
    ['Dreamworn Terminal', 'Helper', 'Her phone, which does the attacking.'],
  ],
  exe: [
    ['Frames', 'Meter', 'Hits fill it, faster at a higher Rating. Every 10 can become a Digital Echo.'],
    ['Rating', 'Meter', 'B, A, S, SS, SSS. Goes up as you hit, use skills and dodge well; drops when he’s hit.'],
    ['Digital Echoes', 'Helper', 'Copies that hit the enemy. Each costs 10 Frames.', 'Digital Echo'],
    ['Echo', 'Helper', 'A copy that hits the enemy.', 'Echoes'],
    ['Shader Compile', 'Mode', 'The 15 seconds after his Ultimate. All his attacks can make Echoes.'],
    ['Network Penetration', 'Move', 'Hold Attack. During Shader Compile it finishes weak enemies.'],
  ],
  ellie: [
    ['Applause', 'Meter', 'Up to 120. Redirect gives 40 and each teammate’s reaction 20. Her Ultimate spends it all, and more is better.'],
    ['Spotlight', 'Mark', 'On up to 5 enemies, from her Ultimate. Your team’s skill damage on them is partly copied.', 'Spotlight Targets'],
    ['Spotlight Target', 'Mark', 'An enemy in her Spotlight.'],
    ['String Stage', 'Mode', 'After her Ultimate: she copies part of your team’s Redirect and Ultimate damage.'],
    ['Showstopper', 'Buff', 'On whoever is on the field when her Ultimate goes off, for 20 seconds.'],
    ['Scene Changes', 'Charge', 'One after her Ultimate: your next swap to a matching teammate reacts for free.', 'Scene Change'],
    ['Intermezzo', 'Skill', 'Her Redirect.'],
    ['Crimson Knight', 'Helper', 'Her dance partner, who does the hitting.'],
    ['String DMG', 'Move', 'The copied damage.'],
  ],
  adler: [
    ['Karma', 'Charge', 'From attacks and the Ultimate. His Redirect spends it. It has a cap, so don’t overfill it.'],
    ['Sunya', 'Helper', 'Phantoms that charge at enemies.', 'Sunyas'],
  ],
  aurelia: [['jellyfish', 'Helper', 'They shoot at enemies, and she can ride one while you hold dodge.']],
  edgar: [
    ['Key of Truth', 'Charge', 'Up to 3. Each makes his Ultimate last 1 second longer.', 'Key'],
    ['Finnegan’s Vigil', 'Zone', 'The healing area from his Ultimate.'],
  ],
  haniel: [
    ['Hootie', 'Helper', 'Stays after you swap out. Every 4 hits by whoever is on the field, he attacks an area.'],
    ['Ensemble', 'Move', 'Hootie’s area attack.'],
    ['Symphony', 'Move', 'The stronger one, during her Ultimate.'],
    ['Plot Armor', 'Charge', 'Up to 4. Makes her charged cannon bounce more.'],
  ],
  mint: [],
  skia: [
    ['Fang Thrusts', 'Move', 'Shadow bites that chase enemies during his attacks.', 'Fang Thrust'],
    ['The Pack', 'Ultimate', 'Shadow waves, then 15 seconds of stronger Fang Thrusts.'],
    ['Shadow Hound', 'Mode', 'From his Redirect. Run into marked enemies. Hits still hurt you.'],
  ],
};

/** An Esper's own names first, then the reaction names most kits mention. */
export const ownTerms = (id) => OWN[id] ?? [];
export const termsOf = (id) => {
  const own = ownTerms(id);
  const have = new Set(own.map((t) => t[0]));
  return [...own, ...COMMON.filter((t) => !have.has(t[0]))];
};

// [button, when, what happens]
export const CHANGES = {
  nitsa: [
    ['Redirect', 'Scattered Thoughts are full', 'enters Hyperempathy'],
    ['Redirect', 'in Hyperempathy', 'three heavy strikes'],
    ['Hold Attack', 'with Condensed Emotion', 'the big burst; three is best'],
  ],
  baicang: [
    ['Redirect', 'right after a dodge', 'hits one enemy and writes Silence'],
    ['Redirect', 'after attacks', 'hits an area and writes Objurgate'],
  ],
  blackbird: [
    ['Redirect', 'after 5 attacks in witch form', 'the stronger one'],
    ['Ultimate', 'in witch form', 'starts the second part'],
  ],
  chaos: [
    ['Hold Attack', 'about 850 Crime or more', 'the big hit'],
    ['Hold Attack', 'less than that', 'nothing big yet: keep attacking'],
  ],
  chiz: [
    ['Redirect', 'the market is up', 'hits harder'],
    ['Redirect', 'held', 'spends half your Grain at once'],
  ],
  daffodill: [
    ['Redirect', '2 Resonance', 'much stronger and faster'],
    ['Swap in', 'after her Ultimate', 'sets off a Phantom Step, twice'],
  ],
  fadia: [['Attack', 'after her Ultimate', 'strong hits that grow with Max HP']],
  hathor: [
    ['Redirect', 'held', 'fills her power; it hits wider and follows the enemy'],
    ['Redirect', 'after her Ultimate', 'the stronger one, three times'],
  ],
  hotori: [
    ['Redirect', 'any time', 'starts 5 seconds of recording'],
    ['Ultimate', 'after recording', 'plays the skills back; with nothing recorded there’s nothing to replay'],
  ],
  iroi: [
    ['Redirect', 'tapped', 'heals and buffs the team'],
    ['Redirect', 'held', 'turns your team into lambs who can’t act'],
    ['Hold Attack', 'with Imagination', 'a stronger attack'],
  ],
  jiuyuan: [
    ['Hold Attack', 'with bullets', 'fires them into the bound enemy'],
    ['Ultimate', 'nobody is bound', 'much weaker: use Redirect first'],
  ],
  lacrimosa: [
    ['Attack', 'pan or jelly', 'close hits or shots'],
    ['Ultimate', 'pan or jelly', 'a truck or a car'],
  ],
  linko: [
    ['Redirect', 'any time', 'you pick the teammate who attacks with her'],
    ['Redirect', 'during her Ultimate', 'sets off everyone’s strikes'],
  ],
  nanally: [['Hold Attack', 'after the 5-hit combo', 'three more hits']],
  sakiri: [['Attack', 'on a weak enemy', 'Kiroumaru can eat it']],
  shinku: [
    ['Redirect', 'lit up during Surging Crimson', 'the stronger one'],
    ['Ultimate', 'during Surging Crimson', 'the finisher, which ends it'],
  ],
  zankou: [
    ['Redirect', 'right after attacks, a dodge counter or Hold Attack', 'the stronger one, with Illusion'],
    ['Redirect', 'after anything else', 'the plain one, with no Illusion'],
    ['Ultimate', 'after the first', 'the second one, for free'],
  ],
  akane: [
    ['Redirect', 'tapped', 'marks one enemy'],
    ['Redirect', 'held', 'marks everyone in an area'],
    ['Redirect', '30 String Energy', 'the big one'],
    ['Ultimate', 'again, about 4 seconds later', 'a second, bigger hit'],
  ],
  elyms: [
    ['Redirect', '1st press', 'an area hit'],
    ['Redirect', '2nd press', 'takes Connection to Medium'],
    ['Redirect', 'after three attacks', 'takes Connection to Strong'],
  ],
  exe: [
    ['Attack', 'with 10 Frames', 'the last hit also makes a Digital Echo'],
    ['Hold Attack', 'during his Ultimate', 'finishes non-bosses under 15% HP'],
  ],
  ellie: [['Swap out', 'after her Ultimate, to a matching element', 'reacts for free, at any Cycle Energy']],
  aurelia: [
    ['Dodge', 'tapped', 'a normal dodge'],
    ['Dodge', 'held, with 40 Stamina', 'rides a jellyfish'],
  ],
  edgar: [['Redirect', 'held', 'keeps healing; let go and it stops']],
  haniel: [['Hootie', 'during her Ultimate', 'his area attack is stronger']],
  mint: [
    ['Attack', 'tapped', 'a combo on one enemy'],
    ['Attack', 'held', 'a spin through groups'],
    ['Redirect', 'during the spin', 'cancels it and can parry'],
  ],
  skia: [['Run', 'after his Redirect', 'bites the marked enemies as you pass through']],
};
