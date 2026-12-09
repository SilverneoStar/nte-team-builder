import { useMemo, useState } from 'react';
import { ANNULITH_PER, ARC, BOARD, arcOnce, goalName, plan, rollOnce, searchesFrom, simulatePlan } from '../lib/gacha.js';
import { CHARACTERS, CHARACTER_BY_ID } from '../data/characters.js';
import { ARCS } from '../data/arcs.js';
import { BANNERS } from '../data/banners.js';
import Portrait from './Portrait.jsx';
import MaterialIcon from './MaterialIcon.jsx';
import { arcArtFile } from '../lib/arcPlayer.js';

const BASE = import.meta.env.BASE_URL;
const KEY = 'nte-team-builder:pullCalc';
const today = new Date().toISOString().slice(0, 10);
const of = (b) => [...(b.characters ?? []), ...(b.reruns ?? [])];
// Limited Espers with a board, newest first, and who's on a board today.
const NOW = BANNERS.filter((b) => b.start <= today && today <= b.end).flatMap(of).filter((id) => CHARACTER_BY_ID[id]);
const LIMITED = [...new Set(BANNERS.slice().reverse().flatMap(of))].filter((id) => CHARACTER_BY_ID[id]);
const signatureArc = (id) => ARCS.find((a) => a.signature === id) ?? null;
const A_ESPERS = CHARACTERS.filter((c) => c.rarity === 'A' && !c.upcoming);
const A_ARCS = ARCS.filter((a) => a.rarity === 'A' && !a.upcoming);
const B_ARCS = ARCS.filter((a) => a.rarity === 'B' && !a.upcoming);
const S_ARCS = ARCS.filter((a) => a.rarity === 'S' && !a.upcoming);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const DEFAULTS = { esper: NOW[0] ?? LIMITED[0], annulith: 0, dice: 0, keys: 0, espers: 1, arcs: 1, pity: 0, arcPityS: 0, arcPityF: 0 };
const load = () => {
  try {
    const s = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    return CHARACTER_BY_ID[s.esper] ? s : { ...s, esper: DEFAULTS.esper };
  } catch {
    return { ...DEFAULTS };
  }
};
const pct = (x) => `${x >= 0.995 && x < 1 ? '>99' : x > 0 && x < 0.005 ? '<1' : Math.round(x * 100)}%`;

function Num({ label, value, onChange, max, suffix, icon }) {
  return (
    <label className="pc__field">
      <span className="pc__lbl">
        {icon && <MaterialIcon name={icon} size={22} />}
        {label}
      </span>
      <input
        type="number"
        inputMode="numeric"
        min="0"
        max={max}
        value={value}
        onChange={(e) => onChange(Math.max(0, Math.min(max ?? Infinity, Math.floor(Number(e.target.value) || 0))))}
      />
      {suffix && <small className="muted">{suffix}</small>}
    </label>
  );
}

function ArcArt({ arc, size = 40 }) {
  // Arc icon, or the Arc player's art for Arcs without one yet, or the rank letter.
  const [step, setStep] = useState({ id: null, n: 0 });
  if (!arc) return null;
  const n = step.id === arc.id ? step.n : 0;
  const srcs = [`${BASE}arcs/${arc.id}.webp`, `${BASE}arc-player/art/${arcArtFile(arc.id)}`];
  if (n >= srcs.length)
    return (
      <span className="pc__arcletter" style={{ width: size, height: size }}>
        {arc.rarity}
      </span>
    );
  return (
    <img
      className="pc__arc"
      src={srcs[n]}
      width={size}
      height={size}
      alt={arc.name}
      title={arc.name}
      onError={() => setStep({ id: arc.id, n: n + 1 })}
    />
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
    <svg className="pc__curve" viewBox={`-2 -6 ${W + 4} ${H + 24}`} role="img" aria-label={`Chance curve up to ${max} searches`}>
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

// The limited board for the simulator, after the in-game one: 20 spaces round
// a 6 × 6 grid of Apprentice Chests (purple: 0.2% the featured Esper, else a
// B-class Arc), Hero Chests (orange: 3% the featured Esper, else a B-class
// Arc), featured S and A-class character spaces, Arc-light Mystery Boxes (a
// random A-class Arc) and Lost and Warp Piece spaces. After roll 70 the Board
// Modification puts a Journey Together space (the featured Esper) every 5.
// Secret Fair arrows and Rainbow Bridges aren't in it yet.
const TILE = {
  apprentice: { label: 'Apprentice Chest', short: 'Chest', cls: 'chest' },
  hero: { label: 'Hero Chest', short: 'Hero', cls: 'hero' },
  sChar: { label: 'S-class Esper', short: 'S', cls: 'schar' },
  aChar: { label: 'A-class Esper', short: 'A', cls: 'achar' },
  mystery: { label: 'Arc-light Mystery Box', short: 'Box', cls: 'mystery' },
  lost30: { label: 'Lost Pieces ×30', short: '×30', cls: 'lost', icon: 'Lost Piece' },
  lost50: { label: 'Lost Pieces ×50', short: '×50', cls: 'lost', icon: 'Lost Piece' },
  warp: { label: 'Warp Pieces', short: 'Warp', cls: 'warp', icon: 'Warp Piece' },
  journey: { label: 'Journey Together', short: 'Journey', cls: 'journey' },
};
const EARLY = ['apprentice', 'lost30', 'apprentice', 'hero', 'aChar', 'apprentice', 'mystery', 'lost50', 'apprentice', 'warp', 'apprentice', 'hero', 'apprentice', 'aChar', 'lost30', 'apprentice', 'sChar', 'apprentice', 'mystery', 'warp'];
const LATE = EARLY.map((t, i) => (i % 5 === 1 ? 'journey' : t));
// Which spaces can give each result.
const FITS = {
  S: ['journey', 'sChar', 'hero', 'apprentice'],
  A: ['aChar', 'mystery'],
  B: ['apprentice', 'hero', 'lost30', 'lost50', 'warp'],
};
// Grid cell (row, column) of each space, clockwise from the top left.
const CELL = [
  ...[0, 1, 2, 3, 4, 5].map((c) => [1, c + 1]),
  ...[1, 2, 3, 4].map((r) => [r + 1, 6]),
  ...[5, 4, 3, 2, 1, 0].map((c) => [6, c + 1]),
  ...[4, 3, 2, 1].map((r) => [r + 1, 1]),
];
const DIE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

function Space({ t, esper, aEsper }) {
  const tile = TILE[t];
  const who = t === 'sChar' || t === 'journey' ? esper : t === 'aChar' ? aEsper : null;
  return (
    <>
      {who ? (
        <Portrait character={who} size="sm" />
      ) : tile.icon ? (
        <MaterialIcon name={tile.icon} size={20} />
      ) : t === 'mystery' ? (
        <b className="pc__q">?</b>
      ) : null}
      <span className="pc__long">{t === 'journey' ? 'Journey Together' : who ? who.name : tile.label}</span>
      <span className="pc__short">{tile.short}</span>
    </>
  );
}

function Board({ esper }) {
  const [aEsper] = useState(() => pick(A_ESPERS));
  const fresh = { pos: 0, state: { pity: 0, aPity: 0 }, die: 0, got: null, rolls: 0, s: 0 };
  const [b, setB] = useState(fresh);
  const late = b.state.pity >= BOARD.softFrom;
  const layout = late ? LATE : EARLY;
  const roll = (times) => {
    let cur = b;
    for (let i = 0; i < times; i++) {
      const lay = cur.state.pity >= BOARD.softFrom ? LATE : EARLY;
      const r = rollOnce(cur.state);
      // Pick a die face that lands on a space able to give this result.
      const faces = [1, 2, 3, 4, 5, 6].filter((d) => FITS[r.rank].includes(lay[(cur.pos + d) % 20]));
      const die = faces.length ? pick(faces) : 1 + Math.floor(Math.random() * 6);
      const pos = (cur.pos + die) % 20;
      const tile = lay[pos];
      let got;
      if (r.rank === 'S') got = { rank: 'S', esper: esper.id, text: `${esper.name}!` };
      else if (r.rank === 'A') {
        if (tile === 'aChar') got = { rank: 'A', esper: aEsper?.id, text: `A-class Esper: ${aEsper?.name}` };
        else {
          const a = pick(A_ARCS);
          got = { rank: 'A', arc: a?.id, text: `A-class Arc: ${a?.name}` };
        }
      } else if ((tile === 'apprentice' || tile === 'hero') && B_ARCS.length) {
        const a = pick(B_ARCS);
        got = { rank: 'B', arc: a.id, text: `B-class Arc: ${a.name}` };
      } else got = { rank: 'B', text: TILE[tile].label };
      cur = { pos, state: r.state, die, got: { ...got, tile }, rolls: cur.rolls + 1, s: cur.s + (r.rank === 'S') };
    }
    setB(cur);
  };
  const g = b.got;
  const aLeft = b.state.aPity ?? 0;
  return (
    <div className="pc__play">
      <h5 className="pc__h5">Limited board</h5>
      <ul className="pc__track small">
        <li>
          Guaranteed 1 additional <b className="is-a">A-class</b> item within roll ×10 <span>{aLeft}/10</span>
        </li>
        <li>
          Guaranteed <b className="is-s">S-class</b> Esper {esper.name} within roll ×90 <span>{b.state.pity}/90</span>
        </li>
        <li>
          Triggers <b>Board Modification</b> after roll ×70 <span>{Math.min(b.state.pity, 70)}/70</span>
        </li>
      </ul>
      <div className={`pc__board${late ? ' is-late' : ''}`} aria-label="Board">
        {layout.map((t, i) => (
          <div
            key={i}
            className={`pc__space is-${TILE[t].cls}${b.pos === i ? ' is-here' : ''}`}
            style={{ gridRow: CELL[i][0], gridColumn: CELL[i][1] }}
            title={TILE[t].label}
          >
            <Space t={t} esper={esper} aEsper={aEsper} />
            {b.pos === i && <i className="pc__token" aria-label="You are here" />}
          </div>
        ))}
        <div className="pc__boardmid">
          <div className="pc__die" aria-label={b.die ? `Rolled ${b.die}` : 'Not rolled yet'}>
            {b.die ? DIE[b.die] : '🎲'}
          </div>
          {g && (
            <div className={`pc__got is-${g.rank}`}>
              {g.esper && CHARACTER_BY_ID[g.esper] && <Portrait character={CHARACTER_BY_ID[g.esper]} size="md" />}
              {g.arc && <ArcArt arc={ARCS.find((a) => a.id === g.arc)} size={44} />}
              {!g.esper && !g.arc && TILE[g.tile].icon && <MaterialIcon name={TILE[g.tile].icon} size={36} />}
              <span>
                {g.text !== TILE[g.tile].label && <small>{TILE[g.tile].label}</small>}
                {g.text}
              </span>
            </div>
          )}
          <div className="pc__simrow pc__simrow--c">
            <button type="button" className="btn btn--small" onClick={() => roll(1)}>
              Roll ×1
            </button>
            <button type="button" className="btn btn--small" onClick={() => roll(10)}>
              Roll ×10
            </button>
            <button type="button" className="btn btn--quiet btn--small" onClick={() => setB(fresh)}>
              Reset
            </button>
          </div>
        </div>
      </div>
      <p className="small muted">
        {b.rolls} rolls · {b.s} × {esper.name}
        {late ? ' · Board Modification: Journey Together every 5 spaces' : ''}. Apprentice Chests give {esper.name} 0.2% of the
        time and Hero Chests 3%, otherwise a B-class Arc. Just for fun: the result follows the published odds and the token
        lands on a space that gives it.
      </p>
    </div>
  );
}

function ArcPulls({ arc }) {
  const fresh = { state: { s: 0, f: 0, aPity: 0 }, tiles: [], total: 0, got: 0 };
  const [p, setP] = useState(fresh);
  const ten = () => {
    let st = p.state;
    const tiles = [];
    let got = 0;
    for (let i = 0; i < 10; i++) {
      const r = arcOnce(st);
      st = r.state;
      const a = r.rank === 'S' ? (r.featured && arc ? arc : pick(S_ARCS.filter((x) => x.id !== arc?.id))) : r.rank === 'A' ? pick(A_ARCS) : pick(B_ARCS);
      if (r.rank === 'S' && r.featured) got += 1;
      tiles.push({ ...r, arc: a });
    }
    setP({ state: st, tiles, total: p.total + 10, got: p.got + got });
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
      {p.tiles.length > 0 && (
        <ul className="pc__tiles" aria-label="Last pulls">
          {p.tiles.map((t, i) => (
            <li key={i} className={`is-${t.rank}${t.rank === 'S' && !t.featured ? ' is-lost' : ''}`}>
              {t.arc ? <ArcArt arc={t.arc} size={40} /> : t.rank}
              {t.rank === 'S' && <small>{t.featured ? '★' : 'S'}</small>}
            </li>
          ))}
        </ul>
      )}
      <p className="small muted">
        {p.total} pulls · {p.got} × {arc?.name ?? 'featured Arc'} · {p.state.s} since an S-rank Arc, {p.state.f} since the featured one.
      </p>
    </div>
  );
}

// Pull calculator (Tools): the chance of a goal like A0M1 with the Annulith,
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
        Your chance of a goal like A0M1 with what you have, from your pity. Esper boards and Arc banners are separate, each
        with its own pity. Kept in this browser.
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
            0.99% a roll. From roll 70 a Journey Together tile every 5 to 6 spaces (about 19.6%). The Esper by 90. No 50/50.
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
          <Num label="Rolls since the last S-rank" value={s.pity} max={89} onChange={(v) => set({ pity: v })} suffix="of 90" />
        </fieldset>
        <fieldset className="pc__box">
          <legend>Arc banner</legend>
          <p className="pc__rule">
            Its own banner, 10 Tri-Keys a go. 3% a pull for an S-rank Arc, one by 60. 25% of them are the featured Arc, which
            comes by 80.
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
                  M{n}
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
          <button type="button" className="btn btn--primary btn--small" disabled={none || !have} onClick={() => setSim(simulatePlan({ ...s }))}>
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
        <Board esper={esper} />
        <ArcPulls arc={arc} />
      </div>
    </section>
  );
}
