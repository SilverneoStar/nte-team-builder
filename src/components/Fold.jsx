// Sections that fold away. Whether each is open is remembered in this browser.
// The same file is in the NTE and ZZZ builders.
import { useState } from 'react';
import { SITE } from '../data/musicSite.js';

const BASE = import.meta.env.BASE_URL;
const key = (id) => `${SITE.game}-team-builder:fold:${id}`;

const saved = (id) => {
  try {
    const v = localStorage.getItem(key(id));
    return v == null ? null : v === '1';
  } catch {
    return null;
  }
};
const save = (id, open) => {
  try {
    localStorage.setItem(key(id), open ? '1' : '0');
  } catch {
    /* not remembered */
  }
};

// `children`: the content, or a function that makes it (for long lists: only
// called while the section is open).
function Box({ open, onOpen, as: Title = 'h3', sticker, title, sub, count, children }) {
  return (
    <details
      className="fold"
      open={open}
      onToggle={(e) => e.currentTarget.open !== open && onOpen(e.currentTarget.open)}
    >
      <summary className="fold__head">
        {sticker && (
          <img className="fold__sticker" src={`${BASE}${sticker}`} alt="" width="48" height="48" decoding="async" />
        )}
        <span className="fold__text">
          <Title className="fold__title">{title}</Title>
          {sub && <span className="fold__sub">{sub}</span>}
        </span>
        {count != null && <span className="fold__count">{count}</span>}
        <span className="fold__chev" aria-hidden="true" />
      </summary>
      <div className="fold__body">{typeof children === 'function' ? open && children() : children}</div>
    </details>
  );
}

/** One section. `force`: open regardless (while searching), without changing what's remembered. */
export default function Fold({ id, defaultOpen = true, force = false, ...rest }) {
  const [open, setOpen] = useState(() => saved(id) ?? defaultOpen);
  return (
    <Box
      open={force || open}
      onOpen={(v) => {
        if (force) return;
        setOpen(v);
        save(id, v);
      }}
      {...rest}
    />
  );
}

/**
 * A long list in sections, with "Open all" and "Close all".
 * groups: [{ id, title, sub, count, body: () => content }]. The first is open
 * to begin with, unless `startClosed`. `force`: every section open (while searching).
 */
export function FoldGroups({ id, groups, force = false, startClosed = false, as }) {
  const [state, setState] = useState({});
  const isOpen = (g, i) => state[g.id] ?? saved(`${id}:${g.id}`) ?? (i === 0 && !startClosed);
  const set = (list, v) => {
    list.forEach((g) => save(`${id}:${g.id}`, v));
    setState((s) => ({ ...s, ...Object.fromEntries(list.map((g) => [g.id, v])) }));
  };
  const open = groups.map(isOpen);
  return (
    <div className="folds">
      {groups.length > 1 && !force && (
        <div className="folds__bar">
          <button
            type="button"
            className="btn btn--quiet btn--small"
            onClick={() => set(groups, true)}
            disabled={open.every(Boolean)}
          >
            Open all
          </button>
          <button
            type="button"
            className="btn btn--quiet btn--small"
            onClick={() => set(groups, false)}
            disabled={!open.some(Boolean)}
          >
            Close all
          </button>
        </div>
      )}
      {groups.map((g, i) => (
        <Box
          key={g.id}
          as={as}
          open={force || open[i]}
          onOpen={(v) => !force && set([g], v)}
          title={g.title}
          sub={g.sub}
          count={g.count}
        >
          {g.body}
        </Box>
      ))}
    </div>
  );
}
