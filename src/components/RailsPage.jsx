// Beyond the Rails on the Endgame page: the Circle's buff, who waits at the
// last stops and what they're weak to, which Espers fit, and HP over time.
import { useState } from 'react';
import { CIRCLES, CIRCLE_HP, circleAt } from '../data/rails.js';
import { CHARACTERS, CHARACTER_BY_ID } from '../data/characters.js';
import { ELEMENTS, ELEMENT_BY_ID } from '../data/elements.js';
import ElementGlyph from './ElementGlyph.jsx';
import Fold from './Fold.jsx';
import Portrait from './Portrait.jsx';

const BASE = import.meta.env.BASE_URL;
const fmt = (n) => n.toLocaleString('en-US');
const mil = (n) => `${(n / 1e6).toFixed(1)}M`;
const andList = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

function El({ id }) {
  return (
    <span className="crux-el">
      <ElementGlyph element={id} size={16} />
      {ELEMENT_BY_ID[id].name}
    </span>
  );
}

// Released Damage Espers of these elements.
const hittersFor = (els) =>
  CHARACTERS.filter((c) => els.includes(c.element) && c.roles.includes('Damage') && !c.upcoming);

function Espers({ list }) {
  return (
    <ul className="rails__espers">
      {list.map((c) => (
        <li key={c.id}>
          <a href={`#character-${c.id}`} title={c.name} aria-label={c.name}>
            <Portrait character={c} size="sm" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Enemy({ x, teamEls, teamName, buff }) {
  const hits = x.weak.filter((el) => teamEls.has(el));
  return (
    <li className="rails__enemy">
      <div className="rails__enemy-head">
        {x.icon && <img src={`${BASE}${x.icon}`} alt="" width="44" height="44" loading="lazy" decoding="async" />}
        <div>
          <h5>{x.name}</h5>
          <p className="muted small">
            Lv {x.level} · {fmt(x.hp)} HP
          </p>
        </div>
      </div>
      <p className="rails__weak">
        <span className="muted">Weak to</span>
        {x.weak.map((el) => (
          <El key={el} id={el} />
        ))}
        {x.mental && <span className="crux-el">Mental DMG</span>}
      </p>
      {buff && (
        <div className="rails__named">
          <img src={`${BASE}${buff.icon}`} alt="" width="36" height="36" loading="lazy" decoding="async" />
          <p className="small">
            <b>{buff.name}:</b> {buff.text}
          </p>
        </div>
      )}
      <Espers list={hittersFor(x.weak)} />
      {hits.length > 0 && (
        <p className="rails__fit small">
          “{teamName}” hits its {andList(hits.map((el) => ELEMENT_BY_ID[el].name))} weakness.
        </p>
      )}
    </li>
  );
}

export default function RailsPage({ activeTeam }) {
  const [now] = useState(() => Date.now());
  const [id, setId] = useState(() => circleAt(now).id);
  const circle = CIRCLES.find((c) => c.id === id);
  const status = (c) => (now < Date.parse(c.from) ? 'Next' : now < Date.parse(c.until) ? 'Now' : 'Ended');
  const teamEls = new Set((activeTeam?.members ?? []).filter(Boolean).map((m) => CHARACTER_BY_ID[m]?.element));
  const enemies = circle.enemies ?? [];
  const stops = [...new Set(enemies.map((x) => x.stop))];
  // How many of these enemies each element is strong against.
  const counts = ELEMENTS.map((el) => [el.id, enemies.filter((x) => x.weak.includes(el.id)).length])
    .filter(([, n]) => n)
    .sort((a, b) => b[1] - a[1]);
  const mental = enemies.filter((x) => x.mental).length;
  const top = Math.max(...CIRCLE_HP.map((r) => r[1]));

  return (
    <section className="crux rails">
      <div className="rails__head">
        <img src={`${BASE}icons/map/beyond-the-rails.webp`} alt="" width="56" height="56" decoding="async" />
        <div>
          <h3 className="crux__boss">Beyond the Rails</h3>
          <p className="muted small">
            12 stops on the Ghost Train, reset about every two weeks. From stop 6 on you need two teams that share no
            Esper, and three at stop 12. Fast clears earn up to 3 Seals per stop, 36 in all. For all 3 at stop 12, beat
            each stage with more than 150 seconds left.
          </p>
        </div>
      </div>

      <div className="chips" role="group" aria-label="Circle">
        {CIRCLES.map((c) => (
          <button key={c.id} type="button" className="chip" aria-pressed={c.id === id} onClick={() => setId(c.id)}>
            {c.name} <span className="crux-pts">{status(c)}</span>
          </button>
        ))}
      </div>

      <div className="rails__buff">
        <p className="crux__stage">{circle.dates}</p>
        <div className="rails__named">
          {circle.buffIcon && <img src={`${BASE}${circle.buffIcon}`} alt="" width="44" height="44" decoding="async" />}
          <p>
            <b>Circle buff{circle.buffName && `, ${circle.buffName}`}:</b> {circle.buff}
          </p>
        </div>
      </div>

      {enemies.length > 0 ? (
        <>
          {circle.cover && (
            <>
              <h4 className="crux__h">
                Teams to build{' '}
                <span className="muted small rails__own">two get you through stop 11, the third is for stop 12</span>
              </h4>
              <ul className="rails__list">
                {circle.cover.map((t, i) => (
                  <li key={t.when + t.els[0]} className="rails__enemy">
                    <b>
                      Team {i + 1} <span className="muted small rails__own">{t.when}</span>
                    </b>
                    <p className="rails__weak">
                      {t.els.map((el) => (
                        <El key={el} id={el} />
                      ))}
                    </p>
                    <p className="small">For {andList(t.bosses)}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
          <h4 className="crux__h">How often each element is a weakness</h4>
          <ul className="rails__counts">
            {counts.map(([el, n]) => (
              <li key={el}>
                <El id={el} />{' '}
                <span className="muted">
                  {n} of {enemies.length}
                </span>
              </li>
            ))}
            {mental > 0 && (
              <li>
                <span className="crux-el">Mental DMG</span>{' '}
                <span className="muted">
                  {mental} of {enemies.length}
                </span>
              </li>
            )}
          </ul>
          <p className="muted small">
            How many enemies at stops {stops[0]}–{stops.at(-1)} are weak to each. They have 10% RES to a weakness and
            30% to everything else. Nova counts as Mental DMG.
          </p>

          {stops.map((stop) => (
            <Fold
              key={stop}
              id={`rails-stop-${stop}`}
              as="h4"
              title={`Stop ${stop}`}
              sub={stop === 12 ? 'Each enemy brings its own buff' : undefined}
              count={enemies.filter((x) => x.stop === stop).length}
              defaultOpen={stop === stops.at(-1)}
            >
              <ul className="rails__list">
                {enemies
                  .filter((x) => x.stop === stop)
                  .map((x) => (
                    <Enemy
                      key={x.name}
                      x={x}
                      teamEls={teamEls}
                      teamName={activeTeam?.name}
                      buff={stop === 12 ? circle.finalBuffs?.[x.part - 1] : null}
                    />
                  ))}
              </ul>
            </Fold>
          ))}

          {circle.picks && (
            <Fold id="rails-teams" as="h4" title="Teams to try" sub="By budget, weakness or buff" defaultOpen={false}>
              <p className="muted small">
                Our own matching of community teams to these bosses, not tested on them yet. Within a stop, teams with
                the same label share no Esper.
              </p>
              {circle.picks.map((g) => (
                <div key={g.title}>
                  {[
                    ['free', 'No limited Espers'],
                    ['one', 'One limited'],
                    ['weakness', 'Weakness'],
                    ['buff', 'Buff'],
                  ]
                    .filter(([k]) => g[k])
                    .map(([k, label]) => (
                      <div key={k} className="rails__picks">
                        <h5>
                          {g.title} <span className={`rails__tag rails__tag--${k}`}>{label}</span>
                        </h5>
                        <ul className="rails__list">
                          {g[k].map((t) => (
                            <li key={t.boss + t.team[0]} className="rails__enemy">
                              <b>{t.boss}</b>
                              <Espers list={t.team.map((m) => CHARACTER_BY_ID[m])} />
                              <p className="small">{t.why}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                </div>
              ))}
            </Fold>
          )}

          {circle.clears && (
            <Fold
              id="rails-clears"
              as="h4"
              title="Real clears of stop 12"
              sub="Three teams, all 3 Seals"
              defaultOpen={false}
            >
              {circle.clears.map((run) => (
                <div key={run.by + run.teams[0].time} className="rails__picks">
                  <h5>By {run.by}</h5>
                  <ul className="rails__list">
                    {run.teams.map((c, i) => (
                      <li key={c.line} className="rails__enemy">
                        <div className="rails__clear-head">
                          <h5>{enemies.find((x) => x.stop === 12 && x.part === i + 1)?.name}</h5>
                          <span className="muted small">{c.line}</span>
                          <b>{c.time}</b>
                        </div>
                        <Espers list={c.team.map((m) => CHARACTER_BY_ID[m])} />
                        <p className="small">{c.why}</p>
                        {c.play && <p className="small">{c.play}</p>}
                      </li>
                    ))}
                  </ul>
                  <p className="muted small">{run.note}</p>
                </div>
              ))}
            </Fold>
          )}
          {circle.videos && (
            <p className="small">
              Stop 12 on video, by {circle.videosBy} on YouTube:{' '}
              {circle.videos.map(([line, v], i) => (
                <span key={v}>
                  {i > 0 && ' · '}
                  <a href={v} target="_blank" rel="noreferrer">
                    {line}
                  </a>
                </span>
              ))}
            </p>
          )}
        </>
      ) : (
        <>
          <p className="muted">
            This Circle’s enemies aren’t on the site.
            {circle.buffEls.length > 0 && ' Damage Espers its buff favours:'}
          </p>
          <Espers list={hittersFor(circle.buffEls)} />
        </>
      )}

      <details className="build-total">
        <summary>
          <span className="mini-title">How tough each Circle has been</span>
          <span className="muted small">total enemy HP at the final stop</span>
        </summary>
        <ol className="rails__hp">
          {CIRCLE_HP.map(([name, hp]) => (
            <li key={name} className={circle.name.startsWith(name) ? 'is-on' : undefined}>
              <span>{name}</span>
              <span className="rails__bar" aria-hidden="true">
                <i style={{ width: `${(hp / top) * 100}%` }} />
              </span>
              <span className="crux-pts">{mil(hp)}</span>
            </li>
          ))}
        </ol>
      </details>

      <p className="muted small">
        Enemies, HP and buffs from the{' '}
        <a href="https://docs.google.com/spreadsheets/d/1wKlsYwTWm4w0VnReiKLp9aeMbTm9Lib4ak1DwSi45DQ" rel="noreferrer">
          community sheet by Kevin and contributors
        </a>
        . Check the in-game preview before you go in.
      </p>
    </section>
  );
}
