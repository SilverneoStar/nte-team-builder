// An Esper's Build tab (recommended Arcs, Cartridge sets, stats, Console and
// awakening order, with a button to equip it all) and Teams tab (featured
// teams, each loadable into the team builder with everyone's recommended kit).
import { useState } from 'react';
import { ARCS, ARC_BY_ID, RECOMMENDED, arcAccess, freeArcs } from '../data/arcs.js';
import { CARTRIDGE_BY_ID, cartridgesFor, isPercentStat } from '../data/gear.js';
import { CHARACTER_CONSOLE, SHAPES } from '../data/console.js';
import { CHARACTER_BY_ID, awakenUnit } from '../data/characters.js';
import { PRESETS, presetLoadouts } from '../data/presets.js';
import { AWAKENING_ORDER } from '../data/awakeningOrder.js';
import { CART_SUB_S, MODULE_SUB_S, bestBuild } from '../data/bestBuild.js';
import { favouredStats } from '../data/buildProfiles.js';
import { analyzeTeam } from '../lib/analyze.js';
import ArcPlayer from './ArcPlayer.jsx';
import CartridgeIcon from './CartridgeIcon.jsx';
import ElementGlyph from './ElementGlyph.jsx';
import Portrait from './Portrait.jsx';
import RankBadge from './RankBadge.jsx';
import StatText from './StatText.jsx';
import GearStats from './GearStats.jsx';
import CommunityAlt from './CommunityAlt.jsx';
import { SkillIconCredit } from './SkillIcon.jsx';
import SkillOrder from './SkillOrder.jsx';
import { SKILL_PRIORITY } from '../data/skillPriority.js';
import AwakenChip from './AwakenChip.jsx';
import BuildSimple from './BuildSimple.jsx';
import { ArcDetails, AwakenDetails, CartDetails, ConsoleBoard, StatValues } from './BuildDetails.jsx';
import { BuildViewPick, useBuildView } from './BuildView.jsx';

const ACCESS = { limited: 'Limited', paid: 'Paid', pass: 'Battle pass', free: 'F2P', banner: 'Arc banners' };
const ROMAN = { 2: 'II', 3: 'III', 4: 'IV' };

/** Arcs to show, best first: signature, then the guides' picks. */
function arcPicks(c) {
  const sig = ARCS.find((a) => a.signature === c.id);
  const ids = [...new Set([sig?.id, ...(RECOMMENDED[c.id] ?? [])])].filter(Boolean);
  return ids.map((id) => ARC_BY_ID[id]).filter(Boolean);
}

/** How sub stats work for this Esper: what they favour and what a sub stat is worth. */
function SubstatGuide({ character, cartridge, open }) {
  const fav = favouredStats(character, cartridge);
  const stats = [...fav.subs.keys()];
  if (!stats.length) return null;
  const fmt = (st, v) => (v == null ? '—' : isPercentStat(st) ? `${v}%` : `${v}`);
  return (
    <details className="subguide" open={open}>
      <summary className="micro-title">Sub stats explained</summary>
      <div className="subguide__tiers" aria-label="Favoured sub stats, most wanted first">
        {stats.map((st, i) => (
          <span key={st} className="subguide__tier">
            {i > 0 && <span className="subguide__gt">›</span>}
            <span className="subguide__chip">{st}</span>
          </span>
        ))}
      </div>
      {/* The Detailed view has every value in its own tables. */}
      {!open && (
        <table>
          <thead>
            <tr>
              <th>Sub stat</th>
              <th>Cartridge (S-rank)</th>
              <th>Module Type IV (S-rank)</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((st) => (
              <tr key={st}>
                <td>{st}</td>
                <td>{fmt(st, CART_SUB_S[st])}</td>
                <td>{fmt(st, MODULE_SUB_S[4][st])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <ul>
        <li>
          A Cartridge has 1 main stat and 4 sub stats. Each Console module has its own sub stats, which unlock as it
          levels.
        </li>
        <li>
          Sub stats on stats {character.name} doesn’t use (like flat DEF on a damage dealer) are wasted; the team
          builder and My build mark them.
        </li>
        <li>Rate your own build in My build: Cortado reviews the Cartridge and module stats.</li>
      </ul>
    </details>
  );
}

// A character's Build tab.
export function CharacterBuild({ character: c, inActiveTeam, onApply }) {
  const [done, setDone] = useState(false);
  const [picked, setView] = useBuildView();
  const best = bestBuild(c);
  // Simple needs a full build; without one, show what there is.
  const view = !best && picked === 'simple' ? 'standard' : picked;
  const detailed = view === 'detailed';
  const free = freeArcs(c.id);
  // Free picks show in their own list, so the main list skips them (unless it's the signature).
  const arcs = arcPicks(c).filter((a) => a.signature === c.id || !free.some((f) => f.id === a.id));
  const carts = cartridgesFor(c);
  const info = CHARACTER_CONSOLE[c.id];
  const order = AWAKENING_ORDER[c.id]?.order;
  if (!best && !arcs.length && !carts.length) {
    return (
      <section className="build">
        <h3 className="mini-title">Recommended build</h3>
        <p className="muted small">A build will be added once {c.name}’s kit is out.</p>
      </section>
    );
  }
  // Modules in the suggested Console layout, counted by shape.
  const shapes = new Map();
  for (const p of best?.pieces ?? []) shapes.set(p.shape, (shapes.get(p.shape) ?? 0) + 1);

  const actions = best && (
    <div className="build__actions">
      <button
        className="btn"
        onClick={() => {
          onApply(c.id, {
            arc: best.arc,
            arcDupes: 0,
            cartridge: best.cartridge,
            cartStats: best.cartStats,
            console: best.pieces,
          });
          setDone(true);
        }}
        disabled={!inActiveTeam}
      >
        Equip on {c.name} in current team
      </button>
      <a className="btn btn--quiet" href={`#console-${c.id}`}>
        Open in Console
      </a>
      {!inActiveTeam && <span className="muted small">Add {c.name} to the current team first.</span>}
      {inActiveTeam && done && (
        <span className="muted small" role="status">
          Equipped: the top Arc, Cartridge set, stats and Console layout.
        </span>
      )}
    </div>
  );
  const head = (
    <>
      <h3 className="mini-title">Recommended build</h3>
      <BuildViewPick view={view} onChange={setView} />
    </>
  );
  if (view === 'simple')
    return (
      <section className="build">
        {head}
        <BuildSimple character={c} best={best} arcs={arcs} />
        {actions}
      </section>
    );

  return (
    <section className="build">
      {head}

      {arcs.length > 0 && (
        <>
          <h4 className="micro-title">Arcs · best first</h4>
          {detailed ? (
            <ArcDetails character={c} arcs={arcs} access={ACCESS} />
          ) : (
            <ol className="build__arcs">
              {arcs.map((a) => (
                <li key={a.id}>
                  <ArcRow arc={a} character={c} />
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      {free.length > 0 && (
        <>
          <h4 className="micro-title">Free alternatives · no banners or pass</h4>
          {detailed ? (
            <ArcDetails character={c} arcs={free} access={ACCESS} free />
          ) : (
            <ul className="build__arcs">
              {free.map((a) => (
                <li key={a.id}>
                  <ArcRow arc={a} character={c} free />
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {carts.length > 0 && (
        <>
          <h4 className="micro-title">Cartridge sets</h4>
          {detailed ? (
            <CartDetails carts={carts} />
          ) : (
            <ul className="build__carts">
              {carts.map((id, i) => {
                const cart = CARTRIDGE_BY_ID[id];
                return (
                  <li key={id}>
                    <CartridgeIcon id={id} size={32} />
                    <span className="build__cart-body">
                      <b>
                        {cart.name}
                        {i === 0 && <span className="fit-tag fit-tag--kit">Best</span>}
                      </b>
                      <span>
                        <span className="build__pc">2pc</span> <StatText>{cart.two}</StatText>
                      </span>
                      <span>
                        <span className="build__pc">4pc</span> <StatText>{cart.four}</StatText>
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="small build__tool">
            <a href={`#tools-${c.id}`}>Compare Arcs and Cartridge sets for {c.name} in Tools →</a>
          </p>
        </>
      )}

      {best && (
        <>
          <h4 className="micro-title">Cartridge stats</h4>
          <dl className="build__stats">
            <div>
              <dt>Main</dt>
              <dd>{best.cartStats.main.stat}</dd>
            </div>
            <div className="build__subs">
              <dt>Subs</dt>
              <dd>{best.cartStats.subs.map((s) => s.stat).join(' › ')}</dd>
            </div>
          </dl>
          {best.notes.map((n) => (
            <p key={n} className="muted small">
              {n}
            </p>
          ))}
          {detailed && <StatValues best={best} />}
          <SubstatGuide key={view} character={c} cartridge={best.cartridge} open={detailed} />
        </>
      )}

      {best && (
        <GearStats
          character={c}
          gear={{ arc: best.arc, cartStats: best.cartStats, pieces: best.pieces, cartridge: best.cartridge }}
          title="Stats with this build"
        />
      )}

      {info && best && (
        <>
          <h4 className="micro-title">Console</h4>
          {detailed && <ConsoleBoard character={c} best={best} />}
          <p className="small">
            {info.spec ? (
              <StatText>{`${info.spec.stat} +${info.spec.value}% per Type ${ROMAN[info.spec.type]} module.`}</StatText>
            ) : (
              'Module bonus not published yet.'
            )}{' '}
            <span className="muted">
              Suggested layout: {CARTRIDGE_BY_ID[best.cartridge]?.name} ×4 with{' '}
              {[...shapes]
                .map(([shape, n]) => `${n} Type ${ROMAN[SHAPES[shape].type]} (${SHAPES[shape].label.toLowerCase()})`)
                .join(', ')}
              .
            </span>
          </p>
        </>
      )}

      {SKILL_PRIORITY[c.id] && (
        <>
          <h4 className="micro-title">Skill level-up priority</h4>
          <SkillOrder character={c} />
        </>
      )}

      {order && (
        <>
          <h4 className="micro-title">
            Awakening order · one per {awakenUnit(c.id)}
            {AWAKENING_ORDER[c.id]?.speculation && <span className="upcoming-note__tag"> Speculation</span>}
          </h4>
          <ol className="awaken-chain build__awaken" aria-label="Unlock order">
            {order.map((id, i) => (
              <li key={id}>
                {i > 0 && (
                  <span className="awaken-chain__arrow" aria-hidden="true">
                    →
                  </span>
                )}
                <AwakenChip character={c.id} id={id} first={i === 0} />
              </li>
            ))}
          </ol>
          {detailed && <AwakenDetails character={c} order={order} />}
        </>
      )}

      <CommunityAlt character={c} />

      {actions}
      <SkillIconCredit character={c.id} />
    </section>
  );
}

// One Arc as a linked row: art, name, rank, tags and stats.
function ArcRow({ arc: a, character: c, free = false }) {
  return (
    <a
      className={`arc-row${a.signature === c.id ? ' arc-row--sig' : ''}${free ? ' arc-row--free' : ''}`}
      href={`#arc-${a.id}`}
    >
      <span className="arc-row__art">
        <ArcPlayer arc={a} />
      </span>
      <span className="arc-row__name">{a.name}</span>
      <RankBadge rank={a.rarity} size={18} />
      <span className="arc-row__tags">
        {a.signature === c.id && <span className="fit-tag fit-tag--kit">Signature</span>}
        {free ? (
          <span className="fit-tag fit-tag--free">Free {a.rarity}-rank pick</span>
        ) : (
          arcAccess(a.id) && <span className="fit-tag">{ACCESS[arcAccess(a.id)]}</span>
        )}
        <span className="muted small">
          ATK {a.atk} · {a.sub}
          {a.estimated ? ' (est.)' : ''}
        </span>
      </span>
    </a>
  );
}

const TEAMS_SHOWN = 4;

/** Community teams with this character: the ones built around them (listed first in the team) lead. */
function teamsWith(id) {
  const lead = (p) => (p.members[0] === id ? 0 : 1);
  return PRESETS.filter((p) => p.members.includes(id)).sort((a, b) => lead(a) - lead(b));
}

// A character's Best teams tab.
export function CharacterTeams({ character: c, onLoadTeam }) {
  const [all, setAll] = useState(false);
  const teams = teamsWith(c.id);
  if (!teams.length) {
    return (
      <section className="build">
        <h3 className="mini-title">Teams</h3>
        <p className="muted small">No featured teams with {c.name} yet.</p>
      </section>
    );
  }
  return (
    <section className="build">
      <h3 className="mini-title">Teams</h3>
      <p className="muted small">
        Load a team to add it to your teams, with each member’s recommended Arc, Cartridge set and Console equipped.
      </p>
      <ul className="best-teams">
        {(all ? teams : teams.slice(0, TEAMS_SHOWN)).map((p, i) => {
          const an = analyzeTeam(p.members);
          return (
            <li key={p.name} className="best-team">
              <span className="best-team__n">{i + 1}</span>
              <span className="best-team__title">
                <b>{p.name}</b>
                {p.idea && <span className="idea-tag">Kit idea</span>}
              </span>
              <span className="best-team__members">
                {p.members.map((id) => {
                  const m = CHARACTER_BY_ID[id];
                  return (
                    <a key={id} href={`#character-${id}`} className="best-team__member" title={m.name}>
                      <Portrait character={m} size="sm" />
                      <span>{m.name}</span>
                    </a>
                  );
                })}
              </span>
              <span className="best-team__meta">
                {an.trios.map((t) => (
                  <span key={t.id} className="fit-tag fit-tag--kit">
                    {t.name} trio
                  </span>
                ))}
                {an.reactions.map((r) => (
                  <span key={r.id} className="fit-tag">
                    {r.elements.map((e) => (
                      <ElementGlyph key={e} element={e} size={11} />
                    ))}
                    {r.name}
                  </span>
                ))}
              </span>
              {p.why && <span className="muted small best-team__why">{p.why}</span>}
              <button
                className="btn btn--small best-team__load"
                onClick={() => onLoadTeam({ name: p.name, members: p.members, loadouts: presetLoadouts(p.members) })}
              >
                Load team
              </button>
            </li>
          );
        })}
      </ul>
      {teams.length > TEAMS_SHOWN && (
        <button
          type="button"
          className="btn btn--quiet btn--small best-teams__more"
          onClick={() => setAll(!all)}
          aria-expanded={all}
        >
          {all ? 'Show fewer teams' : `Show ${teams.length - TEAMS_SHOWN} more teams`}
        </button>
      )}
    </section>
  );
}
