import { ENEMIES, LEVEL_UP } from '../data/moves.js';

// The parts of the game's damage formula the tools need, worked out by the
// community from game data and tests (sources in SOURCES.md):
//   DEF part = A / (A + enemy DEF left), where A = 600 + 6 × attacker level.
//   A usual enemy has 600 + 6 × its level DEF, so at the same level DEF halves
//   a hit. Beyond the Rails enemies have the DEF of enemies 10 levels lower.
//   Mental DMG skips DEF.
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

/** How much more a target under Stain takes, in %, at this Cycle Intensity. */
export const stainBonus = (ci = 0) => cycleGain(ci).stain;

const p = (x) => (Number(x) || 0) / 100;

/**
 * A whole combo with your stats, buffs and awakenings: average damage, CRITs included.
 * One hit = ATK (DEF or Max HP for a few moves) × % × DMG Bonus × CRIT × DEF part × RES part × Stain
 * × the few buffs that multiply on their own (Warrant, Zankou's Hunt). Mental DMG skips DEF.
 */
export function simulate(kit, stats, counts = {}, { awake = [], enemy = 'crucible', stain = false } = {}) {
  const parts = [
    kit.always,
    ...awake.map((a) => kit.awakenings[a]),
    awake.length >= 3 && kit.three,
    awake.length >= 6 && kit.six,
  ].filter(Boolean);
  for (const b of [...parts])
    for (const [a, extra] of Object.entries(b.with ?? {})) if (awake.includes(a)) parts.push(extra);
  const afters = [...(kit.after ?? []), ...parts.flatMap((b) => b.after ?? [])];
  const sum = (k) => parts.reduce((n, b) => n + (b[k] || 0), 0);
  const on = (k, id) => parts.reduce((n, b) => n + (b[k]?.[id] || 0), 0);
  const atk = stats.atk + stats.baseAtk * p(sum('atk') + (stats.teamAtk || 0));
  const def = stats.def || 0;
  const hp = (stats.hp || 0) + (stats.baseHp || 0) * p(sum('hp'));
  const shared = sum('dmg') + (stats.dmg || 0) + (stats.teamDmg || 0);
  const foe = ENEMIES[enemy] ?? ENEMIES.crucible;
  const countOf = Object.fromEntries(kit.moves.map(([id, , , , , n]) => [id, counts[id] ?? n]));
  const resWith = (id, row) => {
    const s = kit.stacks;
    const ignored = s?.moves.includes(id) ? s.per * Math.min(s.max, countOf[s[row]]) : 0;
    const lowered = parts.reduce((t, b) => {
      const [from, each] = b.resBy?.[row] ?? [];
      return from ? t + Math.min(12, each * countOf[from]) : t;
    }, 0);
    return resPart(sum('resCut') + (stats.resCut || 0) + ignored + lowered, foe.res);
  };
  const defFor = (id) =>
    defPart((stats.defCut || 0) + sum('defCut') + on('defOn', id), 80, foe.defLevel ?? foe.level ?? 80);
  // +1 skill level from any 3 awakenings.
  const lift = (id, kind) =>
    awake.length >= 3 && !kit.flatLevel && !['support', 'other'].includes(kind) && !kit.fixed?.includes(id)
      ? 1 + p(LEVEL_UP)
      : 1;
  const more = stain ? 1 + p(stainBonus()) : 1;
  const rows = kit.moves.map(
    ([id, press, does, ratio, kind, , { mental = 0, neutral, fixedCrit, by, flat, from } = {}]) => {
      const after = (k) =>
        afters
          .filter((b) => b.moves.includes(id))
          .reduce((t, b) => t + (b[k] || 0) * Math.min(b.max ?? 1, countOf[b.from]), 0);
      const own = shared + (stats[kind] || 0) + on('on', id) + after('dmg');
      const grow = (1 + p(on('times', id))) * lift(id, kind);
      const el =
        (flat ? grow : p((ratio + on('extra', id)) * grow)) *
        (1 + p(own + (neutral ? 0 : stats.element || 0) + after('element'))) *
        defFor(id) *
        resWith(id, 'el');
      const me = p(mental * grow) * (1 + p(own + (stats.mental || 0) + after('mental'))) * resWith(id, 'me');
      const base = flat ?? { def, hp }[by] ?? atk + stats.baseAtk * p(after('atk'));
      const special = 1 + p(parts.reduce((n, b) => n + (b.special?.[id] ?? (Number(b.special) || 0)), 0));
      const plain = base * (el * more + me) * special;
      const rate = Math.min(1, p(fixedCrit ?? (stats.critRate || 0) + sum('critRate') + on('crit', id)));
      const crit = plain * (1 + p((stats.critDmg || 0) + sum('critDmg') + after('critDmg')));
      const count = countOf[id];
      const average = plain + (crit - plain) * rate;
      return {
        id,
        press,
        does,
        ratio: (ratio + mental + on('extra', id)) * grow,
        kind,
        by,
        flat: flat && flat * grow,
        from,
        count,
        plain,
        crit,
        total: average * count,
      };
    },
  );
  return { rows, total: rows.reduce((n, r) => n + r.total, 0) };
}
