// Terminal Depths, for the Game Modes page. Event and rewards: Sep 30 to Nov 11,
// 2026 (1.4); still playable after that, without updates (project owner).
// Enemies, levels, HP and resistances: the community sheet's End Game tab, read
// Dec 27, 2026 (one HP with a misplaced comma, floor 182, read as 9,212,208).
// 200 floors in four groups of 50 that repeat the same line-up, 5 levels higher each time.

export const DEPTHS_GROUPS = [0, 1, 2, 3].map((i) => ({ i, name: `Floors ${i * 50 + 1}–${i * 50 + 50}` }));

const f = (floor, level, weak, strong, ...enemies) => ({
  floor,
  level,
  weak: weak.split(' '),
  strong: strong.split(' '),
  // [name, how many, waves, [HP of each one, by group]]
  enemies: enemies.map(([name, count, waves, hp]) => ({ name, count, waves, hp })),
});

// The first group's floors. Weak elements have 10% RES, strong ones 30%, the rest 20%.
export const DEPTHS_FLOORS = [
  f(1, 71, 'anima incantation', 'psyche lakshana', ['Whisper Spawn', 4, 1, [155100, 1079316, 3026407, 5332365]]),
  f(2, 71, 'anima incantation', 'psyche lakshana', ['Wind Spawn', 4, 1, [158193, 1113162, 3069255, 5381617]]),
  f(3, 76, 'cosmos anima', 'chaos psyche', ['Bopp', 1, 1, [365357, 2236002, 5953868, 10380484]]),
  f(4, 73, 'cosmos anima', 'chaos psyche', ['Rock Spawn', 2, 1, [230843, 1587020, 4207181, 7307242]]),
  f(5, 79, 'cosmos', 'chaos', ['Serenetti', 1, 1, [397987, 2267550, 5840325, 10079100]]),
  f(6, 73, 'cosmos lakshana', 'incantation chaos', ['Lost Spawn', 4, 1, [180434, 1259534, 3242103, 5579679]]),
  f(7, 75, 'cosmos lakshana', 'incantation chaos', ['The Vishnus', 4, 2, [97375, 651671, 1642831, 2814744]]),
  f(8, 75, 'psyche lakshana', 'anima incantation', ['Bomb Spawn', 4, 1, [198865, 1338519, 3329378, 5679390]]),
  f(9, 75, 'psyche lakshana', 'anima incantation', ['Leech Spawn', 2, 1, [270928, 1831882, 4497663, 7639222]]),
  f(10, 81, 'chaos psyche', 'cosmos anima', ['Teehee Bear', 1, 1, [517725, 2819041, 6834481, 11559071]]),
  f(11, 72, 'cosmos lakshana', 'incantation chaos', ['Decomposer', 4, 1, [193419, 1432078, 3461357, 5829778]]),
  f(12, 72, 'cosmos lakshana', 'incantation chaos', ['Dream Spawn', 4, 1, [198183, 1468089, 3505629, 5880113]]),
  f(13, 77, 'psyche lakshana', 'anima incantation', ['Proliferative C', 1, 1, [445389, 2909373, 6789602, 11334285]]),
  f(14, 74, 'psyche lakshana', 'anima incantation', ['Gigafluff', 4, 1, [216667, 1549474, 3594574, 5981155]]),
  f(15, 80, 'psyche', 'anima', ['Imaginadough', 1, 1, [481893, 2916450, 6641381, 10991475]]),
  f(16, 74, 'psyche lakshana', 'cosmos anima', ['Haunted Record Player', 3, 1, [304028, 2163852, 4912102, 8110132]]),
  f(17, 76, 'chaos psyche', 'cosmos anima', ['Cursed Blade', 2, 1, [327855, 2219137, 4972038, 8177947]]),
  f(18, 76, 'incantation chaos', 'cosmos lakshana', ['Eternal Lamp', 2, 1, [336393, 2268720, 5032140, 8245927]]),
  f(19, 76, 'incantation chaos', 'cosmos lakshana', ['Saddy Teddy', 1, 1, [259007, 1738912, 3819302, 6235552]], ['Tin Soldier (Red Axe)', 2, 1, [64751, 434728, 954825, 1558888]], ['Tin Soldier (Blue Rifle)', 2, 1, [64751, 434728, 954825, 1558888]]),
  f(20, 82, 'anima incantation', 'psyche lakshana', ['Mammon', 1, 1, [641475, 3553003, 7729318, 12573511]]),
  f(21, 73, 'psyche lakshana', 'anima incantation', ['Ghostly Kite', 4, 1, [250012, 1805395, 3910137, 6338050]]),
  f(22, 73, 'psyche lakshana', 'anima incantation', ['Noros', 4, 1, [257437, 1843324, 3955739, 6389437]]),
  f(23, 78, 'chaos psyche', 'cosmos anima', ['Octowpus', 1, 1, [565083, 3621076, 7651501, 12308639]]),
  f(24, 75, 'chaos psyche', 'cosmos anima', ['Feather Puppet', 4, 1, [283788, 1928621, 4047345, 6492583]]),
  f(25, 81, 'chaos', 'cosmos', ['Black Tome', 1, 1, [598331, 3601125, 7467018, 11923256]]),
  f(26, 75, 'incantation chaos', 'cosmos lakshana', ['Scarlet Phantom', 2, 1, [415592, 2674331, 5519302, 8794800]]),
  f(27, 77, 'incantation chaos', 'cosmos lakshana', ['Rainman', 4, 2, [174277, 1022302, 2092864, 3324022]]),
  f(28, 77, 'anima incantation', 'psyche lakshana', ['The Vishnus', 4, 1, [375779, 2083618, 4232103, 6700050]]),
  f(29, 77, 'anima incantation', 'psyche lakshana', ['The Vishnus', 2, 1, [537792, 2830421, 5704803, 9002906]]),
  f(30, 83, 'cosmos anima', 'chaos psyche', ['Tomato Devil', 1, 1, [888975, 4324336, 8650513, 13608804]]),
  f(31, 74, 'chaos psyche', 'cosmos anima', ['Rainman', 4, 1, [443377, 2197244, 4372003, 6856748]]),
  f(32, 74, 'chaos psyche', 'cosmos anima', ['Skyfish Banner', 3, 1, [629243, 2982623, 5891831, 9212208]]),
  f(33, 79, 'incantation chaos', 'cosmos lakshana', ['Teehee Bear', 1, 1, [1015350, 4367449, 8538030, 13302779]]),
  f(34, 76, 'incantation chaos', 'cosmos lakshana', ['Spider Knowledge Collector', 2, 1, [722287, 3095122, 6017355, 9352417]]),
  f(35, 82, 'incantation', 'lakshana', ['Swallowtail', 1, 1, [1094962, 4318256, 8315943, 12873712]]),
  f(36, 76, 'anima incantation', 'psyche lakshana', ['Haunted Vending Machine', 1, 1, [600930, 2401902, 4607622, 7119871]], ['Haunted Record Player', 2, 1, [300465, 1200951, 2303811, 3559935]]),
  f(37, 78, 'anima incantation', 'psyche lakshana', ['Rain-sweeping Maid', 2, 2, [426446, 1628287, 3103408, 4781870]]),
  f(38, 78, 'cosmos anima', 'chaos psyche', ['ReroRero Phone Booth', 2, 1, [893318, 3310860, 6270300, 9634443]]),
  f(39, 78, 'cosmos anima', 'chaos psyche', ['Taygedo', 1, 1, [1401172, 5047965, 9500923, 14557905]]),
  f(40, 84, 'cosmos lakshana', 'incantation chaos', ['Morphix', 1, 1, [1480623, 5130011, 9596581, 14664330]]),
  f(41, 75, 'incantation chaos', 'cosmos lakshana', ['Tin Soldier (Red Axe)', 2, 1, [748253, 2606183, 4846275, 7385470]], ['Tin Soldier (Blue Rifle)', 2, 1, [748253, 2606183, 4846275, 7385470]]),
  f(42, 75, 'incantation chaos', 'cosmos lakshana', ['Empty Shell', 4, 1, [779685, 2647515, 4894351, 7438899]]),
  f(43, 80, 'anima incantation', 'psyche lakshana', ['Film - MANISH', 1, 1, [1541925, 4913662, 9011025, 13647093]]),
  f(44, 77, 'anima incantation', 'psyche lakshana', ['Bopp', 1, 1, [1706475, 5461290, 9981753, 15092010]]),
  f(45, 83, 'anima', 'psyche', ['Nestbound Bird', 1, 1, [1658475, 5065368, 9186975, 13842225]]),
  f(46, 77, 'cosmos anima', 'chaos psyche', ['Divergent Flower', 4, 1, [917865, 2814392, 5087865, 7653512]]),
  f(47, 79, 'cosmos anima', 'chaos psyche', ['Beat King', 1, 1, [1767956, 5218200, 9363712, 14038031]]),
  f(48, 79, 'cosmos lakshana', 'incantation chaos', ['Octowpus', 1, 1, [1984456, 5797518, 10370638, 15522783]]),
  f(49, 79, 'cosmos lakshana', 'incantation chaos', ['Sweeper', 1, 1, [2050786, 5882349, 10468462, 15630941]]),
  f(50, 85, 'psyche lakshana', 'anima incantation', ['Debt Collector', 1, 1, [2126475, 5967427, 10566472, 15739284]]),
];

const ICONS = {
  Serenetti: 'icons/rails/serenetti.webp?v=2',
  Bopp: 'icons/rails/bopp.webp?v=2',
  'Beat King': 'icons/rails/beat-king.webp?v=2',
  Morphix: 'icons/map/morphix.webp',
  'Nestbound Bird': 'icons/rails/nestbound-bird.webp?v=2',
  'Teehee Bear': 'icons/rails/teehee-bear.webp?v=2',
  Mammon: 'icons/rails/mammon.webp?v=2',
  'Black Tome': 'icons/rails/black-tome.webp?v=2',
  Swallowtail: 'bosses/swallowtail.webp?v=2',
  Taygedo: 'bosses/taygedo.webp?v=2',
  'Debt Collector': 'icons/rails/debt-collector.webp?v=2',
};
export const depthsIcon = (name) => ICONS[name] ?? null;

/** A floor's total enemy HP in a group (0 to 3). */
export const depthsHp = (x, group) => x.enemies.reduce((n, e) => n + e.hp[group] * e.count * e.waves, 0);
