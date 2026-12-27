// Terminal Depths on the Endgame page: every floor's enemies, their HP and what they're weak to.
import { useState } from 'react';
import { DEPTHS_FLOORS, DEPTHS_GROUPS, depthsHp, depthsIcon } from '../data/depths.js';
import { ELEMENTS, ELEMENT_BY_ID } from '../data/elements.js';
import ElementGlyph from './ElementGlyph.jsx';

const BASE = import.meta.env.BASE_URL;
const fmt = (n) => n.toLocaleString('en-US');
const mil = (n) => (n < 1e6 ? `${Math.round(n / 1000)}K` : `${(n / 1e6).toFixed(1)}M`);

function Els({ ids }) {
  return ids.map((id) => (
    <span key={id} className="crux-el">
      <ElementGlyph element={id} size={16} />
      {ELEMENT_BY_ID[id].name}
    </span>
  ));
}

function Floor({ x, group }) {
  const icon = depthsIcon(x.enemies[0].name);
  return (
    <li className="rails__enemy">
      <div className="rails__enemy-head">
        {icon && <img src={`${BASE}${icon}`} alt="" width="44" height="44" loading="lazy" decoding="async" />}
        <div>
          <p className="crux__stage">
            Floor {x.floor + group * 50} · Lv {x.level + group * 5}
          </p>
          {x.enemies.map((e) => (
            <p key={e.name}>
              <b>{e.name}</b>
              {e.count > 1 && ` ×${e.count}`}{' '}
              <span className="muted small">
                {fmt(e.hp[group])} HP{e.count > 1 && ' each'}
                {e.waves > 1 && `, ${e.waves} waves`}
              </span>
            </p>
          ))}
        </div>
      </div>
      <p className="rails__weak">
        <span className="muted">Weak to</span>
        <Els ids={x.weak} />
      </p>
      <p className="rails__weak small">
        <span className="muted">Resists</span>
        <Els ids={x.strong} />
      </p>
      <p className="muted small">{mil(depthsHp(x, group))} HP in all</p>
    </li>
  );
}

export default function DepthsPage() {
  const [group, setGroup] = useState(0);
  const [el, setEl] = useState(null);
  const shown = DEPTHS_FLOORS.filter((x) => !el || x.weak.includes(el));
  const tens = [0, 1, 2, 3, 4].map((t) => shown.filter((x) => Math.ceil(x.floor / 10) - 1 === t));

  return (
    <section className="crux rails">
      <div className="rails__head">
        <img src={`${BASE}icons/map/terminal-depths.webp`} alt="" width="56" height="56" decoding="async" />
        <div>
          <h3 className="crux__boss">Terminal Depths</h3>
          <p className="muted small">
            Added in 1.4 as an event. The event and its rewards ended on Nov 11, 2026, but the mode is still open to
            play. It no longer gets updates.
          </p>
        </div>
      </div>

      <div className="rails__buff">
        <p>
          <b>How it works:</b> 200 floors in four groups of 50, against the clock. You lock in a roster for a whole
          group and pick who fights on each floor. Every 10 floors you choose buff and debuff cards.
        </p>
        <p>
          <b>Planning:</b> all four groups repeat the same enemies, 5 levels higher each time, so one roster plan works
          for all of them. Many floors have several enemies, so bring characters who hit groups.
        </p>
      </div>

      <h4 className="crux__h">Group</h4>
      <div className="chips" role="group" aria-label="Floor group">
        {DEPTHS_GROUPS.map((g) => (
          <button key={g.i} type="button" className="chip" aria-pressed={g.i === group} onClick={() => setGroup(g.i)}>
            {g.name}
          </button>
        ))}
      </div>

      <h4 className="crux__h">Floors weak to</h4>
      <div className="chips" role="group" aria-label="Show floors weak to an element">
        <button type="button" className="chip" aria-pressed={!el} onClick={() => setEl(null)}>
          All <span className="crux-pts">{DEPTHS_FLOORS.length}</span>
        </button>
        {ELEMENTS.map((e) => (
          <button key={e.id} type="button" className="chip" aria-pressed={el === e.id} onClick={() => setEl(e.id)}>
            <ElementGlyph element={e.id} size={16} /> {e.name}{' '}
            <span className="crux-pts">{DEPTHS_FLOORS.filter((x) => x.weak.includes(e.id)).length}</span>
          </button>
        ))}
      </div>
      <p className="muted small">
        Enemies have 10% RES to a weakness, 30% to what they resist, and 20% to everything else, Mental included.
      </p>

      {tens.map(
        (list, t) =>
          list.length > 0 && (
            <div key={t}>
              <h4 className="crux__h">
                Floors {group * 50 + t * 10 + 1}–{group * 50 + t * 10 + 10}
              </h4>
              <ul className="rails__list">
                {list.map((x) => (
                  <Floor key={x.floor} x={x} group={group} />
                ))}
              </ul>
            </div>
          ),
      )}

      <p className="muted small">
        Floors, HP and resistances from the{' '}
        <a href="https://docs.google.com/spreadsheets/d/1wKlsYwTWm4w0VnReiKLp9aeMbTm9Lib4ak1DwSi45DQ" rel="noreferrer">
          community sheet by Kevin and contributors
        </a>
        ; rules from Game8 and FroGGy.
      </p>
    </section>
  );
}
