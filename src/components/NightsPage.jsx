// 999 Nights on the Endgame page: builds per mode, what every piece does, stat
// values, the route and one-of-a-kind finds.
import { useState } from 'react';
import { CHARACTER_BY_ID } from '../data/characters.js';
import {
  CLASSES,
  FLAMES,
  NIGHTS_ACCESSORIES,
  NIGHTS_AREAS,
  NIGHTS_ARMOR,
  NIGHTS_BUILDS,
  NIGHTS_FINDS,
  NIGHTS_MODES,
  NIGHTS_SETS,
  NIGHTS_SUBS,
  NIGHTS_TIPS,
  NIGHTS_WEAPONS,
} from '../data/nights.js';
import Portrait from './Portrait.jsx';

const NONE = 'Effect not on the site yet.';

function Piece({ kind, name, extra, children }) {
  return (
    <div className="nights__piece">
      <p>
        <span className="crux__stage">{kind}</span>
        <b>{name}</b> {extra && <span className="muted small">{extra}</span>}
      </p>
      {children && <div className="small nights__fx">{children}</div>}
    </div>
  );
}

function Build({ b }) {
  const c = CHARACTER_BY_ID[b.id];
  const [, rank, fx] = NIGHTS_WEAPONS[b.weapon];
  // Two Fate Stones complete 2 + 2 armor to two 4-piece bonuses.
  const stones = b.accessories.filter((a) => a === 'Fate Stone').length;
  const acc = [...new Set(b.accessories)];
  return (
    <li className="rails__enemy">
      <div className="rails__enemy-head">
        <Portrait character={c} size="md" />
        <div>
          <h5>{c.name}</h5>
          <p className="muted small">{CLASSES[b.id]}</p>
        </div>
      </div>
      <p>{b.why}</p>
      <Piece kind="Weapon" name={b.weapon} extra={rank}>
        {fx ?? NONE}
      </Piece>
      {b.sets.map(([name, n]) => {
        const [, two, four] = NIGHTS_SETS[name];
        const full = n + stones >= 4;
        return (
          <Piece
            key={name}
            kind="Armor"
            name={`${name} ×${n}`}
            extra={full && n < 4 ? '4-piece with Fate Stones' : null}
          >
            {two ? (
              <>
                <p>
                  <b>2:</b> {two}
                </p>
                {full && (
                  <p>
                    <b>4:</b> {four}
                  </p>
                )}
              </>
            ) : (
              NONE
            )}
          </Piece>
        );
      })}
      {acc.map((a) => {
        const n = b.accessories.filter((x) => x === a).length;
        const [, stat, text] = NIGHTS_ACCESSORIES[a];
        return (
          <Piece key={a} kind="Accessory" name={n > 1 ? `${a} ×${n}` : a} extra={stat}>
            {text}
          </Piece>
        );
      })}
      {b.alt && <p className="muted small">{b.alt}</p>}
    </li>
  );
}

function Fold({ title, sub, children }) {
  return (
    <details className="build-total">
      <summary>
        <span className="mini-title">{title}</span>
        <span className="muted small">{sub}</span>
      </summary>
      {children}
    </details>
  );
}

function List({ rows }) {
  return (
    <dl className="nights__list">
      {rows.map(([name, tag, body]) => (
        <div key={name}>
          <dt>
            {name} {tag && <span className="muted small">{tag}</span>}
          </dt>
          <dd>{body}</dd>
        </div>
      ))}
    </dl>
  );
}

const forClass = (id) => `${CHARACTER_BY_ID[id].name}`;

export default function NightsPage() {
  const [mode, setMode] = useState('challenge');
  const m = NIGHTS_MODES.find((x) => x.id === mode);
  const builds = NIGHTS_BUILDS[mode];
  return (
    <section className="crux rails">
      <div>
        <h3 className="crux__boss">999 Nights</h3>
        <p className="muted small nights__lead">
          A permanent tabletop-style mode with its own levels and gear, so your builds elsewhere don’t carry over. You
          always play Zero, Mint, Iroi and Shinku. Finish the Dreamwalk Corridor episode to unlock it.
        </p>
      </div>

      <div className="chips" role="group" aria-label="Difficulty">
        {NIGHTS_MODES.map((x) => (
          <button key={x.id} type="button" className="chip" aria-pressed={x.id === mode} onClick={() => setMode(x.id)}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="rails__buff">
        <p className="crux__stage">{NIGHTS_AREAS.join(' → ')}</p>
        <p>{m.text}</p>
      </div>

      {builds ? (
        <>
          <h4 className="crux__h">{m.name} builds</h4>
          <ul className="rails__list nights__builds">
            {builds.map((x) => (
              <Build key={`${mode}-${x.id}`} b={x} />
            ))}
          </ul>
        </>
      ) : (
        <p className="muted">
          No fixed builds here: gear is replaced quickly. Keep Secret Syrup on Iroi for its splash damage, and start
          collecting sets in Challenge.
        </p>
      )}

      <h4 className="crux__h">The three flames</h4>
      <List rows={FLAMES.map(([n, t]) => [n, null, t])} />

      <h4 className="crux__h">Tips</h4>
      <ul className="nights__tips">
        {NIGHTS_TIPS.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>

      <Fold title="Stats at Lv 100" sub="armor main stats and sub stat values">
        <div className="nights__stats">
          <List rows={NIGHTS_ARMOR.map(([n, v]) => [n, null, v])} />
          <List rows={NIGHTS_SUBS.map(([n, v]) => [n, 'sub stat', v])} />
        </div>
        <p className="muted small">
          Armor values are for Legendary pieces. Sub stats come at random: 1 on Rare gear, 2 on Epic, 3 on Legendary and
          4 on Mythic. Look for CRIT Rate, CRIT DMG and ATK, on Zero first: most of the burn damage comes from Zero.
        </p>
      </Fold>
      <Fold title="Armor sets" sub="2-piece and 4-piece bonuses">
        <List
          rows={Object.entries(NIGHTS_SETS).map(([n, [id, two, four]]) => [
            n,
            forClass(id),
            two ? (
              <>
                <b>2:</b> {two} <b>4:</b> {four}
              </>
            ) : (
              NONE
            ),
          ])}
        />
      </Fold>
      <Fold title="Weapons" sub="the ones guides use">
        <List
          rows={Object.entries(NIGHTS_WEAPONS).map(([n, [id, rank, fx]]) => [
            n,
            `${forClass(id)} · ${rank}`,
            fx ?? NONE,
          ])}
        />
      </Fold>
      <Fold title="Accessories" sub="effects and main stats">
        <List
          rows={Object.entries(NIGHTS_ACCESSORIES).map(([n, [rank, stat, fx]]) => [
            n,
            [rank, stat].filter(Boolean).join(' · '),
            fx,
          ])}
        />
      </Fold>
      <Fold title="One-of-a-kind finds" sub="chess pieces and items to keep">
        <List rows={NIGHTS_FINDS.map(([n, where, note]) => [n, where, note])} />
      </Fold>

      <p className="muted small">
        Builds from Kaiden, FroGGy, GameWith, LDShop and the{' '}
        <a href="https://docs.google.com/spreadsheets/d/1wKlsYwTWm4w0VnReiKLp9aeMbTm9Lib4ak1DwSi45DQ" rel="noreferrer">
          community sheet by Kevin and contributors
        </a>
        ; effects and stats from Game8 and NTEBuild. For the full list of set and equipment texts, see{' '}
        <a href="https://nte.ano.space/finaltower-equipment" rel="noreferrer">
          Ano’s Space
        </a>
        .
      </p>
    </section>
  );
}
