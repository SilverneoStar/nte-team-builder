// What's New: the current version's boards, Arcs, events, codes and extras,
// and what's been shown for 2.0 and later (data in data/news.js).
import { useState } from 'react';
import { CHARACTER_BY_ID } from '../data/characters.js';
import { ARC_BY_ID } from '../data/arcs.js';
import {
  BOARDS,
  BOARD_NOTES,
  CODES,
  EVENTS,
  EXTRAS,
  FUTURE,
  MILESTONES,
  OUTFITS,
  START,
  VERSION,
} from '../data/news.js';
import Carousel from './Carousel.jsx';
import Countdown from './Countdown.jsx';
import Fold from './Fold.jsx';
import Portrait from './Portrait.jsx';

const BASE = import.meta.env.BASE_URL;

// Codes that haven't run out.
const codes = CODES.list.filter((c) => !c.ends || Date.now() <= Date.parse(c.ends));
const officialCodes = codes.some((c) => c.official);

// A redeem code with a Copy button.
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

// A news card: image, title and text.
function Card({ image, title, kicker, text }) {
  return (
    <article className="news-card">
      {image && <img className="news-img" src={`${BASE}${image}`} alt="" loading="lazy" decoding="async" />}
      <strong>{title}</strong>
      {kicker && <span className="news-kicker">{kicker}</span>}
      <span className="news-small">{text}</span>
    </article>
  );
}

// The What's New page.
export default function NewsPage() {
  return (
    <div className="page news">
      <header className="page__head">
        <h2 className="page__title">What’s New</h2>
        <p className="muted">
          Version {VERSION.id} “{VERSION.title}” went live on {VERSION.release}. From the official update notice and
          preview stream.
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

      <Fold id="news-start" sticker="mascot.svg" title="Start here" sub="mail, unlocks and requirements">
        <ul className="news-list">
          {START.map(([name, text]) => (
            <li key={name} className="news-card">
              <strong>{name}</strong>
              <span className="news-small">{text}</span>
            </li>
          ))}
        </ul>
      </Fold>

      <Fold
        id="news-boards"
        sticker="matcha/starry.webp"
        title="Limited boards & Arcs"
        sub="this version’s Espers and Arcs"
      >
        <Carousel steady label="Limited boards by phase" perView={1} perViewWide={2}>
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
                      {b.image && (
                        <img
                          className="news-img news-img--board"
                          src={`${BASE}${b.image}`}
                          alt={b.name}
                          loading="lazy"
                          decoding="async"
                        />
                      )}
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
              {ph.featured && (
                <p className="news-small">
                  A-class Espers on both boards: {ph.featured.map((id) => CHARACTER_BY_ID[id].name).join(', ')}
                </p>
              )}
              <div className="news-arcimgs">
                {ph.arcs
                  .filter((x) => x.image)
                  .map((x) => (
                    <img
                      key={x.arc}
                      className="news-img"
                      src={`${BASE}${x.image}`}
                      alt={ARC_BY_ID[x.arc]?.name ?? x.arc}
                      loading="lazy"
                      decoding="async"
                    />
                  ))}
              </div>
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
        </Carousel>
        <ul className="news-notes muted">
          {BOARD_NOTES.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </Fold>

      <Fold
        id="news-codes"
        sticker="mascot.svg"
        title="Redeem codes"
        sub={`${officialCodes ? '' : 'worth a try; '}checked ${CODES.checked}`}
        count={codes.length}
      >
        <p className="news-small muted">
          {officialCodes
            ? 'Codes marked Official were announced by the game. Trackers disagree on the others, but trying one costs nothing.'
            : 'No code is confirmed to work right now. Trackers disagree on these, and trying one costs nothing.'}
        </p>
        <ul className="news-codes">
          {codes.map((c) => (
            <li key={c.code} className="news-card news-code">
              <code>{c.code}</code>
              <CopyCode code={c.code} />
              <span className="news-small">
                {c.official && <b className="news-code__tag">Official</b>}
                {c.rewards}
              </span>
              {c.note && <span className="news-small muted">{c.note}</span>}
            </li>
          ))}
        </ul>
        <p className="news-small muted">Ended: {CODES.ended.map(([codes, when]) => `${codes} (${when})`).join('; ')}</p>
      </Fold>

      <Fold
        id="news-events"
        sticker="matcha/happy.webp"
        title="Events"
        sub="times are UTC+8 unless marked server time"
        count={EVENTS.length}
      >
        <Carousel steady label="Events" perView={1} perViewWide={3}>
          {EVENTS.map((e) => (
            <Card key={e.name} image={e.image} title={e.name} kicker={e.when} text={e.text} />
          ))}
        </Carousel>
      </Fold>

      <Fold id="news-outfits" sticker="matcha/heart.webp" title="Outfits" sub="and where they come from">
        <Carousel steady label="Outfits" perView={1} perViewWide={2}>
          {OUTFITS.map((o) => (
            <article key={o.who} className="news-card">
              {o.image && (
                <img
                  className="news-img news-img--full"
                  src={`${BASE}${o.image}`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              )}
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
        </Carousel>
      </Fold>

      <Fold id="news-extras" sticker="mascot-beret.svg" title="Vehicles, world and improvements" defaultOpen={false}>
        <Carousel steady label="Vehicles, world and improvements" perView={1} perViewWide={3}>
          {EXTRAS.flatMap((g) =>
            g.items.map(([name, text, image]) => (
              <Card key={name} image={image} title={name} kicker={g.title} text={text} />
            )),
          )}
        </Carousel>
      </Fold>

      <Fold
        id="news-future"
        sticker="mascot-beanie.svg"
        title={FUTURE.title}
        sub={
          FUTURE.revealed.length
            ? `${FUTURE.revealed
                .map((r) => r.name)
                .reverse()
                .join(' and ')} previewed`
            : 'shown in the 1.6 stream'
        }
        defaultOpen={false}
      >
        <Carousel steady label={FUTURE.title} perView={1} perViewWide={3}>
          {FUTURE.revealed.map((r) => (
            <Card key={r.name} image={r.image} title={r.name} kicker={r.kicker} text={r.text} />
          ))}
          <Card
            image={FUTURE.images.characters}
            title="Upcoming Espers"
            text={`${FUTURE.characters.join(' · ')}${FUTURE.unnamed ? `, plus ${FUTURE.unnamed} unnamed Espers seen in the trailer` : ''}`}
          />
          <Card
            image={FUTURE.images.sinclair}
            title={`Free Esper: ${FUTURE.free.name}`}
            text={`${FUTURE.free.full}. ${FUTURE.free.note}`}
          />
          <Card image={FUTURE.images.locations} title="New locations" text={FUTURE.locations.join(' · ')} />
        </Carousel>
      </Fold>
    </div>
  );
}
