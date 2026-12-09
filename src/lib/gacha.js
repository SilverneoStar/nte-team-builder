// Pull calculator and board simulator (Tools → Pull calculator).
//
// Character boards (Scarborough Fair), from the published rates as listed by
// guides (Nov 2026): each roll of a Solid Die is one search. S-rank 0.99% a
// roll; from the 70th roll the board reshuffles so a Journey Together tile (the
// featured Esper) sits every 5 to 6 spaces, about 19.59% a roll; the 90th roll
// gives the featured Esper outright. No 50/50: every S-rank on a limited board
// is the featured Esper. Pity carries over between limited boards. A-ranks at
// least every 10 rolls.
// Arc banners (Arc Research Program): 10 Tri-Keys a go, no singles. S-rank
// Arc 3% a pull, one by the 60th pull; 25% of them are the featured Arc, and
// the featured Arc comes by the 80th pull. Pity carries over.
// Rainbow Bridge choices (an S-rank tile or 5 dice) are left out for now.
// 160 Annulith buys one Solid Die or one Tri-Key.

export const ANNULITH_PER = 160;

export const BOARD = { base: 0.0099, softFrom: 70, soft: 0.1959, hard: 90, max: 7 };
export const ARC = { base: 0.03, hardS: 60, hardF: 80, featured: 0.25, max: 5 };

/** The S-rank chance on the nth roll since the last S-rank (1-based). */
export const boardRate = (n) => (n >= BOARD.hard ? 1 : n >= BOARD.softFrom ? BOARD.soft : BOARD.base);

function convolve(a, b) {
  const out = new Float64Array(a.length + b.length - 1);
  for (let i = 0; i < a.length; i++) {
    if (!a[i]) continue;
    for (let j = 0; j < b.length; j++) out[i + j] += a[i] * b[j];
  }
  return out;
}

function nextS(pity) {
  const out = new Float64Array(BOARD.hard - pity + 1);
  let left = 1;
  for (let k = 1; pity + k <= BOARD.hard; k++) {
    const p = boardRate(pity + k);
    out[k] = left * p;
    left *= 1 - p;
  }
  return out;
}

/** Chances that `copies` copies of the featured Esper take k rolls (index k). */
export function espersDist(copies, pity = 0) {
  if (copies <= 0) return Float64Array.of(1);
  let d = nextS(pity);
  const fresh = nextS(0);
  for (let i = 1; i < copies; i++) d = convolve(d, fresh);
  return d;
}

/**
 * Chances that `copies` featured Arcs take k pulls (index k), from `pityS`
 * pulls since the last S-rank Arc and `pityF` since the last featured one.
 * Worked out over every state, then rounded up to whole 10-pulls.
 */
export function arcsDist(copies, pityS = 0, pityF = 0) {
  if (copies <= 0) return Float64Array.of(1);
  pityF = Math.max(pityF, pityS);
  const W = ARC.hardF;
  // cur[s * W + f] at copies got = c; walk pull by pull.
  let cur = new Map([[`0,${pityS},${pityF}`, 1]]);
  const out = [0];
  for (let n = 1; cur.size; n++) {
    const next = new Map();
    let done = 0;
    for (const [key, p] of cur) {
      const [c, s, f] = key.split(',').map(Number);
      const s1 = s + 1;
      const f1 = f + 1;
      const add = (k, q) => q && next.set(k, (next.get(k) ?? 0) + q);
      let pS = s1 >= ARC.hardS ? 1 : ARC.base;
      let pF = f1 >= W ? 1 : ARC.featured;
      if (f1 >= W) pS = 1;
      const win = p * pS * pF;
      const lose = p * pS * (1 - pF);
      const none = p * (1 - pS);
      if (c + 1 >= copies) done += win;
      else add(`${c + 1},0,0`, win);
      add(`${c},0,${f1}`, lose);
      add(`${c},${s1},${f1}`, none);
    }
    out[n] = done;
    cur = next;
    if (n > copies * W + 10) break;
  }
  // Round up to whole 10-pulls.
  const tens = new Float64Array(Math.ceil((out.length - 1) / 10) * 10 + 1);
  for (let k = 1; k < out.length; k++) tens[Math.ceil(k / 10) * 10] += out[k];
  return tens;
}

const cdfOf = (d) => {
  const c = new Float64Array(d.length);
  let run = 0;
  for (let k = 0; k < d.length; k++) c[k] = Math.min(1, (run += d[k]));
  return c;
};
const at = (cdf, n) => (n < 0 ? 0 : n >= cdf.length - 1 ? 1 : cdf[Math.floor(n)]);

/**
 * A goal of `espers` copies (A0 = 1) and `arcs` copies of the signature Arc
 * (M1 = 1), from the given pity. Dice only go on the board and Tri-Keys only
 * on Arcs; Annulith fills either, the board first. { chance({annulith, dice,
 * keys}), cdf, worst, at(q), mean } — cdf and at() count searches of either kind.
 */
export function plan({ espers = 0, arcs = 0, pity = 0, arcPityS = 0, arcPityF = 0 }) {
  const e = espersDist(espers, pity);
  const a = arcsDist(arcs, arcPityS, arcPityF);
  const total = convolve(e, a);
  const cdf = cdfOf(total);
  const aCdf = cdfOf(a);
  let mean = 0;
  total.forEach((p, k) => (mean += k * p));
  return {
    cdf,
    mean,
    worst: total.length - 1,
    at: (q) => {
      for (let k = 0; k < cdf.length; k++) if (cdf[k] >= q) return k;
      return total.length - 1;
    },
    // Exact: for each number of rolls the board takes, what's left for Arcs.
    chance: ({ annulith = 0, dice = 0, keys = 0 }) => {
      let p = 0;
      for (let k = 0; k < e.length; k++) {
        if (!e[k]) continue;
        const extra = Math.max(0, k - dice) * ANNULITH_PER;
        if (extra > annulith) continue;
        const left = Math.floor((keys + Math.floor((annulith - extra) / ANNULITH_PER)) / 10) * 10;
        p += e[k] * at(aCdf, left);
      }
      return Math.min(1, p);
    },
  };
}

export const searchesFrom = ({ annulith = 0, dice = 0, keys = 0 }) =>
  Math.floor((Number(annulith) || 0) / ANNULITH_PER) + (Number(dice) || 0) + (Number(keys) || 0);

export const goalName = (e, a) => `${e ? `A${e - 1}` : ''}${a ? `M${a}` : ''}` || 'nothing';

/** One roll on a limited board. state { pity, aPity } → { rank: 'S' | 'A' | 'B', state }. */
export function rollOnce(state, rng = Math.random) {
  const n = state.pity + 1;
  const aPity = (state.aPity ?? 0) + 1;
  if (rng() < boardRate(n)) return { rank: 'S', soft: n >= BOARD.softFrom, state: { pity: 0, aPity } };
  if (aPity >= 10 || rng() < 0.1167) return { rank: 'A', state: { pity: n, aPity: 0 } };
  return { rank: 'B', state: { pity: n, aPity } };
}

/** One Arc pull. state { s, f, aPity } → { rank, featured, state }. */
export function arcOnce(state, rng = Math.random) {
  const s = state.s + 1;
  const f = state.f + 1;
  const aPity = (state.aPity ?? 0) + 1;
  if (f >= ARC.hardF || s >= ARC.hardS || rng() < ARC.base) {
    const featured = f >= ARC.hardF || rng() < ARC.featured;
    return { rank: 'S', featured, state: { s: 0, f: featured ? 0 : f, aPity } };
  }
  if (aPity >= 10 || rng() < 0.07) return { rank: 'A', state: { s, f, aPity: 0 } };
  return { rank: 'B', state: { s, f, aPity } };
}

/** Plays a whole plan once: the board first, then Arcs. { espers, arcs, rolls, pulls, log }. */
export function simulatePlan({ annulith = 0, dice = 0, keys = 0, espers = 0, arcs = 0, pity = 0, arcPityS = 0, arcPityF = 0 }, rng = Math.random) {
  const out = { espers: 0, arcs: 0, rolls: 0, pulls: 0, log: [] };
  let ann = annulith;
  let d = dice;
  let st = { pity, aPity: 0 };
  while (out.espers < espers) {
    if (d > 0) d -= 1;
    else if (ann >= ANNULITH_PER) ann -= ANNULITH_PER;
    else break;
    out.rolls += 1;
    const r = rollOnce(st, rng);
    st = r.state;
    if (r.rank === 'S') {
      out.espers += 1;
      out.log.push({ kind: 'esper', at: out.rolls, soft: r.soft });
    }
  }
  let k = keys + Math.floor(ann / ANNULITH_PER);
  let as = { s: arcPityS, f: Math.max(arcPityF, arcPityS), aPity: 0 };
  while (out.arcs < arcs && k >= 10) {
    k -= 10;
    for (let i = 0; i < 10; i++) {
      out.pulls += 1;
      const r = arcOnce(as, rng);
      as = r.state;
      if (r.rank === 'S') {
        if (r.featured) out.arcs += 1;
        out.log.push({ kind: 'arc', at: out.pulls, featured: r.featured });
      }
    }
  }
  return out;
}
