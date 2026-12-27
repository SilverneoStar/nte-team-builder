// The pull simulator's full reveal. On the board the die is thrown and the token
// walks to its space for every roll, with a full screen for each Esper; on the Arc
// banner the player spins up first and every Arc gets the screen. The usual
// results close it. Drawn by this site; only the pictures are the game's.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ELEMENT_BY_ID } from '../data/elements.js';
import { portraitPath } from '../lib/portraits.js';
import ArcPlayer from './ArcPlayer.jsx';
import ElementGlyph from './ElementGlyph.jsx';
import MaterialIcon from './MaterialIcon.jsx';

const BASE = import.meta.env.BASE_URL;
export const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Pips on each face, on a 3 x 3 grid, and the turn that brings a face to the front.
const PIPS = {
  1: [5],
  2: [1, 9],
  3: [1, 5, 9],
  4: [1, 3, 7, 9],
  5: [1, 3, 5, 7, 9],
  6: [1, 3, 4, 6, 7, 9],
};
const TURN = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };

/** A die that tumbles to `face`; `n` counts the throws, so the same face still turns. */
function Die({ face, n }) {
  const [x, y] = TURN[face] ?? [-24, 32];
  const turn = n ? { transform: `rotateX(${x + 720 * n}deg) rotateY(${y + 360 * n}deg)` } : undefined;
  return (
    <span className={`fd${n ? '' : ' is-idle'}`} aria-hidden="true">
      <span key={n} className="fd__hop">
        <span className="fd__cube" style={turn}>
          {[1, 2, 3, 4, 5, 6].map((f) => (
            <span key={f} className={`fd__face is-${f}`}>
              {PIPS[f].map((p) => (
                <i key={p} style={{ gridArea: `${Math.ceil(p / 3)} / ${((p - 1) % 3) + 1}` }} />
              ))}
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}

function Pic({ x }) {
  if (x.esper) return <img src={`${BASE}characters/hd/${portraitPath(x.esper.id)}`} alt="" />;
  if (x.arc) return <ArcPlayer arc={x.arc} spin />;
  if (x.icon) return <MaterialIcon name={x.icon} size={96} />;
  return <span className="fv-glyph">{x.glyph ?? x.rank}</span>;
}

// One result on the whole screen.
function Card({ x }) {
  const kind = x.esper ? 'Esper' : 'Arc';
  const el = x.esper?.element;
  return (
    <div className={`fv-card is-${x.rank}${x.esper ? '' : ' is-arc'}`}>
      <span className="fv-card__sky" />
      <span className="fv-card__city" />
      <span className="fv-card__ring" />
      <span className="fv-card__ring is-2" />
      <b className="fv-card__big" aria-hidden="true">
        {x.name}
      </b>
      <div className="fv-card__pic">
        <Pic x={x} />
      </div>
      <div className="fv-card__info">
        <span className="fv-card__rank">
          <b>{x.rank}</b>-class {kind}
          {x.tag && <em>{x.tag}</em>}
        </span>
        <strong className="fv-card__name">{x.name}</strong>
        <span className="fv-card__sub">
          {el && <ElementGlyph element={el} size={24} />}
          {el ? (ELEMENT_BY_ID[el]?.name ?? '') : (x.arc?.type ?? '')}
        </span>
      </div>
    </div>
  );
}

/**
 * rolls: a board press, each { path, late, die, cards }; board(pos, late, die)
 * draws the board. Without rolls it is an Arc pull and `items` are the cards.
 * children: the results shown at the end.
 */
export default function FullReveal({ rolls, items, board, start, again, onAgain, onClose, children }) {
  const [stage, setStage] = useState('ready');
  const [i, setI] = useState(0); // roll, or Arc
  const [k, setK] = useState(0); // step along the path
  const [c, setC] = useState(0); // card of this roll
  const box = useRef(null);
  const roll = rolls?.[i];
  const card = rolls ? roll.cards[c] : items[i];
  const best = (rolls ? rolls.flatMap((r) => r.cards) : items).reduce(
    (m, x) => (m === 'S' || x.rank === 'S' ? 'S' : m === 'A' || x.rank === 'A' ? 'A' : 'B'),
    'B',
  );
  const count = rolls ? rolls.length : items.length;

  useEffect(() => {
    const before = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    box.current.focus();
    return () => {
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, []);

  const toCard = (n, m) => {
    setI(n);
    setC(m);
    setStage(rolls && !rolls[n].cards[m].esper ? 'pop' : 'card');
  };
  const nextRoll = (n) => {
    if (n >= count) return setStage('end');
    setI(n);
    setK(0);
    setC(0);
    return setStage(rolls ? 'throw' : 'card');
  };
  const nextCard = () => (rolls && c + 1 < roll.cards.length ? toCard(i, c + 1) : nextRoll(i + 1));

  // The board moves by itself: throw, walk, show the prize, throw again.
  useEffect(() => {
    let t;
    if (stage === 'throw') t = setTimeout(() => setStage('walk'), 760);
    else if (stage === 'walk')
      t = setTimeout(
        () => (k < roll.path.length - 1 ? setK(k + 1) : toCard(i, 0)),
        k < roll.path.length - 1 ? 130 : 220,
      );
    else if (stage === 'pop') t = setTimeout(nextCard, 900);
    else if (stage === 'spin') t = setTimeout(() => nextRoll(0), 2300);
    return () => clearTimeout(t);
  }, [stage, i, k, c]);

  const next = () => {
    if (stage === 'ready') {
      if (rolls) nextRoll(0);
      else setStage('spin');
    } else if (stage === 'throw' || stage === 'walk') {
      setK(roll.path.length - 1);
      toCard(i, 0);
    } else if (stage === 'pop' || stage === 'card') nextCard();
  };
  // Skip still stops at every S-class Esper or Arc.
  const skip = () => {
    const wins = (x) => x.rank === 'S' && (x.esper || x.arc);
    for (let n = stage === 'ready' || stage === 'spin' ? 0 : i; n < count; n += 1) {
      const list = rolls ? rolls[n].cards : [items[n]];
      const seen = n === i && (stage === 'card' || stage === 'pop') ? c + 1 : 0;
      const m = list.findIndex((x, q) => q >= seen && wins(x));
      if (m >= 0) {
        if (rolls) setK(rolls[n].path.length - 1);
        toCard(n, m);
        return;
      }
    }
    setStage('end');
  };
  const key = (e) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'Tab') {
      const f = [...box.current.querySelectorAll('button, a[href]')];
      const edge = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === edge || document.activeElement === box.current) {
        e.preventDefault();
        (e.shiftKey ? f[f.length - 1] : f[0])?.focus();
      }
    } else if (e.target === box.current && ['Enter', ' ', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      next();
    }
  };
  const onBoard = rolls && ['ready', 'throw', 'walk', 'pop'].includes(stage);
  const thrown = stage === 'ready' ? 0 : i + 1;

  return createPortal(
    <div
      ref={box}
      className={`fv fv--${stage}`}
      role="dialog"
      aria-modal="true"
      aria-label="Pull"
      tabIndex={-1}
      onKeyDown={key}
      onClick={next}
    >
      {onBoard && (
        <div className={`fv-board${roll.late ? ' is-late' : ''}`}>
          {board(stage === 'ready' ? start : roll.path[k], roll.late, <Die face={thrown ? roll.die : 0} n={thrown} />)}
          {stage === 'pop' && (
            <div key={`${i}-${c}`} className={`fv-pop is-${card.rank}`}>
              <span className="fv-pop__pic">
                <Pic x={card} />
                {card.qty && <b>×{card.qty}</b>}
              </span>
              <span>
                <small>{card.tag === 'Gift' ? 'Points Gift' : `Roll ${i + 1} of ${count}`}</small>
                {card.name}
              </span>
            </div>
          )}
        </div>
      )}
      {!rolls && (stage === 'ready' || stage === 'spin') && (
        <div className={`fv-arc is-${best}${stage === 'spin' ? ' is-on' : ''}`}>
          <span className="fv-arc__rays" />
          <ArcPlayer arc={start} spin={stage === 'spin'} className="is-mystery" />
          <span className="fv-arc__light" />
        </div>
      )}
      {stage === 'card' && <Card key={`${i}-${c}`} x={card} />}
      {stage !== 'end' && stage !== 'spin' && (
        <p className="fv__hint">
          {stage === 'ready'
            ? rolls
              ? 'Tap to throw the die'
              : 'Tap to start the player'
            : `Tap to continue${count > 1 ? ` · ${i + 1} / ${count}` : ''}`}
        </p>
      )}
      {stage === 'end' && (
        <div className="fv-end" onClick={(e) => e.stopPropagation()}>
          <div className="fv-end__in">
            {children}
            <div className="fv-end__go">
              <button type="button" className="btn btn--primary" onClick={onAgain}>
                {again}
              </button>
              <button type="button" className="btn" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
      <button
        type="button"
        className="fv__x"
        onClick={(e) => {
          e.stopPropagation();
          if (stage === 'end') onClose();
          else skip();
        }}
      >
        {stage === 'end' ? 'Close ✕' : 'Skip »'}
      </button>
    </div>,
    document.body,
  );
}
