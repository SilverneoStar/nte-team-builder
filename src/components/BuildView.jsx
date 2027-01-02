// Three ways to read a recommended build: Simple (just what to get), Standard
// (the picks and alternatives) and Detailed (every effect and number). The choice
// is remembered in this browser. The same file is in the NTE and ZZZ builders.
import { useState } from 'react';
import { SITE } from '../data/musicSite.js';
import '../buildView.css';

const KEY = `${SITE.game}-team-builder:build-view`;
const VIEWS = [
  ['simple', 'Simple', 'Just what to get'],
  ['standard', 'Standard', 'Picks and alternatives'],
  ['detailed', 'Detailed', 'Every effect and number'],
];

/** [view, setView]: 'simple', 'standard' (to begin with) or 'detailed'. */
export function useBuildView() {
  const [view, setView] = useState(() => {
    try {
      const v = localStorage.getItem(KEY);
      return VIEWS.some(([id]) => id === v) ? v : 'standard';
    } catch {
      return 'standard';
    }
  });
  return [
    view,
    (v) => {
      setView(v);
      try {
        localStorage.setItem(KEY, v);
      } catch {
        /* not remembered */
      }
    },
  ];
}

// The Simple / Standard / Detailed buttons.
export function BuildViewPick({ view, onChange }) {
  return (
    <div className="bview" role="group" aria-label="How much to show">
      {VIEWS.map(([id, label, about]) => (
        <button key={id} type="button" aria-pressed={view === id} onClick={() => onChange(id)}>
          <b>{label}</b> <span>{about}</span>
        </button>
      ))}
    </div>
  );
}

/** The Simple view: one line per thing to get. rows: [{ label, art, name, sub }]. */
export function Glance({ rows, children }) {
  return (
    <>
      <ol className="glance">
        {rows.filter(Boolean).map((r) => (
          <li key={r.label} className={r.art ? undefined : 'is-plain'}>
            {r.art && <span className="glance__art">{r.art}</span>}
            <span className="glance__text">
              <span className="glance__label">{r.label}</span>
              <b>{r.name}</b>
              {r.sub && <span className="glance__sub">{r.sub}</span>}
            </span>
          </li>
        ))}
      </ol>
      {children}
    </>
  );
}

/** "A", "A or B", "A, B or C". */
export const orList = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`);
/** "A, then B, then C". */
export const thenList = (xs) => xs.join(', then ');

/** One piece of gear in the Detailed view: picture, name, its numbers and its full effect text. */
export function GearDetail({ art, name, href, tags, facts = [], children }) {
  return (
    <article className="gdetail">
      <header className="gdetail__head">
        {art && <span className="gdetail__art">{art}</span>}
        <span className="gdetail__title">
          <h5>{href ? <a href={href}>{name}</a> : name}</h5>
          {tags && <span className="gdetail__tags">{tags}</span>}
        </span>
      </header>
      {facts.length > 0 && (
        <dl className="gdetail__facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="gdetail__text">{children}</div>
    </article>
  );
}
