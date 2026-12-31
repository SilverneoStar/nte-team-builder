// One Esper's page: header, then tabs (Overview, Build, Teams, Teammates, Stats,
// Awakenings, Skills, Materials, Bond, My build) shown as a swipeable carousel
// on every screen size, and the Export card button.
import { ZERO_AWAKENS, awakenUnit } from '../data/characters.js';
import { ELEMENTS, ELEMENT_BY_ID, PAIR_REACTIONS, TRIO_REACTIONS } from '../data/elements.js';
import { PRESETS } from '../data/presets.js';
import { ARCS } from '../data/arcs.js';
import MaxStats from './MaxStats.jsx';
import LevelStats from './LevelStats.jsx';
import EndgameStats, { CalcCredit } from './EndgameStats.jsx';
import FocusStats from './FocusStats.jsx';
import ArcTypeIcon from './ArcTypeIcon.jsx';
import { confirmedStats } from '../data/maxStats.js';
import ElementGlyph from './ElementGlyph.jsx';
import Portrait from './Portrait.jsx';
import { ZERO_LOOKS, setZeroLook, useZeroLook } from '../lib/portraits.js';
import AscensionPlanner from './AscensionPlanner.jsx';
import BuildTotals from './BuildTotals.jsx';
import Shortcuts from './Shortcuts.jsx';
import { ascensionCost } from '../data/ascension.js';
import SkillsSection from './SkillsSection.jsx';
import BondSection from './BondSection.jsx';
import { AWAKENINGS, RESONANCES } from '../data/awakenings.js';
import { AWAKENING_ORDER, ORDINAL } from '../data/awakeningOrder.js';
import RoleList from './RoleList.jsx';
import TagIcon, { tagKind } from './TagIcon.jsx';
import SkillIcon, { SkillIconCredit } from './SkillIcon.jsx';
import { useState } from 'react';
import ExportDialog from './ExportDialog.jsx';
import { CHARACTER_CARDS } from '../lib/exportSettings.js';
import { CHARACTER_CONSOLE } from '../data/console.js';
import { bestBuild } from '../data/bestBuild.js';
import MyBuildEditor, { myBuildCurrent, myBuildFor } from './MyBuildEditor.jsx';
import { farmList } from '../data/farmList.js';
import StatText from './StatText.jsx';
import SwipeTabs from './SwipeTabs.jsx';
import { CharacterBuild, CharacterTeams } from './CharacterBuild.jsx';
import Teammates from './Teammates.jsx';
import ExportIcon from './ExportIcon.jsx';
import AwakenChip from './AwakenChip.jsx';
import { CommunityAwaken } from './CommunityAlt.jsx';
import BetaHidden from './BetaHidden.jsx';
import LeakSection from './LeakSection.jsx';
import { PLAYSTYLE } from '../data/playstyle.js';
import Plain from './Plain.jsx';
import PressCard from './PressCard.jsx';
import { BETA, isBeta, setShowBeta, useShowBeta } from '../lib/betaInfo.js';

// One Esper's page: art, info and tabs.
export default function CharacterDetail({
  character: c,
  activeTeam,
  inActiveTeam,
  teamFull,
  onAdd,
  onClose,
  onApplyBuild,
  onLoadTeam,
  tab,
}) {
  const [sharing, setSharing] = useState(false);
  const showBeta = useShowBeta();
  const element = ELEMENT_BY_ID[c.element];
  const index = ELEMENTS.findIndex((e) => e.id === c.element);
  const neighbours = [ELEMENTS[(index + 5) % 6], ELEMENTS[(index + 1) % 6]];
  const reactions = PAIR_REACTIONS.filter((r) => r.elements.includes(c.element));
  const trios = TRIO_REACTIONS.filter((r) => r.elements.includes(c.element));
  // Community teams first, then this site's kit-based ideas.
  const presets = PRESETS.filter((p) => p.members.includes(c.id)).sort((a, b) => Number(!!a.idea) - Number(!!b.idea));
  const arcCount = ARCS.filter((a) => a.type === c.arcType).length;
  // Cards the Export card button offers, in picker order.
  const cardTypes = [
    CHARACTER_CONSOLE[c.id] && CHARACTER_CARDS.build,
    farmList(c.id) && CHARACTER_CARDS.farming,
    CHARACTER_CONSOLE[c.id] && CHARACTER_CARDS.guide,
    presets.length > 0 && CHARACTER_CARDS.teams,
    // Always listed: without a saved build it leads to the tab where you make one.
    CHARACTER_CONSOLE[c.id] &&
      (sharing?.mine || myBuildFor(c.id)
        ? CHARACTER_CARDS.mine
        : { ...CHARACTER_CARDS.mine, go: `character-${c.id}~mine` }),
  ].filter(Boolean);

  // Page sections, one per tab.
  const overview = (
    <div className="detail__main">
      <dl className="facts">
        <div>
          <dt>Arc type</dt>
          <dd>
            {c.arcType ? (
              <>
                <ArcTypeIcon type={c.arcType} size={18} />
                {c.arcType}{' '}
                <a className="muted" href={`#arcs-${c.arcType.toLowerCase()}`}>
                  · {arcCount} Arcs
                </a>
              </>
            ) : (
              <span className="muted">Not announced yet</span>
            )}
          </dd>
        </div>
        <div>
          <dt>Faction</dt>
          <dd>
            {c.faction ?? (c.formerFaction ? '' : '—')}
            {c.unit && <span className="muted"> · {c.unit}</span>}
            {c.formerFaction && (
              <span className="former">
                {c.faction && ' '}
                <span className="former__tag">Former</span> {c.formerFaction}
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt>Esper ability</dt>
          <dd>{c.ability || (showBeta && c.betaAbility) || '—'}</dd>
        </div>
        {c.upcoming && (
          <div>
            <dt>Status</dt>
            <dd>Upcoming</dd>
          </div>
        )}
        {c.banner && (
          <div>
            <dt>Limited board</dt>
            <dd>
              {c.banner.name}{' '}
              <span className="muted">
                · {c.banner.from} – {c.banner.to} (UTC+8)
              </span>
            </dd>
          </div>
        )}
      </dl>

      <PressCard character={c} />

      {PLAYSTYLE[c.id] && (
        <section className="playstyle">
          <h3 className="mini-title">How to play, in detail</h3>
          <p className="muted small">{PLAYSTYLE[c.id].source}</p>
          <dl className="playstyle__list">
            {PLAYSTYLE[c.id].points.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  <Plain id={c.id}>{v}</Plain>
                </dd>
              </div>
            ))}
          </dl>
          <CalcCredit character={c.id} />
        </section>
      )}

      <section className="detail__reacts">
        <h3 className="mini-title">Reacts with</h3>
        <p className="muted small">
          {c.element === 'unknown'
            ? 'Element not announced yet, so reactions are unknown.'
            : `${element.name} sits between ${neighbours[0].name} and ${neighbours[1].name} on the Esper Cycle.`}
        </p>
        <ul className="detail__reactions">
          {reactions.map((r) => {
            const other = r.elements.find((e) => e !== c.element);
            return (
              <li key={r.id}>
                <ElementGlyph element={other} size={14} />
                <b>{r.name}</b>
                <span className="muted">with {ELEMENT_BY_ID[other].name}</span>
              </li>
            );
          })}
          {trios.map((t) => (
            <li key={t.id}>
              <span className="trio-dots">
                {t.elements.map((e) => (
                  <ElementGlyph key={e} element={e} size={11} />
                ))}
              </span>
              <b>{t.name}</b>
              <span className="muted">trio</span>
            </li>
          ))}
        </ul>
      </section>

      <LeakSection character={c} />
    </div>
  );
  // Upcoming characters: everything shown may still change before release.
  const upcomingNote = c.upcoming ? (
    <p className="upcoming-note">
      <span className="upcoming-note__tag">Subject to change</span>
      {c.kitConfirmed
        ? `${c.name} isn’t out yet. His kit is confirmed from the CN server, so any change would come as a hotfix; builds follow the kit.`
        : `${c.name} isn’t out yet. Details here come from announcements and may change at release; builds are early picks from the role tags.`}
    </p>
  ) : null;
  const stats = (
    <div className="stats">
      {/* Only real in-game values; until then, the stats to chase. */}
      {confirmedStats(c.id) ? <MaxStats stats={confirmedStats(c.id)} /> : <FocusStats character={c} />}
      <LevelStats character={c} />
      <EndgameStats character={c} />
    </div>
  );
  const awakenings = (
    <section>
      <h3 className="mini-title">Awakenings</h3>
      {isBeta(c.id, 'awakenings') && !showBeta ? (
        <BetaHidden what={`${c.name}’s awakenings and Resonance`} />
      ) : AWAKENINGS[c.id] ? (
        <>
          {isBeta(c.id, 'awakenings') && (
            <p className="muted small">
              From closed-beta text; values shown as X aren’t out yet and may change at release.
            </p>
          )}
          {AWAKENING_ORDER[c.id] && (
            <div className="awaken-order" data-el={c.element}>
              <p className="awaken-order__title">
                Suggested unlock order <span>one per {awakenUnit(c.id)}</span>
              </p>
              <ol className="awaken-chain" aria-label="Unlock order">
                {AWAKENING_ORDER[c.id].order.map((id, i) => (
                  <li key={id} title={`${ORDINAL[i]} ${awakenUnit(c.id)}`}>
                    {i > 0 && (
                      <span className="awaken-chain__arrow" aria-hidden="true">
                        →
                      </span>
                    )}
                    <AwakenChip character={c.id} id={id} first={i === 0} />
                  </li>
                ))}
              </ol>
              {AWAKENING_ORDER[c.id].speculation && (
                <p className="muted small">
                  <span className="upcoming-note__tag">Speculation</span> {AWAKENING_ORDER[c.id].speculation}
                </p>
              )}
              {AWAKENING_ORDER[c.id].alt && <p className="muted small">{AWAKENING_ORDER[c.id].alt}</p>}
            </div>
          )}
          <CommunityAwaken character={c} />
          <ol className="awaken-list">
            {AWAKENINGS[c.id].map((w) => (
              <li key={w.id}>
                <span className="awaken-id">{w.id}</span>
                <span className="awaken-body">
                  <b className="skill-name">
                    <SkillIcon character={c.id} k={w.id} />
                    {w.name}
                    {AWAKENING_ORDER[c.id]?.order.includes(w.id) && (
                      <span className="awaken-rank">{ORDINAL[AWAKENING_ORDER[c.id].order.indexOf(w.id)]} pick</span>
                    )}
                  </b>
                  <span>
                    <StatText>{w.effect}</StatText>
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <p className="muted small">
            {c.id === 'zero' ? ZERO_AWAKENS : 'Each duplicate unlocks one awakening of your choice, in any order.'}
          </p>
          <SkillIconCredit character={c.id} />
          {RESONANCES[c.id] && (
            <>
              <h3 className="mini-title reso-title">Resonance</h3>
              <ol className="awaken-list reso-list">
                {RESONANCES[c.id].map((r) => (
                  <li key={r.id}>
                    <span className="reso__dot is-on is-static">{r.id}</span>
                    <span className="awaken-body">
                      <b className="skill-name">
                        <SkillIcon character={c.id} k="resonance" />
                        {r.name}
                      </b>
                      <span>
                        <StatText>{r.effect}</StatText>
                      </span>
                      <span className="reso-when">Active with {r.at} awakenings on</span>
                    </span>
                  </li>
                ))}
              </ol>
            </>
          )}
        </>
      ) : (
        <p className="muted small">Awakenings will be added once they’re published.</p>
      )}
    </section>
  );
  const skills = <SkillsSection key={`skills-${c.id}`} character={c} />;
  const bondTab = <BondSection character={c} />;
  const materials = (
    <>
      {ascensionCost(c.id) ? (
        <>
          <AscensionPlanner key={c.id} character={c} />
          <BuildTotals key={`totals-${c.id}`} character={c} />
          <Shortcuts character={c} />
        </>
      ) : (
        <section>
          <h3 className="mini-title">Materials</h3>
          <p className="muted small">
            {c.upcoming
              ? `${c.name}’s ascension and skill materials haven’t been announced yet. They’ll be added once confirmed.`
              : 'Materials will be added once they’re published.'}
          </p>
        </section>
      )}
    </>
  );
  const myBuild = CHARACTER_CONSOLE[c.id] ? (
    <MyBuildEditor
      character={c}
      activeTeam={activeTeam}
      onShare={(b) => setSharing({ card: true, type: 'mine', mine: b })}
    />
  ) : null;

  return (
    <article className="detail" style={{ '--el': element.color }} aria-labelledby="detail-name">
      <header className="detail__head detail__head--esper">
        <Portrait character={c} size="xl" backdrop />
        <div className="detail__title">
          <p className="eyebrow">
            <span className="eyebrow__meta">
              <ElementGlyph element={c.element} size={16} />
              <span>
                {element.name} ·{' '}
                <span className="nowrap">{c.rarity === '?' ? 'Rank unconfirmed' : `${c.rarity}-rank`}</span>
              </span>
            </span>
            {c.version && <span className="eyebrow__ver">Ver {c.version}</span>}
            <RoleList roles={c.roles} size={14} />
          </p>
          <h2 id="detail-name" className="detail__name">
            {c.name}
          </h2>
          {c.id === 'zero' && <ZeroLookPick />}
        </div>
        <div className="detail__head-actions">
          {cardTypes.length > 0 && (
            <button
              type="button"
              className="btn btn--quiet detail__export"
              onClick={() => setSharing({ card: true })}
              title="Export a card image"
              aria-label={`Export a ${c.name} card image`}
            >
              <ExportIcon size={18} />
              <span className="detail__export-label">Export card</span>
            </button>
          )}
          <button className="btn btn--quiet detail__close" onClick={onClose} aria-label="Close details">
            ×
          </button>
        </div>
        {c.tags?.length > 0 && (
          <ul className="tags detail__tags">
            {c.tags.map((t) => (
              <li key={t} data-kind={tagKind(t)}>
                <TagIcon tag={t} size={16} />
                {t}
              </li>
            ))}
          </ul>
        )}
      </header>

      {upcomingNote}
      {BETA[c.id] && (
        <div className="beta-note" role="note">
          <p>
            <span className="beta-tag">Beta</span>{' '}
            {showBeta
              ? BETA[c.id].leaks
                ? 'This page includes datamined kit crumbs, which are unofficial and likely to change before release.'
                : 'Parts of this page come from closed-beta information and may change before release.'
              : BETA[c.id].leaks
                ? 'Datamined kit crumbs for this Esper are hidden. Official info from streams and PVs still shows.'
                : 'Beta information for this Esper (closed-beta kit details) is hidden. Official info from streams and PVs still shows.'}
          </p>
          <button
            type="button"
            className="btn btn--quiet btn--small"
            onClick={() => setShowBeta(!showBeta)}
            aria-pressed={showBeta}
          >
            {showBeta ? 'Hide beta info' : 'Show beta info'}
          </button>
        </div>
      )}
      <SwipeTabs
        key={c.id}
        initial={tab}
        label={`${c.name} details`}
        slides={[
          { id: 'overview', label: 'Overview', content: overview },
          {
            id: 'build',
            label: 'Build',
            content: <CharacterBuild character={c} inActiveTeam={inActiveTeam} onApply={onApplyBuild} />,
          },
          { id: 'teams', label: 'Teams', content: <CharacterTeams character={c} onLoadTeam={onLoadTeam} /> },
          { id: 'mates', label: 'Teammates', content: <Teammates character={c} /> },
          { id: 'stats', label: 'Stats', content: stats },
          { id: 'awakenings', label: 'Awakenings', content: awakenings },
          { id: 'skills', label: 'Skills', content: skills },
          { id: 'materials', label: 'Materials', content: materials },
          { id: 'bond', label: 'Bond', content: bondTab },
          myBuild && { id: 'mine', label: 'My build', content: myBuild },
        ].filter(Boolean)}
      />

      <div className="detail__actions">
        <button className="btn btn--primary" onClick={onAdd} disabled={inActiveTeam || teamFull}>
          {inActiveTeam ? 'Already in current team' : teamFull ? 'Current team is full' : 'Add to current team'}
        </button>
      </div>
      {sharing?.card && (
        <ExportDialog
          name={c.name}
          types={cardTypes}
          typeKey="nte-character-card-type"
          initialType={sharing.type ?? null}
          onClose={() => setSharing(false)}
          render={async (opts) => {
            if (opts.type === 'mine') {
              const mine = myBuildCurrent(sharing.mine ?? myBuildFor(c.id));
              const { characterBuild, renderBuildCard } = await import('../lib/buildCard.js');
              return renderBuildCard(
                characterBuild(c, { current: mine, source: 'My build', recStats: mine.cartStats }),
                opts,
              );
            }
            // Card drawing code loads only when a card is exported.
            if (opts.type === 'guide') return (await import('../lib/guideCard.js')).renderGuideCard(c, opts);
            if (opts.type === 'teams') return (await import('../lib/characterCard.js')).renderCharacterCard(c, opts);
            if (opts.type === 'farming') return (await import('../lib/farmCard.js')).renderFarmCard(c, opts);
            const best = bestBuild(c);
            const { characterBuild, renderBuildCard } = await import('../lib/buildCard.js');
            return renderBuildCard(
              characterBuild(c, {
                current: best,
                source: c.upcoming ? 'Early build · pre-release' : 'Recommended build',
                recStats: best?.cartStats,
              }),
              opts,
            );
          }}
        />
      )}
    </article>
  );
}

// Esper Zero: choose which form the site and cards show.
function ZeroLookPick() {
  const look = useZeroLook();
  return (
    <div className="zero-pick" role="radiogroup" aria-label="Esper Zero portrait">
      <span className="zero-pick__label">Show</span>
      {ZERO_LOOKS.map((l) => (
        <button
          key={l.id}
          type="button"
          role="radio"
          aria-checked={look === l.id}
          className={`zero-pick__opt${look === l.id ? ' is-on' : ''}`}
          onClick={() => setZeroLook(l.id)}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
