// Three ways to read a section: Simple, Standard and Detailed. Used by the Build
// and Skills tabs and the gear lists. Each remembers its own choice in this browser. The same file is in the NTE and ZZZ builders.
import { useState } from 'react';
import { SITE } from '../data/musicSite.js';
import '../buildView.css';

const keyOf = (scope) => `${SITE.game}-team-builder:${scope}-view`;
const VIEWS = [
  ['simple', 'Simple'],
  ['standard', 'Standard'],
  ['detailed', 'Detailed'],
];
const ABOUT = {
  build: ['Just what to get', 'Picks and alternatives', 'Every effect and number'],
  gear: ['A quick look', 'Stats and effects in short', 'Full effect text'],
  skills: ['The main moves in a line', 'Every skill', 'With damage numbers'],
};

/** [view, setView]: 'simple', 'standard' (to begin with) or 'detailed'. scope: 'build', 'gear' (the lists share one choice) or 'skills'. */
export function useBuildView(scope = 'build') {
  const [view, setView] = useState(() => {
    try {
      const v = localStorage.getItem(keyOf(scope));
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
        localStorage.setItem(keyOf(scope), v);
      } catch {
        /* not remembered */
      }
    },
  ];
}

// The Simple / Standard / Detailed buttons.
export function BuildViewPick({ view, onChange, scope = 'build' }) {
  return (
    <div className="bview" role="group" aria-label="How much to show">
      {VIEWS.map(([id, label], i) => (
        <button key={id} type="button" aria-pressed={view === id} onClick={() => onChange(id)}>
          <b>{label}</b> <span>{ABOUT[scope][i]}</span>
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
export function GearDetail({ as: Title = 'h5', art, name, href, tags, facts = [], children }) {
  return (
    <article className="gdetail">
      <header className="gdetail__head">
        {art && <span className="gdetail__art">{art}</span>}
        <span className="gdetail__title">
          <Title>{href ? <a href={href}>{name}</a> : name}</Title>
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

/** A gear list's Simple view: small rows with the picture, name and one line. items: [{ id, href, art, name, rank, sub }]. */
export function CompactList({ items, as: Title = 'h4' }) {
  return (
    <ul className="clist">
      {items.map((x) => (
        <li key={x.id}>
          <a href={x.href}>
            <span className="clist__art">{x.art}</span>
            <span className="clist__text">
              <Title>
                {x.name} {x.rank}
              </Title>
              {x.sub && <span>{x.sub}</span>}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** "A, B and 3 more". */
export const few = (xs, n = 3) =>
  xs.length > n + 1 ? `${xs.slice(0, n).join(', ')} and ${xs.length - n} more` : xs.join(', ');

/** The first sentence of a text. */
export const firstSentence = (t) => t.split('\n')[0].match(/^.*?[.!?](?=\s|$)/)?.[0] ?? t;
