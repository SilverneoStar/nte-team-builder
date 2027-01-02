// The whole site: the masthead and page tabs, the team builder (team tabs,
// slots, loadout panel, analysis, roster and sharing), and the other pages,
// chosen by the address after # (see lib/route.js). Teams live in a reducer
// (lib/teamsReducer.js) and are saved in this browser (lib/storage.js).
import { Suspense, useEffect, useMemo, useReducer, useState } from 'react';
import { CHARACTER_BY_ID, DATA_VERSION } from './data/characters.js';
import { analyzeTeam, usageInOtherTeams } from './lib/analyze.js';
import { navigate, useHashRoute, VIEWS } from './lib/route.js';
import { skipToMain, usePageFocus } from './lib/a11y.js';
import { SCALE_OPTIONS, useDisplayScale } from './lib/displayScale.js';
import { decodeTeam } from './lib/share.js';
import { loadState, saveState } from './lib/storage.js';
import { fillGearValues } from './data/bestBuild.js';
import { initialState, loadoutOf, teamsReducer } from './lib/teamsReducer.js';
import Analysis from './components/Analysis.jsx';
import BackToTop from './components/BackToTop.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import LoadoutPanel from './components/LoadoutPanel.jsx';
import Portrait from './components/Portrait.jsx';
import SocialLinks from './components/SocialLinks.jsx';
import Roster from './components/Roster.jsx';
import SharePanel from './components/SharePanel.jsx';
import PickDialog from './components/PickDialog.jsx';
import TeamSlots from './components/TeamSlots.jsx';
import TeamTabs from './components/TeamTabs.jsx';
import { TeamPress } from './components/PressCard.jsx';
import Mascot from './components/Mascot.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { lazyPage } from './lib/lazyPage.js';

// The team builder loads first; every other page (and the export dialog) is
// fetched only when it's opened, so the first visit downloads much less.
const AchievementsPage = lazyPage(() => import('./components/AchievementsPage.jsx'));
const ArcsPage = lazyPage(() => import('./components/ArcsPage.jsx'));
const MusicRoom = lazyPage(() => import('./components/MusicRoom.jsx'));
const MyEspersPage = lazyPage(() => import('./components/MyEspersPage.jsx'));
const CharactersPage = lazyPage(() => import('./components/CharactersPage.jsx'));
const ConsolePage = lazyPage(() => import('./components/ConsolePage.jsx'));
const ExportDialog = lazyPage(() => import('./components/ExportDialog.jsx'));
const EndgamePage = lazyPage(() => import('./components/EndgamePage.jsx'));
const ToolsPage = lazyPage(() => import('./components/ToolsPage.jsx'));
const GlossaryPage = lazyPage(() => import('./components/GlossaryPage.jsx'));
const NewsPage = lazyPage(() => import('./components/NewsPage.jsx'));

/**
 * Shown while a page's code downloads. Quick loads show nothing; if it takes
 * a moment, Cortado's loading emote fades in (spinner eyes, filling bar).
 */
function PageLoading() {
  const base = import.meta.env.BASE_URL;
  return (
    <div className="page-loading" role="status">
      <picture>
        <source srcSet={`${base}cortado-loading-still.svg`} media="(prefers-reduced-motion: reduce)" />
        <img src={`${base}cortado-loading.svg`} alt="" width="112" height="112" />
      </picture>
      <span>Loading…</span>
    </div>
  );
}

const SITE_TITLE = document.title;

// The app shell: header, menu and the page for the current route.
export default function App() {
  const [state, dispatch] = useReducer(teamsReducer, null, () => initialState(loadState()));
  const route = useHashRoute();
  const display = useDisplayScale();
  const pageName = route.view === 'music' ? 'Matcha’s Tea Room' : VIEWS.find((v) => v.id === route.view)?.label;
  usePageFocus(
    route.view,
    route.view === 'builder' ? SITE_TITLE : `${pageName} · NTE Team Builder`,
    route.view === 'builder' ? '.layout' : '.page__title',
  );
  const active = state.teams.find((t) => t.id === state.activeId);

  // Which team slot's loadout is open. Closes when switching teams.
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [pickSlot, setPickSlot] = useState(null);
  useEffect(() => setSelectedSlot(null), [state.activeId]);
  const [exporting, setExporting] = useState(false);
  // Leaving the team builder closes its export dialog.
  useEffect(() => {
    if (route.view !== 'builder') setExporting(false);
  }, [route.view]);
  const selectedChar = selectedSlot != null ? CHARACTER_BY_ID[active.members[selectedSlot]] : null;

  const analysis = useMemo(() => analyzeTeam(active.members), [active.members]);
  // Each member's gear, for the synergy score.
  const loadouts = useMemo(
    () => Object.fromEntries(active.members.filter(Boolean).map((id) => [id, loadoutOf(active, id)])),
    [active],
  );
  const usage = useMemo(() => usageInOtherTeams(state.teams, state.activeId), [state.teams, state.activeId]);

  useEffect(() => {
    saveState({ teams: state.teams, activeId: state.activeId });
  }, [state.teams, state.activeId]);

  // Opening a link ending in #nte1~... adds that team.
  useEffect(() => {
    const team = decodeTeam(window.location.hash);
    if (!team) return;
    dispatch({ type: 'import', ...team });
    try {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch {
      /* ignore */
    }
  }, []);

  // Cortado's team check: fill one member's empty stat values.
  function fillValues(charId) {
    const lo = loadoutOf(active, charId);
    const g = fillGearValues(CHARACTER_BY_ID[charId], { ...lo, pieces: lo.console });
    dispatch({ type: 'setLoadout', charId, patch: { cartStats: g.cartStats, console: g.pieces } });
  }

  function addFromIndex(charId) {
    dispatch({ type: 'toggle', charId });
    navigate('builder');
  }

  return (
    <div className="app">
      <a className="skip" href="#main" onClick={skipToMain}>
        Skip to content
      </a>
      <div className="backdrop" aria-hidden="true">
        {/* Each band carries a row of the six element symbols, pressed into it. */}
        {[0, 1, 2, 3, 4].map((k) => (
          <span key={k}>
            <i className="backdrop__press backdrop__press--shade" />
            <i className="backdrop__press backdrop__press--lip" />
            <i className="backdrop__press" />
          </span>
        ))}
      </div>
      <header className="masthead">
        <div className="masthead__line" aria-hidden="true" />
        <div className="masthead__row">
          <div className="brand-wrap">
            <Mascot />
            <h1 className="brand">
              <span className="brand__small">Neverness to Everness</span>
              Team Builder
            </h1>
          </div>
          <nav className="nav" aria-label="Sections">
            {VIEWS.map((v) => (
              <a
                key={v.id}
                href={`#${v.id}`}
                className="nav__link"
                aria-current={route.view === v.id ? 'page' : undefined}
              >
                {v.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="masthead__meta-row">
          <p className="masthead__meta">
            <a className="hub-link" href="https://silverneostar.github.io/">
              ← All builders
            </a>{' '}
            · Unofficial fan project · Game data v{DATA_VERSION} · Not affiliated with Hotta Studio
          </p>
          <div className="masthead__tools">
            <ThemeToggle />
            <label className="display-size">
              <span>Display size</span>
              <select id="display-size" value={display.setting} onChange={(e) => display.setSetting(e.target.value)}>
                {SCALE_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id === 'auto' ? `Auto (${Math.round(display.scale * 100)}%)` : o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <ErrorBoundary resetKey={route.view}>
          <Suspense fallback={<PageLoading />}>
            {route.view === 'my-espers' && (
              <MyEspersPage
                onLoadTeam={(team) => {
                  dispatch({ type: 'import', ...team });
                  navigate('builder');
                }}
              />
            )}
            {route.view === 'characters' && (
              <CharactersPage
                characterId={route.characterId}
                tab={route.tab}
                activeTeam={active}
                onAdd={addFromIndex}
                onApplyBuild={(charId, patch) => dispatch({ type: 'setLoadout', charId, patch })}
                onLoadTeam={(team) => {
                  dispatch({ type: 'import', ...team });
                  navigate('builder');
                }}
              />
            )}

            {route.view === 'arcs' && <ArcsPage arcType={route.arcType} arcId={route.arcId} />}
            {route.view === 'music' && <MusicRoom />}

            {route.view === 'achievements' && <AchievementsPage category={route.category} />}

            {route.view === 'console' && (
              <ConsolePage
                characterId={route.characterId}
                activeTeam={active}
                onEquip={(charId, patch) => dispatch({ type: 'setLoadout', charId, patch })}
              />
            )}

            {route.view === 'endgame' && <EndgamePage stageId={route.stageId} activeTeam={active} />}

            {route.view === 'tools' && <ToolsPage characterId={route.characterId} tool={route.tool} />}
            {route.view === 'glossary' && <GlossaryPage />}
            {route.view === 'news' && <NewsPage />}
          </Suspense>
        </ErrorBoundary>

        {route.view === 'builder' && (
          <div className="layout">
            <div className="bench">
              <TeamTabs
                teams={state.teams}
                activeId={state.activeId}
                dispatch={dispatch}
                onExport={() => setExporting(true)}
              />

              {state.isExample && (
                <p className="banner">
                  These two example teams are community archetypes. Edit them or add your own with “New team”.
                </p>
              )}

              <TeamSlots
                team={active}
                selected={selectedChar ? selectedSlot : null}
                onSelect={setSelectedSlot}
                onAdd={setPickSlot}
                dispatch={dispatch}
              />

              {selectedChar ? (
                <LoadoutPanel
                  key={selectedChar.id}
                  character={selectedChar}
                  loadout={loadoutOf(active, selectedChar.id)}
                  teamLoadouts={loadouts}
                  onChange={(patch) => dispatch({ type: 'setLoadout', charId: selectedChar.id, patch })}
                  dispatch={dispatch}
                  onClose={() => setSelectedSlot(null)}
                />
              ) : (
                active.members.some(Boolean) && (
                  <p className="hint">Select a team member to equip an Arc, Cartridge set and Cartridge stats.</p>
                )
              )}

              <p className="notice" role="status" aria-live="polite">
                {state.notice}
              </p>

              <Analysis analysis={analysis} members={active.members} loadouts={loadouts} onFill={fillValues} />
              <TeamPress members={active.members} />
              <SharePanel team={active} dispatch={dispatch} />
            </div>

            <div className="side">
              <div className="mini" aria-hidden="true">
                <span className="mini__name">{active.name}</span>
                <span className="mini__slots">
                  {active.members.map((id, i) =>
                    id ? (
                      <Portrait key={i} character={CHARACTER_BY_ID[id]} size="sm" />
                    ) : (
                      <span key={i} className="mini__empty" />
                    ),
                  )}
                </span>
                <span className="mini__count">
                  {analysis.reactions.length} {analysis.reactions.length === 1 ? 'reaction' : 'reactions'}
                </span>
              </div>
              <Roster members={active.members} analysis={analysis} usage={usage} dispatch={dispatch} />
            </div>
          </div>
        )}
      </main>

      {pickSlot != null && route.view === 'builder' && (
        <PickDialog
          slot={pickSlot}
          members={active.members}
          analysis={analysis}
          usage={usage}
          onPick={(charId) => {
            dispatch({ type: 'place', index: pickSlot, charId });
            setPickSlot(null);
          }}
          onClose={() => setPickSlot(null)}
        />
      )}

      {exporting && (
        <ErrorBoundary resetKey="export">
          <Suspense fallback={null}>
            <ExportDialog team={active} onClose={() => setExporting(false)} />
          </Suspense>
        </ErrorBoundary>
      )}

      <BackToTop />

      <footer className="foot">
        <SocialLinks>
          <p className="foot__notes">
            Your teams are saved only in this browser on this device. Nobody else can see or change them. Element
            reactions follow the Esper Cycle: each element reacts with its two neighbours. Game data is compiled from
            community sources and may lag behind patches.
          </p>
        </SocialLinks>
        <p className="foot__legal">
          Neverness to Everness and all related content belong to Hotta Studio and Perfect World Games. This is a
          fan-made site.
        </p>
      </footer>
    </div>
  );
}
