// Recommended order to unlock Awakenings as duplicates come in (each duplicate
// unlocks one Awakening of your choice, in any order).
// Source (Oct 2026): Icy Veins "Guide and Best Builds" page for each character
// (https://www.icy-veins.com/neverness-to-everness/<name>-guide-best-builds),
// which ranks all six. Akane: guides only rank her first pick so far (A1 for its
// Crit Rate; Gurugamer, mone.gg, Oct 2026). `alt`: a note when another playstyle changes the order.

const o = (order, alt = null, speculation = null) => ({ order, alt, speculation });

export const AWAKENING_ORDER = {
  // Adler: shield-first order (the earlier entry was a copy of Baicang's); community sheet, Nov 2026.
  adler: o(['A3', 'A6', 'A4', 'A1', 'A2', 'A5']),
  aurelia: o(['A6', 'A1', 'A2', 'A5', 'A3', 'A4']),
  baicang: o(['A1', 'A6', 'A2', 'A5', 'A3', 'A4']),
  blackbird: o(['A1', 'A3', 'A6', 'A5', 'A4', 'A2'], 'Support build: A4 → A5 → A6 → A1 → A3 → A2.'),
  chaos: o(['A2', 'A6', 'A3', 'A1', 'A4', 'A5'], 'Against a single boss, take A5 before A4.'),
  chiz: o(['A6', 'A4', 'A5', 'A2', 'A1', 'A3']),
  daffodill: o(['A5', 'A3', 'A4', 'A2', 'A1', 'A6']),
  edgar: o(['A3', 'A5', 'A6', 'A2', 'A1', 'A4']),
  fadia: o(['A2', 'A3', 'A6', 'A5', 'A4', 'A1'], 'Against bosses, A5 can go before A6.'),
  haniel: o(['A2', 'A6', 'A1', 'A3', 'A5', 'A4']),
  hathor: o(['A2', 'A1', 'A6', 'A5', 'A4', 'A3'], 'If you often overcap stacks, take A1 first.'),
  hotori: o(['A6', 'A2', 'A1', 'A5', 'A3', 'A4']),
  iroi: o(['A5', 'A1', 'A2', 'A3', 'A4', 'A6'], 'If the team keeps dying, take A3 first. Some guides rate A2 highest.'),
  jiuyuan: o(['A2', 'A6', 'A1', 'A5', 'A3', 'A4']),
  lacrimosa: o(['A6', 'A4', 'A1', 'A5', 'A3', 'A2'], 'Without a Cycle-reaction team, A4 and A1 can beat A6.'),
  linko: o(['A5', 'A6', 'A1', 'A3', 'A4', 'A2']),
  mint: o(['A1', 'A5', 'A3', 'A2', 'A4', 'A6']),
  // Nitsa: 轩儿Zero’s CN 1.6 build guide (Dec 17, 2026); A4 and A2 tie. NTEBuild
  // and Inven Global also start A1, A3; Icy Veins goes A1, A6, A3 (Dec 2026).
  // gateoo's video guide: A1, A3, A4, A6, A2, A5; StormCars': A4, A1, A3, A6, A2, A5.
  nitsa: o(['A1', 'A3', 'A4', 'A2', 'A6', 'A5'], 'A1 is best against groups, A3 against a single boss. If her enhanced Redirect Skills often get interrupted, take A6 third. Short on CRIT Rate, with no e8=Q# or CRIT Rate Cartridge? Take A2 first.'),
  nanally: o(['A6', 'A3', 'A5', 'A1', 'A2', 'A4']),
  sakiri: o(['A4', 'A5', 'A3', 'A2', 'A1', 'A6']),
  shinku: o(['A2', 'A3', 'A6', 'A1', 'A4', 'A5'], 'For smoother play, take A5 (interrupt resistance) first.'),
  skia: o(['A6', 'A4', 'A1', 'A5', 'A2', 'A3']),
  zankou: o(['A5', 'A1', 'A2', 'A4', 'A6', 'A3'], 'A5 hits hardest in Break teams, above all with an awakened Daffodill. For DoT teams, many guides take A1 first, and A4 stands out too. If interrupts are a problem, take A3 earlier.'),
  zero: o(['A2', 'A3', 'A4', 'A5', 'A1', 'A6']),
  // Exe: NTEBuild's build page (Nov 30, 2026) marks A3, A4 and A2 as the key ones;
  // A1, A5 and A6 values are still unpublished.
  exe: o(
    ['A3', 'A4', 'A2', 'A1', 'A5', 'A6'],
    'If he struggles to reach SS Rating, take A6 earlier: spending Frames then adds extra Rating, and gaining them heals him.',
  ),
  // Elyms: Icy Veins (Nov 2026); others also start with A4, then the A1 and A3 pair.
  elyms: o(['A4', 'A1', 'A3', 'A6', 'A2', 'A5'], 'A1 and A3 work as a pair: both pay off when she reaches Strong Connection before her Ultimate.'),
  akane: o(['A2', 'A5', 'A6', 'A4', 'A3', 'A1'], 'Against groups, A3 rises; take A1 earlier if she keeps getting interrupted.'),
};

export const ORDINAL = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
