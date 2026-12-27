import { useMemo, useState } from 'react';
import {
  ANNULITH_PER,
  ARC,
  BOARD,
  arcOnce,
  boardRoll,
  goalName,
  plan,
  searchesFrom,
  simulatePlan,
} from '../lib/gacha.js';
import { CHARACTER_BY_ID } from '../data/characters.js';
import { ARCS, ARC_SOURCES } from '../data/arcs.js';
import { BANNERS } from '../data/banners.js';
import { availability } from '../lib/availability.js';
import Portrait from './Portrait.jsx';
import MaterialIcon from './MaterialIcon.jsx';
import ArcPlayer from './ArcPlayer.jsx';
import FullReveal, { reducedMotion } from './FullReveal.jsx';
import { portraitPath, faceY } from '../lib/portraits.js';

const BASE = import.meta.env.BASE_URL;
const KEY = 'nte-team-builder:pullCalc';
const of = (b) => [...(b.characters ?? []), ...(b.reruns ?? [])];
// Limited Espers with a board, newest first, and who's on a board now.
const LIMITED = [...new Set(BANNERS.slice().reverse().flatMap(of))].filter((id) => CHARACTER_BY_ID[id]);
const NOW = LIMITED.filter((id) => availability(id).state === 'now');
const signatureArc = (id) => ARCS.find((a) => a.signature === id) ?? null;
// The off-featured S-rank Arcs on a limited Arc banner: the standard ones the
// Arc Research Program lists. Battle Pass (Fluff), paid and other limited
// Arcs never come from it.
const ON_ARC_BANNERS = (a) => (ARC_SOURCES[a.id] ?? []).some((x) => x.startsWith('Arc banners'));
const S_ARCS = ARCS.filter((a) => a.rarity === 'S' && !a.upcoming && ON_ARC_BANNERS(a));
// A and B-class Arcs from a banner pull; event, commission and shop Arcs never drop.
const A_ARCS = ARCS.filter((a) => a.rarity === 'A' && !a.upcoming && ON_ARC_BANNERS(a));
const B_ARCS = ARCS.filter((a) => a.rarity === 'B' && !a.upcoming && ON_ARC_BANNERS(a));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const DEFAULTS = {
  esper: NOW[0] ?? LIMITED[0],
  annulith: 0,
  dice: 0,
  keys: 0,
  espers: 1,
  arcs: 1,
  pity: 0,
  arcPityS: 0,
  arcPityF: 0,
};
const load = () => {
  try {
    const s = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    return CHARACTER_BY_ID[s.esper] ? s : { ...s, esper: DEFAULTS.esper };
  } catch {
    return { ...DEFAULTS };
  }
};
const pct = (x) => `${x >= 0.995 && x < 1 ? '>99' : x > 0 && x < 0.005 ? '<1' : Math.round(x * 100)}%`;

// A number field.
function Num({ label, value, onChange, max, suffix, icon }) {
  return (
    <label className="pc__field">
      <span className="pc__lbl">
        {icon && <MaterialIcon name={icon} size={22} />}
        {label}
      </span>
      {/* Digits only: no signs, decimals or exponents; capped at max. */}
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        value={value}
        onKeyDown={(e) => {
          if (e.key.length === 1 && !/[0-9]/.test(e.key) && !e.ctrlKey && !e.metaKey) e.preventDefault();
        }}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 7);
          onChange(Math.min(max ?? Infinity, Number(digits) || 0));
        }}
      />
      {suffix && <small className="muted">{suffix}</small>}
    </label>
  );
}

// An Arc's art.
function ArcArt({ arc, size = 40 }) {
  // The Arc as the site draws it everywhere else: its Arc-type disc and player.
  if (!arc) return null;
  return (
    <span className="pc__arcp" style={{ width: Math.round(size * 1.13) }} title={arc.name}>
      <ArcPlayer arc={arc} />
    </span>
  );
}

/** The chance curve over total searches, with yours marked. */
function Curve({ p, have }) {
  const W = 320;
  const H = 110;
  const max = p.worst;
  const pts = [];
  const stepN = Math.max(1, Math.round(max / 160));
  for (let n = 0; n <= max; n += stepN) pts.push(`${(n / max) * W},${H - p.cdf[n] * H}`);
  pts.push(`${W},0`);
  const x = Math.min(W, (have / max) * W);
  return (
    <svg
      className="pc__curve"
      viewBox={`-2 -6 ${W + 4} ${H + 24}`}
      role="img"
      aria-label={`Chance curve up to ${max} searches`}
    >
      <line x1="0" y1={H} x2={W} y2={H} className="pc__axis" />
      <line x1="0" y1={H / 2} x2={W} y2={H / 2} className="pc__mid" />
      <polyline points={pts.join(' ')} className="pc__line" />
      <line x1={x} y1="0" x2={x} y2={H} className="pc__you" />
      <text x={Math.min(W - 40, Math.max(0, x + 4))} y="10" className="pc__label">
        you: {have}
      </text>
      <text x="0" y={H + 16} className="pc__label">
        0
      </text>
      <text x={W} y={H + 16} textAnchor="end" className="pc__label">
        {max} searches
      </text>
      <text x={W} y={H / 2 - 4} textAnchor="end" className="pc__label">
        50%
      </text>
    </svg>
  );
}

// The limited board for the simulator, shaped like the in-game one: a main
// loop of 28 spaces round the middle, and a side board on each side reached
// over a bridge from a Secret Fair arrow. Landing on an arrow sends the next
// roll over the bridge; the side board's last space leads back to the loop.
// Special spaces: the featured Esper first over the right bridge with their
// vehicle livery next to it, their board outfit second over the left bridge
// (the one from 200 rolls), and their glider at the top middle of the loop.
// Other spaces: Apprentice Chests (purple: 0.2% the featured Esper, else a B-class
// Arc), Hero Chests (orange: 3% the featured Esper, else a B-class Arc),
// featured A-class Esper spaces, Arc-light Mystery Boxes (a random
// A-class Arc), Lost and Warp Pieces. After roll 70 the Board Modification
// puts a Journey Together space (the featured Esper) every 5 on the loop.
// Rainbow Bridge choices aren't in it yet.
const TILE = {
  apprentice: { label: 'Apprentice Chest', short: 'Chest', cls: 'chest' },
  hero: { label: 'Hero Chest', short: 'Hero', cls: 'hero' },
  sChar: { label: 'S-class Esper', short: 'S', cls: 'schar' },
  aChar: { label: 'A-class Esper', short: 'A', cls: 'achar' },
  mystery: { label: 'Arc-light Mystery Box', short: '?', cls: 'mystery' },
  lost30: { label: 'Lost Pieces ×30', short: '×30', cls: 'lost', icon: 'Lost Piece' },
  lost50: { label: 'Lost Pieces ×50', short: '×50', cls: 'lost', icon: 'Lost Piece' },
  dice1: { label: 'Roll Again: Solid Die ×1', short: '×1', cls: 'dice', icon: 'Solid Dice' },
  dice5: { label: 'Multiple Surprises: Solid Dice ×5', short: '×5', cls: 'dice', icon: 'Solid Dice' },
  fair: { label: 'Arrow', short: '➜', cls: 'fair' },
  livery: { label: 'Mod Up! (livery)', short: 'Livery', cls: 'cosmetic' },
  outfit: { label: 'Daily Outfit', short: 'Outfit', cls: 'cosmetic' },
  glider: { label: 'Fashion Center (glider)', short: 'Glider', cls: 'cosmetic' },
  journey: { label: 'Journey Together', short: 'Journey', cls: 'journey' },
};
// 15 × 7 grid. The loop runs clockwise from the top left of columns 4 to 12.
const loopCells = [
  ...[4, 5, 6, 7, 8, 9, 10, 11, 12].map((c) => [1, c]),
  ...[2, 3, 4, 5, 6].map((r) => [r, 12]),
  ...[12, 11, 10, 9, 8, 7, 6, 5, 4].map((c) => [7, c]),
  ...[6, 5, 4, 3, 2].map((r) => [r, 4]),
];
const MAIN = [
  'apprentice',
  'lost30',
  'apprentice',
  'hero',
  'glider',
  'apprentice',
  'mystery',
  'aChar',
  'lost50',
  'fair',
  'apprentice',
  'dice1',
  'apprentice',
  'hero',
  'apprentice',
  'lost30',
  'aChar',
  'apprentice',
  'hero',
  'apprentice',
  'mystery',
  'lost30',
  'apprentice',
  'fair',
  'lost30',
  'apprentice',
  'hero',
  'apprentice',
];
const MAIN_LATE = MAIN.map((t, i) => (i % 5 === 2 && t !== 'fair' ? 'journey' : t));
// Side boards: from the arrow over a bridge, round the outside, back over a
// second bridge onto the loop.
const SIDES = {
  R: {
    from: 9,
    back: 13,
    cells: [
      [2, 14],
      [2, 15],
      [3, 15],
      [4, 15],
      [5, 15],
      [6, 15],
      [6, 14],
    ],
    tiles: ['sChar', 'livery', 'apprentice', 'lost50', 'hero', 'apprentice', 'dice5'],
    bridges: [
      [2, 13],
      [6, 13],
    ],
  },
  L: {
    from: 23,
    back: 27,
    cells: [
      [6, 2],
      [6, 1],
      [5, 1],
      [4, 1],
      [3, 1],
      [2, 1],
      [2, 2],
    ],
    tiles: ['apprentice', 'outfit', 'hero', 'aChar', 'lost50', 'mystery', 'apprentice'],
    bridges: [
      [6, 3],
      [2, 3],
    ],
  },
};
const tileAt = (pos, late) => (pos.side ? SIDES[pos.side].tiles[pos.i] : (late ? MAIN_LATE : MAIN)[pos.i]);
const step = (pos) => {
  if (pos.side) {
    const sb = SIDES[pos.side];
    return pos.i + 1 < sb.tiles.length ? { side: pos.side, i: pos.i + 1 } : { i: sb.back };
  }
  if (pos.i === SIDES.R.from && pos.enter) return { side: 'R', i: 0 };
  if (pos.i === SIDES.L.from && pos.enter) return { side: 'L', i: 0 };
  return { i: (pos.i + 1) % MAIN.length };
};
const move = (pos, d) => {
  let p = pos;
  for (let k = 0; k < d; k++) p = step(p);
  // An arrow gives its own prize (an A- or B-class Arc or an A-class Esper);
  // the next roll then starts over the bridge on the side board.
  return !p.side && (p.i === SIDES.R.from || p.i === SIDES.L.from) ? { i: p.i, enter: true } : { i: p.i, side: p.side };
};
/** Every space the token passes on the way, the last being where move() ends. */
const pathOf = (pos, d) => Array.from({ length: d }, (_, k) => move(pos, k + 1));
const same = (a, b) => a.i === b.i && (a.side ?? null) === (b.side ?? null);
// The Arc-light Mystery Box: an Arc player with a question mark, as on the game board.
const MYSTERY_ARC = { id: 'mystery', name: 'Arc-light Mystery Box', type: 'Solid' };
// Each board's A-class line-up: three Journey Together Espers on the board,
// and the other three only from the Points Gift (Offline Equations Board
// Details, Dec 2026). Theory of Fluidity and The Lifeline: the official 1.6
// update notice. Boards not listed use the Offline Equations line-up.
const A_ESPERS = ['haniel', 'skia', 'aurelia', 'mint', 'edgar', 'adler'].filter((id) => CHARACTER_BY_ID[id]);
const JOURNEY_A = {
  nitsa: ['mint', 'edgar', 'adler'],
  iroi: ['mint', 'edgar', 'adler'],
};
const journeyA = (id) => JOURNEY_A[id] ?? ['haniel', 'skia', 'aurelia'];
const BOARD_A_ARCS = ['the-forgotten', 'clear-skies', 'watch-your-heads', 'umbrella', 'drawn-blade']
  .map((id) => ARCS.find((a) => a.id === id))
  .filter(Boolean);
// Which spaces can give each kind of roll (an arrow can give any A or B prize).
const KIND_TILES = {
  apprentice: ['apprentice', 'fair'],
  hero: ['hero', 'fair'],
  aChar: ['aChar', 'fair'],
  mystery: ['mystery', 'fair'],
  lost: ['lost30', 'lost50'],
  dice1: ['dice1'],
  dice5: ['dice5'],
  outfit: ['outfit'],
  livery: ['livery'],
  glider: ['glider'],
};
const DIE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

// One space on the pull board.
function Space({ t, esper, aEsper }) {
  const tile = TILE[t];
  const who = t === 'sChar' || t === 'journey' ? esper : t === 'aChar' ? aEsper : null;
  return (
    <>
      {who ? (
        <img className="pc__face" src={`${BASE}characters/${portraitPath(who.id)}`} alt="" />
      ) : t === 'mystery' ? (
        <span className="pc__mystery">
          <ArcPlayer arc={MYSTERY_ARC} className="is-mystery" />
        </span>
      ) : tile.icon ? (
        <MaterialIcon name={tile.icon} size={22} />
      ) : null}
      <span className="pc__short">{t === 'journey' ? 'Journey' : who || t === 'mystery' ? '' : tile.short}</span>
    </>
  );
}

// A board result as a reveal card.
function boardCard(g, esper) {
  const tag = g.gift ? 'Gift' : g.rank === 'S' && g.esper ? 'New' : null;
  if (g.esper)
    return {
      rank: g.rank,
      esper: CHARACTER_BY_ID[g.esper],
      name: CHARACTER_BY_ID[g.esper]?.name,
      tag,
      count: g.rank === 'S',
    };
  if (g.arc) {
    const a = ARCS.find((x) => x.id === g.arc);
    return { rank: g.rank, arc: a, name: a?.name, tag };
  }
  if (g.item)
    return { rank: g.rank, icon: g.item, name: g.item === 'Solid Dice' ? 'Solid Dice' : 'Lost Pieces', qty: g.qty };
  const t = TILE[g.cosmetic];
  return {
    rank: g.rank,
    glyph: { glider: '🪂', livery: '🚗', outfit: '👗' }[g.cosmetic],
    label: t?.short,
    name: `${t?.label} (${esper.name})`,
  };
}

// Ten results laid out like the game's reveal: two rows of five cards, S-rank first.
function PullResults({ items, onClose }) {
  const order = { S: 0, A: 1, B: 2 };
  // S-rank first; the Points Gift card goes last, as in the game.
  const sorted = items
    .map((x, i) => ({ ...x, i }))
    .sort((a, b) => (a.tag === 'Gift') - (b.tag === 'Gift') || order[a.rank] - order[b.rank] || a.i - b.i);
  const sCount = items.filter((x) => x.count ?? (x.rank === 'S' && !x.icon && !x.glyph)).length;
  return (
    <div className="pc-reveal" role="status">
      <div className="pc-reveal__head">
        <b>
          Results ×{items.filter((x) => x.tag !== 'Gift').length}
          {items.some((x) => x.tag === 'Gift') ? ' + Gift' : ''}
        </b>
        {sCount > 0 && <span className="pc-reveal__s">{sCount} S-rank</span>}
        {onClose && (
          <button type="button" className="btn btn--quiet btn--small" onClick={onClose}>
            Close
          </button>
        )}
      </div>
      <ul className="pc-reveal__grid" style={{ '--cols': Math.min(6, Math.ceil(items.length / 2)) }}>
        {sorted.map((x) => (
          <li key={x.i} className={`pc-card is-${x.rank}${x.esper ? ' has-esper' : ''}`} title={x.name}>
            <span className="pc-card__art">
              {x.esper ? (
                <img
                  src={`${BASE}characters/hd/${portraitPath(x.esper.id)}`}
                  alt=""
                  style={{ transformOrigin: `50% ${faceY(x.esper.id) * 100}%` }}
                />
              ) : x.arc ? (
                <span className="pc-card__player">
                  <ArcPlayer arc={x.arc} />
                </span>
              ) : x.icon ? (
                <MaterialIcon name={x.icon} size={56} />
              ) : (
                <span className="pc-card__glyph">
                  {x.glyph ?? x.rank}
                  {x.label && <small>{x.label}</small>}
                </span>
              )}
            </span>
            {x.qty && <span className="pc-card__qty">×{x.qty}</span>}
            {x.tag && <span className="pc-card__tag">{x.tag}</span>}
            <span className="pc-card__foot">
              <b className="pc-card__rank">{x.rank}</b>
              <small>{x.name}</small>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Every S-rank so far, folded away until you open it.
function SRankLog({ log, unit }) {
  if (!log.length) return null;
  return (
    <details className="pc-slog">
      <summary>
        S-rank pulls <span className="pc-slog__n">{log.length}</span>
      </summary>
      <ol>
        {log.map((x, k) => (
          <li key={k} className={x.lost ? 'is-lose' : 'is-win'}>
            <span className="pc-slog__art">
              {x.esper ? (
                <img src={`${BASE}characters/${portraitPath(x.esper.id)}`} alt="" />
              ) : x.arc ? (
                <ArcPlayer arc={x.arc} />
              ) : (
                <span className="pc-slog__glyph">{x.glyph}</span>
              )}
            </span>
            <span>
              <b>{x.name}</b>
              <small className="muted">
                {unit} {x.at}
                {x.note ? ` · ${x.note}` : ''}
              </small>
            </span>
          </li>
        ))}
      </ol>
    </details>
  );
}

// The pull board.
function Board({ esper, mode }) {
  // Each A-class Esper space shows one of the board's Journey Together Espers.
  const journey = journeyA(esper.id);
  const aAt = (pos) => {
    const keys = [
      ...MAIN.map((t, i) => (t === 'aChar' ? `m${i}` : null)),
      ...Object.entries(SIDES).flatMap(([k, sb]) => sb.tiles.map((t, i) => (t === 'aChar' ? `${k}${i}` : null))),
    ].filter(Boolean);
    const n = keys.indexOf(`${pos.side ?? 'm'}${pos.i}`);
    return CHARACTER_BY_ID[journey[(n < 0 ? 0 : n) % journey.length]];
  };
  const fresh = {
    pos: { i: 0 },
    state: { pity: 0, gift: 0 },
    die: 0,
    got: null,
    rolls: 0,
    s: 0,
    warp: 0,
    lost: 0,
    dice: 0,
    log: [],
  };
  const [b, setB] = useState(fresh);
  const late = b.state.pity >= BOARD.softFrom;
  const [ten, setTen] = useState(null);
  const [full, setFull] = useState(null); // { rolls, start, batch, key } while the full reveal plays
  const roll = (times) => {
    let cur = b;
    const batch = [];
    const rolls = [];
    for (let n = 0; n < times; n++) {
      const lateNow = cur.state.pity >= BOARD.softFrom;
      const r = boardRoll(cur.state);
      // Spaces that can give this roll; a die face that lands on one.
      const want = r.s
        ? r.kind === 'journey'
          ? lateNow
            ? ['journey', 'sChar']
            : ['sChar']
          : [r.kind]
        : KIND_TILES[r.kind];
      const faces = [1, 2, 3, 4, 5, 6].filter((d) => want.includes(tileAt(move(cur.pos, d), lateNow)));
      const die = faces.length ? pick(faces) : 1 + Math.floor(Math.random() * 6);
      const pos = move(cur.pos, die);
      const tile = tileAt(pos, lateNow);
      const path = pathOf(cur.pos, die);
      const first = batch.length;
      let got;
      let warp = 0;
      let lost = 0;
      let dice = 0;
      if (r.s) got = { rank: 'S', esper: esper.id, text: `${esper.name}!` };
      else if (r.kind === 'apprentice' || r.kind === 'hero') {
        const a = pick(B_ARCS);
        got = { rank: 'B', arc: a.id, text: `B-class Arc: ${a.name}` };
        lost += 20;
      } else if (r.kind === 'aChar') {
        const who = tile === 'aChar' ? aAt(pos) : CHARACTER_BY_ID[pick(journey)];
        got = { rank: 'A', esper: who?.id, text: `A-class Esper: ${who?.name}` };
      } else if (r.kind === 'mystery') {
        const a = pick(BOARD_A_ARCS);
        got = { rank: 'A', arc: a?.id, text: `A-class Arc: ${a?.name}` };
        warp += 4;
      } else if (r.kind === 'lost') {
        const q = tile === 'lost50' ? 50 : 30;
        got = { rank: 'A', item: 'Lost Piece', qty: q, text: `Lost Pieces ×${q}`, kind: 'lost' };
        lost += q;
      } else if (r.kind === 'dice1' || r.kind === 'dice5') {
        const q = r.kind === 'dice5' ? 5 : 1;
        got = { rank: 'S', item: 'Solid Dice', qty: q, text: `Solid Dice ×${q}`, kind: r.kind };
        dice += q;
      } else {
        const what = { outfit: 'Daily Outfit', livery: 'Vehicle livery', glider: 'Glider skin' }[r.kind];
        got = { rank: 'S', cosmetic: r.kind, text: `${what} for ${esper.name}`, kind: r.kind };
      }
      if (r.kind === 'hero' && !r.s) warp += 2;
      batch.push({ ...got, tile });
      // The Points Gift every 10 rolls: an extra A-class item.
      if (r.gift) {
        const gift =
          r.gift === 'esper'
            ? (() => {
                const c = CHARACTER_BY_ID[pick(A_ESPERS)];
                return { rank: 'A', esper: c?.id, text: `Points Gift: ${c?.name}`, gift: true };
              })()
            : (() => {
                const a = pick(BOARD_A_ARCS);
                warp += 4;
                return { rank: 'A', arc: a?.id, text: `Points Gift: ${a?.name}`, gift: true };
              })();
        batch.push({ ...gift, tile: 'gift' });
      }
      rolls.push({ path, die, late: lateNow, cards: batch.slice(first).map((x) => boardCard(x, esper)) });
      // S-rank prizes for the folded list: the Esper and the cosmetics (not dice).
      const log =
        got.rank === 'S' && !got.item
          ? [
              ...cur.log,
              {
                ...boardCard(got, esper),
                name: got.esper ? esper.name : got.text,
                at: cur.rolls + 1,
                note: got.esper ? `pity ${cur.state.pity + 1}` : 'cosmetic',
              },
            ]
          : cur.log;
      cur = {
        pos,
        state: r.state,
        die,
        got: { ...got, tile },
        rolls: cur.rolls + 1,
        s: cur.s + (r.s ? 1 : 0),
        warp: cur.warp + warp,
        lost: cur.lost + lost,
        dice: cur.dice + dice,
        log,
      };
    }
    setB(cur);
    setTen(times > 1 ? batch : null);
    setFull(mode === 'full' && !reducedMotion() ? { rolls, batch, start: b.pos, key: Date.now() } : null);
  };
  const g = b.got;
  // The board with the token at `at`; the full reveal draws it at every step.
  const drawBoard = (at, late, die) => {
    const main = late ? MAIN_LATE : MAIN;
    const spaces = [
      ...main.map((t, i) => ({ t, pos: { i }, cell: loopCells[i] })),
      ...Object.entries(SIDES).flatMap(([side, sb]) =>
        sb.tiles.map((t, i) => ({ t, pos: { side, i }, cell: sb.cells[i] })),
      ),
    ];
    return (
      <div className={`pc__board${late ? ' is-late' : ''}`} aria-label="Board">
        {spaces.map(({ t, pos, cell }) => (
          <div
            key={`${pos.side ?? 'm'}${pos.i}`}
            className={`pc__space is-${TILE[t].cls}${pos.side ? ' is-side' : ''}${same(at, pos) ? ' is-here' : ''}`}
            style={{ gridRow: cell[0], gridColumn: cell[1] }}
            title={
              t === 'sChar' || t === 'journey'
                ? `${TILE[t].label}: ${esper.name}`
                : t === 'aChar'
                  ? `Journey Together: ${aAt(pos)?.name}`
                  : TILE[t].label
            }
          >
            <Space t={t} esper={esper} aEsper={t === 'aChar' ? aAt(pos) : null} />
            {same(at, pos) && <i className="pc__token" aria-label="You are here" />}
          </div>
        ))}
        {Object.values(SIDES).flatMap((sb) =>
          sb.bridges.map(([r, c]) => (
            <div key={`${r}-${c}`} className="pc__bridge" style={{ gridRow: r, gridColumn: c }} aria-hidden="true" />
          )),
        )}
        <div className="pc__boardmid">
          {die}
          {late && <small className="pc__mod">Board Modification</small>}
        </div>
      </div>
    );
  };
  return (
    <div className="pc__play">
      <h5 className="pc__h5">Limited board</h5>
      <ul className="pc__track small">
        <li>
          Guaranteed 1 additional <b className="is-a">A-class</b> item within roll ×10{' '}
          <span>{b.state.gift ?? 0}/10</span>
        </li>
        <li>
          Guaranteed <b className="is-s">S-class</b> Esper {esper.name} within roll ×90 <span>{b.state.pity}/90</span>
        </li>
        <li>
          Triggers <b>Board Modification</b> after roll ×70 <span>{Math.min(b.state.pity, 70)}/70</span>
        </li>
      </ul>
      {drawBoard(
        b.pos,
        late,
        <div className="pc__die" aria-label={b.die ? `Rolled ${b.die}` : 'Not rolled yet'}>
          {b.die ? DIE[b.die] : '🎲'}
        </div>,
      )}
      <div className="pc__under">
        {g && (
          <div className={`pc__got is-${g.rank}`}>
            {g.esper && CHARACTER_BY_ID[g.esper] && <Portrait character={CHARACTER_BY_ID[g.esper]} size="md" />}
            {g.arc && (
              <span className="pc__gotarc">
                <ArcPlayer arc={ARCS.find((a) => a.id === g.arc)} />
              </span>
            )}
            {g.item && <MaterialIcon name={g.item} size={36} />}
            <span>
              {TILE[g.tile] && g.text !== TILE[g.tile].label && <small>{TILE[g.tile].label}</small>}
              {g.text}
            </span>
          </div>
        )}
        <div className="pc__simrow">
          <button type="button" className="btn btn--small" onClick={() => roll(1)}>
            Roll ×1
          </button>
          <button type="button" className="btn btn--small" onClick={() => roll(10)}>
            Roll ×10
          </button>
          <button type="button" className="btn btn--quiet btn--small" onClick={() => (setB(fresh), setTen(null))}>
            Reset
          </button>
        </div>
      </div>
      {ten && <PullResults items={ten.map((g) => boardCard(g, esper))} onClose={() => setTen(null)} />}
      {full && (
        <FullReveal
          key={full.key}
          rolls={full.rolls}
          start={full.start}
          board={drawBoard}
          again={`Roll ×${full.rolls.length}`}
          onAgain={() => roll(full.rolls.length)}
          onClose={() => setFull(null)}
        >
          <PullResults items={full.batch.map((g) => boardCard(g, esper))} />
        </FullReveal>
      )}
      <SRankLog log={b.log} unit="Roll" />
      <ul className="pc-stats">
        <li>
          <b>{b.rolls}</b> rolls
        </li>
        <li>
          <b>{b.s}</b> × {esper.name}
        </li>
        <li>
          <b>+{b.warp}</b> Warp
        </li>
        <li>
          <b>+{b.lost}</b> Lost
        </li>
        <li>
          <b>+{b.dice}</b> Solid Dice
        </li>
      </ul>
      <details className="pc-how">
        <summary>Board key and rates</summary>
        <ul className="pc__legend small">
          {['apprentice', 'hero', 'sChar', 'aChar', 'mystery', 'lost30', 'dice1', 'glider', 'fair', 'journey'].map(
            (t) => (
              <li key={t}>
                <i className={`is-${TILE[t].cls}`} />
                {t === 'lost30'
                  ? 'Lost Piece Box'
                  : t === 'dice1'
                    ? 'Solid Dice (Roll Again ×1, Multiple Surprises ×5)'
                    : t === 'aChar'
                      ? 'Journey Together (A-class Esper)'
                      : t === 'sChar'
                        ? `Journey Together (${esper.name})`
                        : t === 'glider'
                          ? 'Glider, livery and Daily Outfit'
                          : t === 'fair'
                            ? 'Arrow: an A or B prize, then over the bridge next roll'
                            : t === 'journey'
                              ? `Journey Together (${esper.name}, after Board Modification)`
                              : TILE[t].label}
              </li>
            ),
          )}
        </ul>
        <ul className="pc-rates small muted">
          <li>Apprentice Chest 45.93% ({esper.name} 0.2%)</li>
          <li>Hero Chest 20.07% ({esper.name} 3%, +2 Warp)</li>
          <li>Lost Piece Box 15.47%</li>
          <li>Journey Together 10.86%</li>
          <li>Mystery Box 3.31%</li>
          <li>Cosmetics 2.37%</li>
          <li>Solid Dice 1.95%</li>
        </ul>
        <p className="small muted">
          Rates from the board’s Rules page. Every 10 rolls a Points Gift adds an A-class Esper (20%) or Arc (80%).
          A-class Arcs give +4 Warp Pieces, B-class Arcs +20 Lost Pieces. Just for fun: the token lands on a space that
          gives each result.
        </p>
      </details>
    </div>
  );
}

// Arc pulls as reveal cards.
const arcCards = (tiles) =>
  tiles.map((t) => ({
    rank: t.rank,
    arc: t.arc,
    name: t.arc?.name,
    tag: t.rank === 'S' ? (t.featured ? 'Won' : 'Lost') : null,
  }));

// Arc banner pulls.
function ArcPulls({ arc, mode }) {
  const fresh = { state: { s: 0, f: 0, aPity: 0 }, tiles: [], total: 0, got: 0, log: [] };
  const [p, setP] = useState(fresh);
  const [full, setFull] = useState(null); // { tiles, key } while the full reveal plays
  const ten = () => {
    let st = p.state;
    const tiles = [];
    let got = 0;
    const log = [];
    for (let i = 0; i < 10; i++) {
      const since = st.s + 1;
      const r = arcOnce(st);
      st = r.state;
      const a =
        r.rank === 'S'
          ? r.featured && arc
            ? arc
            : pick(S_ARCS.filter((x) => x.id !== arc?.id))
          : r.rank === 'A'
            ? pick(A_ARCS)
            : pick(B_ARCS);
      if (r.rank === 'S' && r.featured) got += 1;
      if (r.rank === 'S')
        log.push({
          arc: a,
          name: a?.name,
          at: p.total + i + 1,
          lost: !r.featured,
          note: `${since} since the last S-rank · ${r.featured ? 'featured' : 'lost the 75/25'}`,
        });
      tiles.push({ ...r, arc: a });
    }
    setFull(mode === 'full' && !reducedMotion() ? { tiles, key: Date.now() } : null);
    setP({ state: st, tiles, total: p.total + 10, got: p.got + got, log: [...p.log, ...log] });
  };
  return (
    <div className="pc__play">
      <h5 className="pc__h5">Arc banner</h5>
      <div className="pc__simrow">
        <button type="button" className="btn btn--small" onClick={ten}>
          Pull ×10
        </button>
        <button type="button" className="btn btn--quiet btn--small" onClick={() => setP(fresh)}>
          Reset
        </button>
      </div>
      {p.tiles.length > 0 && <PullResults items={arcCards(p.tiles)} />}
      {full && (
        <FullReveal
          key={full.key}
          items={arcCards(full.tiles)}
          start={MYSTERY_ARC}
          again="Pull ×10"
          onAgain={ten}
          onClose={() => setFull(null)}
        >
          <PullResults items={arcCards(full.tiles)} />
        </FullReveal>
      )}
      <SRankLog log={p.log} unit="Pull" />
      <ul className="pc-stats">
        <li>
          <b>{p.total}</b> pulls
        </li>
        <li>
          <b>{p.got}</b> × {arc?.name ?? 'featured Arc'}
        </li>
        <li>
          <b>{p.state.s}</b> since an S-rank
        </li>
        <li>
          <b>{p.state.f}</b> since the featured one
        </li>
      </ul>
      <details className="pc-how">
        <summary>How it works</summary>
        <p className="small muted">
          An S-rank Arc is the featured one 75% of the time (“Won”); “Lost” marks the other 25%. Those come from the
          standard Arc banner pool (no Battle Pass, paid or other limited Arcs).
        </p>
      </details>
    </div>
  );
}

// Pull calculator (Tools): the chance of a goal like A0T1 with the Annulith,
// dice and Tri-Keys you have, from your pity, plus a board and Arc simulator.
export default function PullCalculator() {
  const [s, setS] = useState(load);
  const set = (patch) => {
    const next = { ...s, ...patch };
    setS(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* not remembered */
    }
  };
  const esper = CHARACTER_BY_ID[s.esper];
  const arc = signatureArc(esper.id);
  const budget = { annulith: s.annulith, dice: s.dice, keys: s.keys };
  const have = searchesFrom(budget);
  const goal = useMemo(() => plan(s), [s.espers, s.arcs, s.pity, s.arcPityS, s.arcPityF]); // eslint-disable-line react-hooks/exhaustive-deps
  const ladder = useMemo(() => {
    const steps = [];
    if (s.espers) {
      steps.push({ espers: 1, arcs: 0 });
      if (s.arcs) steps.push({ espers: 1, arcs: s.arcs });
      for (let e = 2; e <= s.espers; e++) steps.push({ espers: e, arcs: s.arcs });
    } else for (let a = 1; a <= s.arcs; a++) steps.push({ espers: 0, arcs: a });
    return steps.map((g) => ({ ...g, chance: plan({ ...s, ...g }).chance(budget) }));
  }, [s]); // eslint-disable-line react-hooks/exhaustive-deps
  const [sim, setSim] = useState(null);
  const chance = goal.chance(budget);
  const none = !s.espers && !s.arcs;
  const arcName = arc?.name ?? 'their Arc';

  return (
    <section className="tool pc">
      <h3 className="pc__h">Pull calculator</h3>
      <p className="muted small">
        Your chance of a goal like A0T1 with what you have, from your pity. Esper boards and Arc banners are separate,
        each with its own pity. Kept in this browser. To roll for fun, try the{' '}
        <a href="#pull-simulator">Pull simulator</a>.
      </p>

      <div className="pc__grid">
        <fieldset className="pc__box">
          <legend>What you have</legend>
          <Num label="Annulith" icon="Annulith" value={s.annulith} onChange={(v) => set({ annulith: v })} />
          <Num label="Solid Dice" icon="Solid Dice" value={s.dice} onChange={(v) => set({ dice: v })} />
          <Num label="Tri-Keys" icon="Tri-Key" value={s.keys} onChange={(v) => set({ keys: v })} />
          <p className="pc__total">
            = <b>{have}</b> searches <span className="muted small">({ANNULITH_PER} Annulith each)</span>
          </p>
        </fieldset>
        <fieldset className="pc__box">
          <legend>Limited board</legend>
          <p className="pc__rule">
            0.99% a roll. From roll 70 a Journey Together tile every 5 to 6 spaces (about 19.6%). The Esper by 90. No
            50/50.
          </p>
          <div className="pc__who">
            <Portrait character={esper} size="md" />
            <label className="pc__field pc__field--wide">
              <span className="sr-only">Esper</span>
              <select value={esper.id} onChange={(e) => set({ esper: e.target.value })}>
                {NOW.length > 0 && (
                  <optgroup label="On a board now">
                    {NOW.map((id) => (
                      <option key={id} value={id}>
                        {CHARACTER_BY_ID[id].name}
                      </option>
                    ))}
                  </optgroup>
                )}
                <optgroup label="Other limited Espers">
                  {LIMITED.filter((id) => !NOW.includes(id)).map((id) => (
                    <option key={id} value={id}>
                      {CHARACTER_BY_ID[id].name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
          </div>
          <label className="pc__field">
            <span>Goal</span>
            <select value={s.espers} onChange={(e) => set({ espers: Number(e.target.value) })}>
              <option value={0}>No Esper</option>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>
                  A{n - 1}
                </option>
              ))}
            </select>
          </label>
          <Num
            label="Rolls since the last S-rank"
            value={s.pity}
            max={89}
            onChange={(v) => set({ pity: v })}
            suffix="of 90"
          />
        </fieldset>
        <fieldset className="pc__box">
          <legend>Arc banner</legend>
          <p className="pc__rule">
            Its own banner, 10 Tri-Keys a go. 3% a pull for an S-rank Arc, one by 60. 25% of them are the featured Arc,
            which comes by 80.
          </p>
          <div className="pc__who">
            <ArcArt arc={arc} size={44} />
            <span className="pc__wname">{arc ? arc.name : `No signature Arc for ${esper.name} yet`}</span>
          </div>
          <label className="pc__field">
            <span>Goal</span>
            <select value={s.arcs} onChange={(e) => set({ arcs: Number(e.target.value) })}>
              <option value={0}>No Arc</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  T{n}
                </option>
              ))}
            </select>
          </label>
          <Num
            label="Pulls since an S-rank Arc"
            value={s.arcPityS}
            max={ARC.hardS - 1}
            onChange={(v) => set({ arcPityS: v, arcPityF: Math.max(s.arcPityF, v) })}
            suffix="of 60"
          />
          <Num
            label="Pulls since the featured Arc"
            value={s.arcPityF}
            max={ARC.hardF - 1}
            onChange={(v) => set({ arcPityF: v, arcPityS: Math.min(s.arcPityS, v) })}
            suffix="of 80"
          />
        </fieldset>
      </div>

      {!none && (
        <div className="pc__result" role="status">
          <div className="pc__big">
            <b>{pct(chance)}</b>
            <span>
              chance of <b>{goalName(s.espers, s.arcs)}</b> with what you have
            </span>
          </div>
          <dl className="pc__stats">
            <div>
              <dt>Half the time</dt>
              <dd>{goal.at(0.5)} searches</dd>
            </div>
            <div>
              <dt>9 times in 10</dt>
              <dd>{goal.at(0.9)} searches</dd>
            </div>
            <div>
              <dt>Worst case</dt>
              <dd>{goal.worst} searches</dd>
            </div>
            <div>
              <dt>Still needed (worst)</dt>
              <dd>{Math.max(0, goal.worst - have)} searches</dd>
            </div>
          </dl>
          <Curve p={goal} have={have} />
          {ladder.length > 1 && (
            <ul className="pc__ladder">
              {ladder.map((g) => (
                <li key={`${g.espers}-${g.arcs}`}>
                  <span className="pc__step">
                    {g.espers > 0 && <Portrait character={esper} size="sm" />}
                    {g.arcs > 0 && arc && <ArcArt arc={arc} size={22} />}
                    {goalName(g.espers, g.arcs)}
                  </span>
                  <span className="pc__bar" aria-hidden="true">
                    <span style={{ width: `${g.chance * 100}%` }} />
                  </span>
                  <b>{pct(g.chance)}</b>
                </li>
              ))}
            </ul>
          )}
          <p className="small muted">
            Solid Dice go on {esper.name}’s board and Tri-Keys on the Arc banner. Annulith tops up the board first, then
            {` ${arcName}`} in 10-pulls. Searches above count dice and Tri-Keys alike.
          </p>
        </div>
      )}

      <div className="pc__sim">
        <h4 className="pc__h4">Simulate</h4>
        <div className="pc__simrow">
          <button
            type="button"
            className="btn btn--primary btn--small"
            disabled={none || !have}
            onClick={() => setSim(simulatePlan({ ...s }))}
          >
            Simulate my plan
          </button>
          {sim && (
            <span className="small">
              Got <b>{goalName(sim.espers, sim.arcs)}</b> with {sim.rolls} rolls and {sim.pulls} Arc pulls
              {sim.espers >= s.espers && sim.arcs >= s.arcs ? '.' : ', short of the goal.'}
            </span>
          )}
        </div>
        {sim?.log.length > 0 && (
          <ol className="pc__log small">
            {sim.log.map((l, i) => (
              <li key={i} className={l.kind === 'esper' || l.featured ? 'is-win' : 'is-lose'}>
                {l.kind === 'esper' && <Portrait character={esper} size="sm" />}
                {l.kind === 'arc' && l.featured && <ArcArt arc={arc} size={22} />}
                <span>
                  {l.kind === 'esper'
                    ? `Roll ${l.at}: ${esper.name}${l.soft ? ' (Journey Together after the reshuffle)' : ''}`
                    : `Arc pull ${l.at}: ${l.featured ? arcName : 'another S-rank Arc'}`}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

// Pull simulator (Tools): roll the limited board and pull on the Arc banner for
// fun, with every S-rank kept in a list.
const SIM_KEY = 'nte-team-builder:pullSimEsper';
// Tools: the Pull simulator.
const MODE_KEY = 'nte-team-builder:pullReveal';
export function PullSimulator() {
  const [esperId, setEsperId] = useState(() => {
    try {
      return localStorage.getItem(SIM_KEY) || load().esper;
    } catch {
      return load().esper;
    }
  });
  const esper = CHARACTER_BY_ID[esperId] ?? CHARACTER_BY_ID[NOW[0] ?? LIMITED[0]];
  const arc = signatureArc(esper.id);
  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem(MODE_KEY) === 'quick' ? 'quick' : 'full';
    } catch {
      return 'full';
    }
  });
  const pickMode = (m) => {
    setMode(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {
      /* not remembered */
    }
  };
  const pickEsper = (id) => {
    setEsperId(id);
    try {
      localStorage.setItem(SIM_KEY, id);
    } catch {
      /* not remembered */
    }
  };
  return (
    <section className="tool pc">
      <h3 className="pc__h">Pull simulator</h3>
      <p className="muted small">
        Roll the limited board and pull on the Arc banner for fun, with the real odds and pity. Your chance of a goal is
        in the <a href="#pull-calculator">Pull calculator</a>.
      </p>
      <div className="pc__who">
        <Portrait character={esper} size="md" />
        <label className="pc__field pc__field--wide">
          <span className="sr-only">Esper</span>
          <select value={esper.id} onChange={(e) => pickEsper(e.target.value)}>
            {NOW.length > 0 && (
              <optgroup label="On a board now">
                {NOW.map((id) => (
                  <option key={id} value={id}>
                    {CHARACTER_BY_ID[id].name}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Other limited Espers">
              {LIMITED.filter((id) => !NOW.includes(id)).map((id) => (
                <option key={id} value={id}>
                  {CHARACTER_BY_ID[id].name}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        {arc && <span className="pc__wname">{arc.name}</span>}
      </div>
      <div className="pc__mode">
        <span id="sim-reveal">Reveal</span>
        <div className="chips" role="radiogroup" aria-labelledby="sim-reveal">
          {[
            ['full', 'Full'],
            ['quick', 'Quick'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              className="chip chip--small"
              aria-checked={mode === id}
              aria-pressed={mode === id}
              onClick={() => pickMode(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <small className="muted">
          {mode === 'full' ? 'The whole animation, full screen' : 'Straight to your results, right here'}
        </small>
      </div>
      <Board key={`b-${esper.id}`} esper={esper} mode={mode} />
      <ArcPulls key={`a-${esper.id}`} arc={arc} mode={mode} />
    </section>
  );
}
