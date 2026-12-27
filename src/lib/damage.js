// The parts of the game's damage formula the tools need, worked out by the
// community from game data and tests (sources in SOURCES.md):
//   DEF part = A / (A + enemy DEF left), where A = 600 + 6 × attacker level.
//   A usual enemy has 600 + 6 × its level DEF, so at the same level DEF halves
//   a hit. Mental DMG skips DEF.
//   RES part = 1 − RES left; below zero it still helps, but less and less:
//   1 − RES / (1 − RES).
// Hunter's Crucible bosses have 20% RES to every element (16% to their weakness);
// Beyond the Rails enemies 30% (10% to their weaknesses).
export const ENEMY_RES = 20;

const levelBase = (level) => 600 + 6 * level;

/** Share of a hit that gets through DEF, with `ignored`% of the enemy's DEF skipped. */
export function defPart(ignored = 0, level = 80, enemyLevel = level) {
  const a = levelBase(level);
  return a / (a + levelBase(enemyLevel) * (1 - Math.min(100, ignored) / 100));
}

/** What a hit is multiplied by for RES, with `removed`% of RES ignored or lowered. */
export function resPart(removed = 0, enemyRes = ENEMY_RES) {
  const left = (enemyRes - removed) / 100;
  return left >= 0 ? 1 - left : 1 - left / (1 - left);
}

/** How many times harder hits land with this much DEF ignored; `mental`: the share of hits that are Mental. */
export const defGain = (ignored, mental = 0) => mental + ((1 - mental) * defPart(ignored)) / defPart(0);

/** The same for RES ignored or lowered. */
export const resGain = (removed) => resPart(removed) / resPart(0);

/** Cycle Intensity's effect: `damage` for Blossom, Scorch and Nova (×), `stain` for the bonus from Stain and Hexed (%). */
export const cycleGain = (ci) => ({
  damage: 1 + ci / 600,
  stain: (1.2 * (1 + (0.2 * ci) / (ci + 180)) - 1) * 100,
});
