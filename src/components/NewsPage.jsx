// What's New: the current version's boards, Arcs, events, codes and extras,
// and what's been shown for 2.0 and later (data in data/news.js).
import { useState } from 'react';
import { CHARACTER_BY_ID } from '../data/characters.js';
import { ARC_BY_ID } from '../data/arcs.js';
import { BOARDS, BOARD_NOTES, CODES, EVENTS, EXTRAS, FUTURE, MILESTONES, OUTFITS, VERSION } from '../data/news.js';
import Countdown from './Countdown.jsx';
import Portrait from './Portrait.jsx';

const BASE = import.meta.env.BASE_URL;

function CopyCode({ code }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch {
      /* clipboard blocked: the code is still selectable */
    }
  };
  return (
    <button type="button" className="news-code__btn" onClick={copy}>
      {done ? 'Copied' : 'Copy'}
    </button>
  );
}

export default function NewsPage() {
  return (
    <div className="page news">
      <header className="page__head">
        <h2 className="page__title">What’s New</h2>
        <p className="muted">
          Version {VERSION.id} “{VERSION.title}” arrives {VERSION.release}. From the official preview stream; details may
          change at release.
        </p>
      </header>

      <Countdown milestones={MILESTONES} />

      <section className="news-hero">
        <img src={`${BASE}${VERSION.image}`} alt="" loading="lazy" decoding="async" />
        <div className="news-hero__text">
          <span className="news-kicker">Version {VERSION.id}</span>
          <strong>{VERSION.title}</strong>
          <span className="muted">{VERSION.story}</span>
        </div>
      </section>

      <section>
        <h3 className="section-title">Limited boards & Arcs</h3>
        <div className="news-phases">
          {BOARDS.map((ph) => (
            <article key={ph.phase} className="news-card">
              <p className="news-kicker">
                {ph.phase} · {ph.from} – {ph.to} (UTC+8)
              </p>
              <ul className="news-boards">
                {ph.boards.map((b) => {
                  const c = CHARACTER_BY_ID[b.who];
                  return (
                    <li key={b.who}>
                      <a href={`#character-${b.who}`} className="news-board">
                        <Portrait character={c} size="sm" />
                        <span>
                          <strong>{b.name}</strong>
                          <span className="muted">
                            {c.name}
                            {b.rerun ? ' · rerun' : ' · new'}
                          </span>
                          {b.perks && <span className="news-small">{b.perks}</span>}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
              <ul className="news-arcs">
                {ph.arcs.map((x) => (
                  <li key={x.arc}>
                    <a href={`#arc-${x.arc}`}>{ARC_BY_ID[x.arc]?.name ?? x.arc}</a>
                    <span className="muted"> · {x.program}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <ul className="news-notes muted">
          {BOARD_NOTES.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="section-title">Redeem codes</h3>
        <p className="muted news-sub">Valid until {CODES.until}.</p>
        <ul className="news-codes">
          {CODES.list.map((c) => (
            <li key={c.code} className="news-card news-code">
              <code>{c.code}</code>
              <CopyCode code={c.code} />
              <span className="news-small">{c.rewards}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="section-title">Events</h3>
        <ul className="news-list">
          {EVENTS.map((e) => (
            <li key={e.name} className="news-card">
              {e.image && <img className="news-img" src={`${BASE}${e.image}`} alt="" loading="lazy" decoding="async" />}
              <strong>{e.name}</strong>
              <span className="news-kicker">{e.when}</span>
              <span className="news-small">{e.text}</span>
            </li>
          ))}
        </ul>
        <p className="muted news-sub">Times are UTC+8 unless marked server time.</p>
      </section>

      <section>
        <h3 className="section-title">Outfits</h3>
        <div className="news-phases">
          {OUTFITS.map((o) => (
            <article key={o.who} className="news-card">
              <p className="news-kicker">{CHARACTER_BY_ID[o.who].name}</p>
              <ul className="news-pairs">
                {o.items.map(([name, how]) => (
                  <li key={name}>
                    <strong>{name}</strong>
                    <span className="muted">{how}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {EXTRAS.map((g) => (
        <section key={g.title}>
          <h3 className="section-title">{g.title}</h3>
          <ul className="news-list">
            {g.items.map(([name, text]) => (
              <li key={name} className="news-card">
                <strong>{name}</strong>
                <span className="news-small">{text}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section>
        <h3 className="section-title">{FUTURE.title}</h3>
        <p className="muted news-sub">Shown in the 1.6 stream as coming in future updates.</p>
        <div className="news-phases">
          <article className="news-card">
            <p className="news-kicker">Upcoming Espers</p>
            <img className="news-img" src={`${BASE}${FUTURE.images.characters}`} alt={FUTURE.characters.join(', ')} loading="lazy" decoding="async" />
            <p className="news-small">
              {FUTURE.characters.join(' · ')}
              {FUTURE.unnamed ? `, plus ${FUTURE.unnamed} unnamed Espers seen in the trailer` : ''}
            </p>
          </article>
          <article className="news-card">
            <p className="news-kicker">Free Esper</p>
            <img className="news-img" src={`${BASE}${FUTURE.images.sinclair}`} alt={FUTURE.free.full} loading="lazy" decoding="async" />
            <p className="news-small">
              <strong>{FUTURE.free.name}</strong> ({FUTURE.free.full}). {FUTURE.free.note}
            </p>
          </article>
        </div>
        <article className="news-card news-locations">
          <p className="news-kicker">New locations</p>
          <p className="news-small">{FUTURE.locations.join(' · ')}</p>
        </article>
      </section>
    </div>
  );
}
