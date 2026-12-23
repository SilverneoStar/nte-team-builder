// Suggested Console builds: a starting point for each character, not a
// community-tested build. Layouts were found by an exhaustive search over each
// character's grid (see data/console.js) that fills all 20 cells, uses all four
// of the chosen Cartridge set's shapes (the 4-piece needs one of each: in-game
// check, Dec 24, 2026), then as many modules of the character's bonus Type as
// possible. There is one per Cartridge set. Stats come from recommendStats() in buildProfiles.js;
// values are left blank because they depend on your Cartridge's rolls.

import { CHARACTER_BY_ID } from './characters.js';
import { CHARACTER_CONSOLE, SHAPE_ORDER } from './console.js';
import { cartridgesFor } from './gear.js';
import { recommendStats } from './buildProfiles.js';

// Best layout per grid, bonus module Type and Cartridge set.
// Key: 'layout:type:set'. Value: 3 characters per module = shape index (hex,
// in SHAPE_ORDER) + row + column of its top-left.
const LAYOUTS = {
  'A:2:crimson-twin-butterflies': '010012114120221a30732134',
  'A:2:devils-blood-curse': '010012314120521b22040043',
  'A:2:diabolos': '010012114120521722134840',
  'A:2:fireflies-and-the-forest': '010012314420021b22040043',
  'A:2:kingdoms-guard': '010012314120621123730242',
  'A:2:lost-radiance': '010012914020022130431632',
  'A:2:quiet-manor': '010012914020b21123130042',
  'A:2:shadow-creed': '010012b13020122030134840',
  'A:2:speedy-hedgehog': '010012114520022730432633',
  'A:2:street-boxer': '010012114020a21130633241',
  'A:2:theas-night-tavern': '010012114320021423531242',
  'A:2:tiny-big-adventure': '010012114020a21130033841',
  'A:3:crimson-twin-butterflies': '010112513520723a30242',
  'A:3:devils-blood-curse': '010512114320321b22733',
  'A:3:diabolos': '010112513320421723841',
  'A:3:fireflies-and-the-forest': '010012b13320621431733',
  'A:3:kingdoms-guard': '010212320521623731433',
  'A:3:lost-radiance': '010012914220323430631',
  'A:3:quiet-manor': '010612914020b21130732',
  'A:3:shadow-creed': '010012b13220230134840',
  'A:3:speedy-hedgehog': '010212220523430631733',
  'A:3:street-boxer': '010012314520622a30242',
  'A:3:theas-night-tavern': '010212320521623731433',
  'A:3:tiny-big-adventure': '010012114520a21633840',
  'B:3:crimson-twin-butterflies': '000702104510521a22241',
  'B:3:devils-blood-curse': '000103304510b11323731',
  'B:3:diabolos': '000103304210820531732',
  'B:3:fireflies-and-the-forest': '000003510512b13321432',
  'B:3:kingdoms-guard': '000702304510221431632',
  'B:3:lost-radiance': '000603110911312413732',
  'B:3:quiet-manor': '000003110911512b13432',
  'B:3:shadow-creed': '000003810b13220131432',
  'B:3:speedy-hedgehog': '000303304410611531732',
  'B:3:street-boxer': '000603010512620a22241',
  'B:3:theas-night-tavern': '000702304510221431632',
  'B:3:tiny-big-adventure': '000003110811521a22241',
  'C:2:crimson-twin-butterflies': '000002110211121023a31733',
  'C:2:devils-blood-curse': '000002510012321b22124043',
  'C:2:diabolos': '000002110511113723031841',
  'C:2:fireflies-and-the-forest': '000b01103110123324131432',
  'C:2:kingdoms-guard': '000002010012620722324241',
  'C:2:lost-radiance': '000002110911012023432633',
  'C:2:quiet-manor': '000002110911012b22124043',
  'C:2:shadow-creed': '000002810020b22124131043',
  'C:2:speedy-hedgehog': '000002510012121623731433',
  'C:2:street-boxer': '000002010012620a22134241',
  'C:2:theas-night-tavern': '000002110211321523432134',
  'C:2:tiny-big-adventure': '000002810020a22131134042',
  'C:3:crimson-twin-butterflies': '000a01410113723531242',
  'C:3:devils-blood-curse': '000b01303110324531732',
  'C:3:diabolos': '000102303510421723841',
  'C:3:fireflies-and-the-forest': '000b01303110324431632',
  'C:3:kingdoms-guard': '000602210620323324731',
  'C:3:lost-radiance': '000502110911413432633',
  'C:3:quiet-manor': '000b01903110124531242',
  'C:3:shadow-creed': '000b01103110623231841',
  'C:3:speedy-hedgehog': '100401602620523731733',
  'C:3:street-boxer': '000002210413620a31733',
  'C:3:theas-night-tavern': '000502510313421324241',
  'C:3:tiny-big-adventure': '000002810620a22134241',
  // Nitsa's grid with Type II bonus: the layout from 轩儿Zero’s CN 1.6 build
  // guide (Dec 17, 2026). Devil's Blood shapes plus five Type II modules.
  'D:2:devils-blood-curse': '001b02104510321124130042',
  // Nitsa's all 2-block option (players' notes, Dec 18, 2026): ten Type II
  // modules (+75% ATK), Shadow Creed 2-piece.
  'D:2:shadow-creed': '001003110111112013124130131042',
  'D:2:quiet-manor': '001103904010b11120040042', // Nitsa's Mental DMG option; same search
  // Nitsa's other sets: the same search on her grid (Dec 23, 2026).
  'D:2:crimson-twin-butterflies': '201104010a11120124730042',
  'D:2:diabolos': '001003510112013720124840',
  'D:2:fireflies-and-the-forest': '001b02104110311124430042',
  'D:2:kingdoms-guard': '001603310211021124730042',
  'D:2:lost-radiance': '001103904010112620430042',
  'D:2:speedy-hedgehog': '700002104512620124430042',
  'D:2:street-boxer': '001603110211a20124040042',
  'D:2:theas-night-tavern': '001003110211314521430042',
  'D:2:tiny-big-adventure': '001003110011013a20124840',
  'D:3:crimson-twin-butterflies': '101202310a11314730042',
  'D:3:devils-blood-curse': '001503110611314b20241',
  'D:3:diabolos': '001503110611314720840',
  'D:3:fireflies-and-the-forest': '001503510b11314430042',
  'D:3:kingdoms-guard': '700202512314620130241',
  'D:3:lost-radiance': '001103904410611530241',
  'D:3:quiet-manor': '001103904010b11320241',
  'D:3:shadow-creed': '001503010b11314120840',
  'D:3:speedy-hedgehog': '201703410611124530241',
  'D:3:street-boxer': '001603510a11124530241',
  'D:3:theas-night-tavern': '001503410611314530241',
  'D:3:tiny-big-adventure': '001003110211314a20840',
};

// Layouts for one character and set, used instead of the shared search result.
// Exe + Diabolos: the in-game layout the project owner marked as best (Nov 2026):
// Hen2, ZhiJiao2, ZhiJiao4, Shu2, Hen4, ZhiJiao1, ZhiJiao3 (4 Type III, Diabolos x4).
const CHARACTER_LAYOUTS = {
  'exe:diabolos': '000510702104821431632',
  // Ellie: one of each Type III shape plus a Hen2, so both her sets get their
  // 4-piece from the same layout (miishyagames on X, Dec 2026).
  'ellie:speedy-hedgehog': '210513320621723431043',
  'ellie:theas-night-tavern': '210513320621723431043',
};

const decodeLayout = (str) =>
  (str.match(/.{3}/g) ?? []).map(([sh, r, col]) => ({ shape: SHAPE_ORDER[parseInt(sh, 16)], r: Number(r), c: Number(col) }));

/**
 * Suggested build for a character and Cartridge set (defaults to their
 * recommended set): { id, name, suggested, cartridge, pieces, cartStats } or null.
 */
export function suggestedBuild(characterId, cartridgeId) {
  const c = CHARACTER_BY_ID[characterId];
  const info = CHARACTER_CONSOLE[characterId];
  if (!c || !info?.spec) return null;
  const cartridge = cartridgeId || cartridgesFor(c)[0];
  const layout = CHARACTER_LAYOUTS[`${characterId}:${cartridge}`] ?? LAYOUTS[`${info.layout}:${info.spec.type}:${cartridge}`];
  if (!layout) return null;
  return {
    id: `suggested-${characterId}-${cartridge}`,
    name: 'Suggested build',
    suggested: true,
    cartridge,
    pieces: decodeLayout(layout),
    cartStats: suggestedCartStats(c, cartridge),
  };
}

/** Suggested Cartridge main + sub stats for a character and set (values left at 0). */
export function suggestedCartStats(c, cartridgeId = null) {
  const st = recommendStats(c, cartridgeId);
  return {
    main: { stat: st.main, value: 0 },
    subs: st.subs.map((stat) => ({ stat, value: 0 })),
  };
}
