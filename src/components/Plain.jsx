// Shows a text with the game's odd names explained: each name gets its kind in
// brackets the first time ("Malice (Meter)") and a note on hover or tap.
import { Fragment, useEffect, useRef, useState } from 'react';
import { CHANGES, KINDS, ownTerms, termsOf } from '../data/terms.js';
import '../plain.css';

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const cache = {};
function book(id) {
  if (cache[id]) return cache[id];
  const byName = {};
  for (const t of termsOf(id)) for (const n of [t[0], t[3]].filter(Boolean)) byName[n] = t;
  const names = Object.keys(byName).sort((a, b) => b.length - a.length);
  const find = names.length
    ? new RegExp(`(?<![\\w-])(${names.map(escape).join('|')})(?![\\w-]| Efficiency| Counter)`, 'g')
    : null;
  return (cache[id] = { byName, find });
}

function Term({ t, children }) {
  const ref = useRef(null);
  const [at, setAt] = useState(null);
  const show = () => {
    const r = ref.current.getBoundingClientRect();
    const w = Math.min(290, window.innerWidth - 24);
    const up = r.bottom + 150 > window.innerHeight;
    setAt({
      width: w,
      left: Math.max(12, Math.min(r.left, window.innerWidth - w - 12)),
      ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }),
    });
  };
  const hide = () => setAt(null);
  useEffect(() => {
    if (!at) return undefined;
    const key = (e) => e.key === 'Escape' && hide();
    window.addEventListener('scroll', hide, true);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('keydown', key);
    };
  }, [at]);
  return (
    <span className="term" onMouseEnter={show} onMouseLeave={hide}>
      <button type="button" ref={ref} aria-expanded={!!at} onClick={show} onFocus={show} onBlur={hide}>
        {children}
      </button>
      {at && (
        <span role="tooltip" className="term__note" style={at}>
          <b>
            {t[0]} <i>{t[1]}</i>
          </b>
          {t[2]}
        </span>
      )}
    </span>
  );
}

/** `rest`: how to show the text between names (stat highlights). */
export default function Plain({ id, rest, children }) {
  const { byName, find } = book(id);
  if (typeof children !== 'string') return children ?? null;
  const plain = (s) => (rest ? rest(s) : s);
  if (!find) return plain(children);
  const seen = new Set();
  return children.split(find).map((part, i) => {
    const t = i % 2 ? byName[part] : null;
    if (!t) return <Fragment key={i}>{plain(part)}</Fragment>;
    const first = !seen.has(t[0]);
    seen.add(t[0]);
    return (
      <Term key={i} t={t}>
        {part}
        {first && <span className="term__kind"> ({t[1]})</span>}
      </Term>
    );
  });
}

/** Why the same button does something else. */
export function ButtonChanges({ character: c }) {
  const list = CHANGES[c.id];
  if (!list) return null;
  return (
    <div className="changes">
      <h4>Why a button changes</h4>
      <ul>
        {list.map(([button, when, what], i) => (
          <li key={i}>
            <b>{button}</b>
            <span>
              <em>
                <Plain id={c.id}>{when}</Plain>
              </em>
              <Plain id={c.id}>{what}</Plain>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Every odd name this character uses, in one list. */
export function NameList({ character: c }) {
  const list = ownTerms(c.id);
  if (!list.length) return null;
  const kinds = [...new Set(list.map((t) => t[1]))].filter((k) => KINDS[k]);
  return (
    <div className="names">
      <h3 className="mini-title">{c.name}’s names in plain words</h3>
      <dl>
        {list.map((t) => (
          <div key={t[0]}>
            <dt>
              {t[0]} <i>{t[1]}</i>
            </dt>
            <dd>{t[2]}</dd>
          </div>
        ))}
      </dl>
      <p className="muted small">
        {kinds.map((k) => (
          <span key={k}>
            <b>{k}:</b> {KINDS[k]}.{' '}
          </span>
        ))}
      </p>
    </div>
  );
}
