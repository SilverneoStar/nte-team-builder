// How an Esper plays, summarised from players' notes the project owner passes
// on. Shown on the Overview tab of a character's page as short points.
export const PLAYSTYLE = {
  // CN players' notes (Dec 17, 2026), 轩儿Zero's build guide, and the release
  // guides on Icy Veins, Inven Global and Mobalytics (Dec 22-23, 2026); bar count,
  // Nova timing and the Sakiri opener from gateoo's video guide (Dec 27, 2026).
  nitsa: {
    source: 'From CN players, 轩儿Zero’s guide, the 1.6 release guides and gateoo’s video guide.',
    points: [
      ['Fill up', 'Sow Fear gives 30 Scattered Thoughts and a full Basic Attack combo about 40. At 100, her Redirect Skill puts her in Hyperempathy, where 3 Dread Manifest strikes give 3 Condensed Emotion. Don’t switch out before the third.'],
      ['Count the bar', 'The five Basic Attacks give 4, 6, 8, 12 and 10, so Redirect, full combo, Redirect is exactly 100. A Dodge Counter gives 8: use one instead of the fifth hit and you stop at 98, one attack short.'],
      ['Main DPS', 'Stay on field and hold Basic Attack (Checkmate). It spends all your Condensed Emotion on a burst of Mental DMG and gives as many Renewed Resolve, which boost her Ultimate’s Mental DMG.'],
      ['Sub-DPS', 'Swap out and let teammates use 3 Redirect or Support Skills. Each spends 1 Condensed Emotion on Psyche DMG and gives 1 Reforged Self, which boosts her Ultimate’s Psyche DMG.'],
      ['Mix both', 'You can split the 3 between both routes, but Checkmate always spends whatever is left. On rotations without her Ultimate, build both kinds evenly: they last 60s.'],
      ['Rotation', 'Redirect, 5 Basic Attacks, Redirect; at 100, Redirect to enter Hyperempathy, 3 more for Dread Manifest, hold Basic Attack, Ultimate, then Basic Attacks to fill the Esper Cycle and swap.'],
      ['Nova', 'Bring a Chaos teammate: entering Hyperempathy then applies Nova by itself. When Nova ends she deals an extra hit of Mental DMG based on the DMG dealt during it, then applies Nova once more.'],
      ['Nova timing', 'Set Nova off just before your big hits, since its extra hit grows with the DMG dealt while it lasts. Another Nova during those 5s ends the first one early. Next to Blackbird, gateoo’s guide says only the stronger of the two extra hits counts (hers, 20%).'],
      ['Quick swap', 'During the normal combo you can swap out as the fourth hit starts, act with a teammate and return for the fifth. Come back too late and the combo restarts. In Hyperempathy, stay until the third strike.'],
      ['Team opener', 'With Blackbird, Daffodill and Iroi: Blackbird’s Redirect, swap to Daffodill for Nova and use hers, Iroi’s, then Nitsa’s. Fire the three teammates’ Ultimates, then run Nitsa’s rotation.'],
      ['Sakiri opener', 'With Daffodill, Sakiri and Iroi: Nitsa’s Redirect, Iroi’s Redirect, Sakiri’s Ultimate and Redirect, Daffodill’s Ultimate and Redirect, Iroi’s Ultimate and a held Basic Attack. Touch Daffodill, then swap to Nitsa for the full combo and her rotation.'],
      ['3 awakenings', 'Any 3 awakenings: she starts each battle with 3 Renewed Resolve and 3 Reforged Self, and her Ultimate’s base hits and stacks hit 1.4× harder.'],
      ['6 awakenings', 'All 6: free Renewed Resolve from Sow Fear and her Support Skill, and free Reforged Self from every teammate Support Skill or Ultimate. Both fill to 5 every rotation, so she is main and sub-DPS at once. Linko is a strong enabler here.'],
    ],
  },
  // Everyone else (Dec 23, 2026): written for this site from the kits in
  // skills.js and passives.js, with rotations checked against current community
  // guides (see SOURCES.md).
  baicang: {
    points: [
      ['Main DPS', 'He spends his own HP to deal damage, so bring a shield or healer: Adler, Fadia or Iroi.'],
      ['Power Words', 'Basic Attacks write Bless (heals). A dodge into his Redirect Skill writes Silence, and after Formless or Unrestrained Words it writes Objurgate. His Ultimate sets them all off, so stock up first.'],
      ['Rotation', 'Adler or Haniel: Ultimate, Redirect. Sakiri: held Redirect, Ultimate. Daffodill: Ultimate, Redirect. Baicang: swap in for Scorch, then Basic Attacks, Redirect and Ultimate. On a lone boss, dodge into the Redirect instead.'],
      ['Execute', 'His Ultimate finishes enemies under 10% HP (5% for bosses). On a boss near 25%, hold it to land the kill.'],
      ['Scorch', 'Get Scorch on the enemy before his first Power Word, because his Passive 1 adds a second Scorch each time one appears.'],
    ],
  },
  blackbird: {
    points: [
      ['Two jobs', 'Main DPS with her Ultimate form, or support: her Redirect Skill fills the Esper Cycle at once and leaves birds that keep attacking off-field.'],
      ['Malice', 'Attacks and her Redirect Skill build it (up to 60). Fill it before her Ultimate.'],
      ['Rotation', 'Redirect, swap to a Chaos or Lakshana teammate for Nova or Stain. Come back with her Ultimate, do 5 Basic Attacks, then the enhanced Redirect it unlocks and a charged attack; repeat up to 3 times.'],
      ['Finish', 'Press her Ultimate again for the second part, do 5 more Basic Attacks to refill Malice, and swap for the next reaction.'],
      ['As support', 'Redirect, swap out, and save her Ultimate for its team ATK buff.'],
    ],
  },
  chaos: {
    points: [
      ['Crime', 'Basic Attacks build it, and his Ultimate builds it fast. Hold Basic Attack at 1,000 for Final Verdict; you can start holding at about 850 because the wind-up fills the rest.'],
      ['Warrant', 'His Redirect Skill and Ultimate mark enemies to take more damage. Keep it on, and refresh it just before it ends.'],
      ['Remora', 'His Passive 1 makes Remora explode when it ends, so don’t reapply Remora early.'],
      ['Rotation', 'Blackbird: Redirect, Ultimate. Hathor: Ultimate, Redirect. Zero: Ultimate, Redirect. Chaos: Redirect, Ultimate, then Final Verdicts while Stain is up. Swap back to the others as their skills return.'],
    ],
  },
  chiz: {
    points: [
      ['Grain', 'Basic Attacks collect Grain; her Redirect Skill turns it into damage. Hold it to spend half at once, handy for finishing a boss.'],
      ['Market', 'Her Ultimate opens the Grain Market for about 7 seconds. Use the first Redirect when the market is positive and the rest at −5% or better; up to 4 can fit.'],
      ['Bad market', 'If it opens low, swap out, use a teammate’s quick skill and come back when it rises.'],
      ['Example order', 'Zero: Redirect. Chiz: Ultimate, 3 Redirects. Jiuyuan: Ultimate, Redirect, then Blossom with Zero. Zero: Redirect, Ultimate. Hathor: swap in for Charge, Ultimate. Chiz: 2 Redirects while Charge refills her Ultimate.'],
      ['Fons', 'Carry 1,000,000 Fons for the full bonus from Contemplative Cat.'],
    ],
  },
  daffodill: {
    points: [
      ['Quick swaps', 'She needs very little field time: come in, hit, leave. She’s there for burst damage and to break enemies.'],
      ['Resonance', 'Teammates’ Support Skills give her Redirect Skill stacks. At 2 it becomes Echoes, which hits much harder.'],
      ['Phantom Step', 'Her Ultimate gives 2 of them. Each goes off when you swap to her; parry with it to refill her Ultimate.'],
      ['Rotation', 'Ultimate, Redirect, swap to your main DPS. Swap back for the first Phantom Step, swap out, then do the second.'],
      ['Team', 'Bring Incantation and Psyche teammates: Discord makes enemies easier to break.'],
    ],
  },
  zero: {
    points: [
      ['Cycle battery', 'Zero’s Redirect Skill fills the Esper Cycle by itself. Use it, then swap to an Anima teammate for Blossom or a Lakshana one for Remora.'],
      ['Rotation', 'Swap in, Ultimate, Redirect, swap out. Basic Attacks are rarely worth the time.'],
      ['Watch out', 'The Redirect Skill pushes Zero back, so using the Ultimate right after it can miss. Ultimate first is safer.'],
      ['Charge teams', 'With both Anima and Lakshana teammates, Zero sets up Charge and heals whoever is on the field.'],
    ],
  },
  fadia: {
    points: [
      ['Protector', 'She takes part of the damage your team would take, down to 1 HP, so pair her with a main DPS who stays on field.'],
      ['Rotation', 'Redirect to mark the enemy with the most HP, then swap out. Mark again when the damage sharing runs out.'],
      ['Ultimate', 'It heals her and turns Basic Attacks into strong follow-ups that scale with Max HP. Save it for after she has lost a lot of HP.'],
      ['Nova', 'With a Chaos teammate, her Passive 1 takes Max HP from the target and gives it to your team when Nova ends.'],
    ],
  },
  hathor: {
    points: [
      ['Feathers', 'Hold her Redirect Skill to build Express Delivery Power. About 10 ticks fills it, so you don’t need the full hold.'],
      ['Rotation', 'Fill up with a held Redirect, swap out for Remora or Stain, then Ultimate and 3 enhanced Redirects (Cyclone Strike). Swap during the third.'],
      ['Remora', 'Her Passive 1 makes Remora last 12s and gives allies CRIT Rate against that target, so trigger it before your main damage.'],
      ['Energy', 'One full Redirect plus 2 charged attacks fills her Esper Cycle.'],
    ],
  },
  hotori: {
    points: [
      ['Record', 'Her Redirect Skill records teammates’ Redirect and Support Skills for 5 seconds, up to 3. Skills that are cancelled or run past the window don’t count.'],
      ['Replay', 'Her Ultimate stops time and plays them all back. It uses the basic form of each skill, and buffs that need the teammate on field won’t apply.'],
      ['Rotation', 'Hotori: Redirect to record. Zero: Ultimate, Redirect. Iroi or Jiuyuan: Ultimate, Redirect. Nanally: Redirect, Ultimate, and stay in until Hotori’s Ultimate is nearly ready. Then Hotori’s Ultimate.'],
      ['Time Stop', 'The fight timer pauses too, but you can’t swap until it’s over.'],
    ],
  },
  iroi: {
    points: [
      ['Support', 'No fixed rotation: use her Redirect Skill and Ultimate for healing and ATK, then swap to your main DPS.'],
      ['Tap, don’t hold', 'Holding her Redirect Skill turns teammates into lambs who can’t act. Tap it unless you’re playing her as the main DPS.'],
      ['Imagination', 'Basic Attacks, tapped Redirects and her Support Skill build it. Spend it on a held Basic Attack or a stronger Ultimate, which can revive a teammate.'],
      ['Charge teams', 'Trigger Blossom first, then Remora, then bring in your main DPS.'],
      ['ATK buff', 'It grows with her Base ATK (level and Arc), so ATK from modules doesn’t raise it.'],
    ],
  },
  jiuyuan: {
    points: [
      ['Bind, then fire', 'Her Redirect Skill, 5th Basic Attack and Blossom’s Vita Pistils bind enemies with Lethal Rose Pact. Hold Basic Attack to fire Rose Pact Bullets into them.'],
      ['Ultimate', 'It cashes in every Pact but doesn’t apply any, so use it only on bound enemies.'],
      ['Sub-DPS', 'Swap in, Redirect, Ultimate if the enemies are bound, swap out.'],
      ['Main DPS', 'Basic combo and Redirect for bullets (up to 6), wait for the mark on the enemy, fire, then Ultimate.'],
      ['Blossom', 'Her Passive 1 adds a Vita Bud and raises the limit to 6, so she fits best with a Cosmos teammate.'],
    ],
  },
  lacrimosa: {
    points: [
      ['Nightmare', 'Everything she does adds this damage over time. She works on field or from quick swaps.'],
      ['Two modes', 'Swap between pan (melee) and jelly (ranged). It also sets her Ultimate: truck in melee, car in ranged. The first 4 ranged hits are stronger; the 5th melee hit is faster.'],
      ['Rotation', 'Fadia or Haniel: Ultimate, Redirect. Sakiri: Ultimate, Redirect. Blackbird: Redirect, Ultimate. Lacrimosa: Basic Attacks to 10 Nightmare stacks, Ultimate, Redirect. Daffodill can take Blackbird’s place.'],
      ['Discord', 'Save it for a broken enemy: her Passive 1 then hits for an extra 400% ATK.'],
      ['Sakiri', 'Her Passive 1 raises all damage over time on Scorched enemies, Nightmare included.'],
    ],
  },
  linko: {
    points: [
      ['Synced Strikes', 'Her Redirect Skill makes the teammate you pick attack along with her and lowers the enemy’s RES to that teammate’s element. Pick your main DPS.'],
      ['Ultimate', 'It links up to 3 teammates. Press Redirect during it to set off their strikes. The last burst grows 4% for each different debuff on the enemy, up to 20%, so Hexed, Stain and the like help.'],
      ['Swap early', 'Swap out during her Redirect animation, and Xiaozhen does the strike for her.'],
      ['Free follow-up', 'Every 8 seconds Xiaozhen marks an enemy; a teammate’s Redirect Skill on it triggers an extra hit.'],
      ['Hexed', 'With an Incantation teammate, Hexed follow-up damage goes up, which suits Zankou.'],
    ],
  },
  nanally: {
    points: [
      ['Rotation', 'Redirect for CRIT DMG, Ultimate to call Underboss, then the full 5-hit Basic combo and the 3-hit charged one to use up his attacks.'],
      ['Order', 'Redirect before the Ultimate, and don’t let its buff drop.'],
      ['Team rotation', 'Sakiri: Ultimate, Redirect. Zero: Ultimate, Redirect. Linko: Redirect, Ultimate (or Iroi: Ultimate, Redirect). Then Nanally.'],
      ['Stay in', 'She’s a main DPS: dodging doesn’t break her combo, and dodge counters give energy.'],
      ['Blossom', 'Her Passive 1 makes Vita Buds fire twice as many shots.'],
    ],
  },
  sakiri: {
    points: [
      ['Rotation', 'Swap in, Redirect to pull enemies together (skip it on a lone boss), Ultimate, swap out.'],
      ['ATK buff', 'Her Ultimate gives the team ATK for 20s. It grows with her Base ATK (level and Arc), not with modules.'],
      ['DEF down', 'Knocking enemies up or pinning them lowers their DEF by 10% for 20s.'],
      ['Scorch', 'Her Passive 1 makes Scorched enemies take up to 100% more damage over time, so she shines with Zankou, Lacrimosa and Baicang.'],
    ],
  },
  shinku: {
    points: [
      ['Build up', 'Basic Attacks, her Redirect Skill and perfect dodges build Defiant Spirit for her Ultimate.'],
      ['Surging Crimson', 'During her Ultimate, Basic Attack until the enhanced Redirect is ready and use it 5 times, then 3 dashes, then press Ultimate again for the finisher.'],
      ['Rotation', 'Shinku: fill her Cycle. Hathor or Akane Rin: swap in for Remora, Ultimate, Redirect. Zero or Elyms: Ultimate, Redirect. Anima teammate: swap in for Blossom and Charge. Then Shinku’s Ultimate.'],
      ['Charge', 'Keep her on field while it lasts: each trigger deals extra damage and gives ATK +5%, up to 10 stacks.'],
      ['Careful', 'She’s fragile and easy to interrupt, so dodge rather than trade hits.'],
    ],
  },
  zankou: {
    points: [
      ['Enhanced Skill', 'It only comes right after Basic Attacks, a dodge counter or a held Basic Attack. Any other move first cancels it.'],
      ['Rotation', 'Held Basic Attack, enhanced Redirect (Illusion, 8s), attack until Heartwrench has 10 stacks, Redirect again when it’s ready, Ultimate, then the second Ultimate.'],
      ['Don’t leave early', 'Swapping ends Illusion. Finish the loop first.'],
      ['Team opener', 'Iroi: Redirect. Sakiri: swap in for Hexed, Ultimate, Redirect. Lacrimosa or Daffodill: swap in for Scorch, use everything. Then swap to Zankou for Scorch again and run her rotation.'],
      ['Scorch', 'Her Passive 1 stacks it up to 3 times, and teammates’ damage over time adds stacks.'],
    ],
  },
  akane: {
    points: [
      ['Loop', 'Hold Basic Attack to keep her combo going, and let the 4th hit land: it’s the strongest and builds the most String Energy.'],
      ['Synced Resonance', 'At 30 String Energy, use her enhanced Redirect. Tap the normal Redirect to mark one target, or hold it for an area.'],
      ['Ultimate', 'It opens a stronger state. Press it again after about 4 seconds for the second, bigger hit.'],
      ['Rotation', 'Redirect to mark, Basic Attack combos to 30 String Energy, enhanced Redirect, and repeat. Use the Ultimate whenever it’s ready, about every 20 seconds.'],
      ['Remora', 'Once the team triggers it, her Passive 1 keeps putting it back, so save the Esper Cycle for Stain or Charge.'],
    ],
  },
  elyms: {
    points: [
      ['Connection', 'Her Ultimate gets stronger from Weak to Medium to Strong. Her Support Skill, or the second press of her Redirect, takes her to Medium.'],
      ['Rotation', 'Redirect, Redirect again, 3 Basic Attacks, Redirect once more for Strong, Ultimate, swap to your main DPS.'],
      ['Short version', 'In fast teams stop at Medium: Redirect, Redirect, Ultimate, swap.'],
      ['Off-field', 'After her Ultimate she keeps adding follow-up hits while your main DPS uses her ATK buff. The buff grows with her Base ATK, so gear doesn’t change it.'],
      ['Cycle', 'Her Redirect also fills the Esper Cycle, so swap out of it for Blossom or Remora.'],
    ],
  },
  exe: {
    points: [
      ['Get to SS', 'Open with Blackbird’s Redirect and swap to Exe: triggering Nova lifts his Rating straight to SS.'],
      ['Rotation', 'Sakiri: Ultimate, Redirect. Linko: Ultimate, Redirect on Exe. Blackbird: Redirect. Exe: Redirect. Blackbird: Ultimate loop. Exe: Ultimate, Basic Attacks, and Redirect each time it’s back.'],
      ['Frames', 'His Echoes cost Frames, so don’t start his Ultimate with an empty bar. Attack first if you’re short.'],
      ['Don’t get hit', 'Hits lower his Rating, and it fades while he’s idle, so dodge and stay active.'],
      ['Execute', 'Hold Basic Attack during his Ultimate to finish non-Boss enemies under 15% HP, which also extends it.'],
    ],
  },
  ellie: {
    points: [
      ['Opener', 'Her Redirect Skill heals the team and gives 40 Applause. Teammates’ Esper Cycles give 20 more.'],
      ['Ultimate', 'It spends all her Applause (up to 120). The more you spend, the stronger the healing, the active Esper’s buff and the extra String hits.'],
      ['Keep healing', 'The Flower Theater’s team buff lasts 20 seconds and each heal resets it. Eternal Waltz gives her as much HP, but nothing for the team.'],
      ['Free reaction', 'After her Ultimate, swap to a teammate whose element reacts with hers to trigger an Esper Cycle without spending energy.'],
      ['Team', 'String hits copy your team’s Redirect and Ultimate damage, so unload those on the enemies in her Spotlight.'],
    ],
  },
  adler: {
    points: [
      ['Rotation', 'Swap in, Ultimate (fills Karma), Redirect for damage and a shield, swap out.'],
      ['Shield', 'Come back whenever his Redirect is ready to renew it.'],
      ['Karma', 'It has a cap, so use his Redirect before the Ultimate if you already built some.'],
      ['Scorch', 'His Passive 1 adds a random debuff each time Scorch is applied: less ATK, less RES or easier breaks.'],
      ['Build', 'His Redirect and Ultimate grow with DEF, not ATK.'],
    ],
  },
  aurelia: {
    points: [
      ['Rotation', 'Redirect for 12 seconds of stronger jellyfish, hold dodge to ride one, keep attacking, and use her Ultimate inside that window.'],
      ['Stamina', 'Riding drains it, and she can’t start below 40. Don’t run dry in the middle of a fight.'],
      ['Perfect dodge', 'Much of her damage comes from it. Watch for the flash, since there’s no sound cue.'],
      ['Team', 'Nova with Daffodill and Haniel: her Passive 1 adds 3 hits when Nova ends.'],
    ],
  },
  edgar: {
    points: [
      ['Healer', 'Swap in and hold his Redirect Skill to heal the teammate with the lowest HP, then swap out.'],
      ['Ultimate', 'It heals only the Esper on the field over 10 seconds, so use it early rather than at the last moment.'],
      ['Charge', 'Triggering Charge with a Support Skill gives 120 Ultimate Energy at once through his Passive 1.'],
      ['When to skip him', 'The better you dodge and parry, the less you need him.'],
    ],
  },
  haniel: {
    points: [
      ['Rotation', 'Redirect to put Hootie out, Ultimate, then swap to your main DPS just before their turn.'],
      ['Together', 'Her Ultimate pauses Hootie’s timer, so using both back to back wastes nothing.'],
      ['Hootie', 'Stays after you swap. Every 4 hits by the active Esper set off an extra area attack.'],
      ['ATK buff', 'It grows with her Base ATK (level and Arc), so a high-ATK Arc helps and modules don’t.'],
      ['Nova', 'With a Chaos teammate, her Passive 1 moves ATK from the enemy to your team when Nova ends.'],
    ],
  },
  mint: {
    points: [
      ['Close range', 'Basic combo for one target; hold Basic Attack to spin through groups. Save the spin for stunned or broken enemies.'],
      ['Example order', 'Zero: Ultimate, Redirect. Mint: Redirect. Sakiri: Ultimate, Redirect. Jiuyuan: Ultimate, Redirect. Mint: Ultimate, Redirect, then spin until Hexed ends.'],
      ['Parry', 'You can cancel the spin with her Redirect Skill to parry.'],
      ['On field', 'Her Redirect comes back fast and her Passive 2 only works on field, so play her as the main DPS.'],
    ],
  },
  skia: {
    points: [
      ['Example order', 'Jiuyuan: Ultimate, Redirect. Zero: swap in for Blossom, Ultimate. Haniel: Redirect, Ultimate. Skia: swap in for Stain, then again after Zero’s Redirect for Remora and Charge.'],
      ['His turn', 'Use his Ultimate for stronger Fang Thrusts and his Redirect to mark up to 3 enemies, then run into the marked ones as the shadow hound.'],
      ['Stand close', 'His Ultimate can miss from far away.'],
      ['Shadow form', 'Dodging doesn’t save him from hits while he’s the hound, so pick your moment.'],
    ],
  },
};
