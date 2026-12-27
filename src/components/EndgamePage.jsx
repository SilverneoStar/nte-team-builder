// The Game Modes page (its links still start with #endgame): Beyond the Rails first (RailsPage), then Hunter's Crucible bosses (weakness, resistance
// conditions, bonus objectives, rewards) with a score calculator.
// Special Route will join it later.
import { useMemo, useState } from 'react';
import DepthsPage from './DepthsPage.jsx';
import NightsPage from './NightsPage.jsx';
import RailsPage from './RailsPage.jsx';
import { CRUCIBLE, CRUCIBLE_STAGE_BY_ID, bossHp, bossLevel, conditionPoints, crucibleScore } from '../data/crucible.js';
import { CHARACTERS, CHARACTER_BY_ID } from '../data/characters.js';
import { ELEMENT_BY_ID } from '../data/elements.js';
import { navigate } from '../lib/route.js';
import ElementGlyph from './ElementGlyph.jsx';
import MaterialIcon from './MaterialIcon.jsx';
import Portrait from './Portrait.jsx';
import ExportDialog from './ExportDialog.jsx';
import MyCrucibleTeams from './MyCrucibleTeams.jsx';
import { loadMine, saveMine } from '../lib/myCrucible.js';

// "A, B or C"
const orList = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`);
// Boss icons cropped from the in-game Crucible screens (public/bosses/).
const BASE = import.meta.env.BASE_URL;
const bossSlug = (boss) => boss.toLowerCase().replace(/[^a-z0-9]+/g, '-');
// A boss icon.
function BossIcon({ stage, size }) {
  return (
    <img
      className="crux-boss-icon"
      src={`${BASE}bosses/${stage.icon ?? bossSlug(stage.boss)}.webp?v=2`}
      width={size}
      height={size}
      alt=""
      loading="lazy"
      decoding="async"
    />
  );
}
const fmt = (n) => n.toLocaleString('en-US');
const STAGES = CRUCIBLE.stages;
const blankPicks = () => ({ difficulty: 'easy', objectives: [], time: -1, hp: -1, atk: -1, res: {} });

// One row of mutually exclusive condition options (plus "None").
function OptionRow({ label, options, value, onChange, stage }) {
  return (
    <div className="crux-row">
      <span className="crux-row__label">{label}</span>
      <div className="chips" role="group" aria-label={label}>
        <button type="button" className="chip" aria-pressed={value === -1} onClick={() => onChange(-1)}>
          None
        </button>
        {options.map((o, i) => (
          <button key={o.label} type="button" className="chip" aria-pressed={value === i} onClick={() => onChange(i)}>
            {o.label} <span className="crux-pts">+{fmt(conditionPoints(stage, o.points))}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// An element's name with its icon.
function ElementName({ id }) {
  return (
    <span className="crux-el">
      <ElementGlyph element={id} size={16} />
      {ELEMENT_BY_ID[id]?.name ?? id}
    </span>
  );
}

const NIGHTS = '999-nights';
const DEPTHS = 'terminal-depths';
const LEADS = {
  rails: 'Beyond the Rails: this Circle’s buff, the enemies at the last stops and who to bring.',
  crucible: 'Hunter’s Crucible: pick a boss for its rules, rewards and a score calculator.',
  nights: '999 Nights: builds for its four classes, what the gear does and where to find it.',
  depths: 'Terminal Depths: every floor’s enemies, HP and weaknesses.',
};

// The Endgame page: #endgame is Beyond the Rails, #endgame-999-nights is 999
// Nights, #endgame-terminal-depths is Terminal Depths, #endgame-crucible and #endgame-<stage> are Hunter's Crucible.
export default function EndgamePage({ stageId, activeTeam }) {
  const mode = !stageId ? 'rails' : stageId === NIGHTS ? 'nights' : stageId === DEPTHS ? 'depths' : 'crucible';
  const items = [
    { id: 'endgame', label: 'Beyond the Rails', on: mode === 'rails' },
    { id: 'endgame-crucible', label: 'Hunter’s Crucible', on: mode === 'crucible' },
    { id: `endgame-${NIGHTS}`, label: '999 Nights', on: mode === 'nights' },
    { id: `endgame-${DEPTHS}`, label: 'Terminal Depths', on: mode === 'depths' },
  ];
  return (
    <div className="page">
      <header className="page__head">
        <h2 className="page__title">Game Modes</h2>
        <p className="muted">{LEADS[mode]}</p>
      </header>
      <nav className="toolswitch" aria-label="Game modes">
        {items.map((it) => (
          <a key={it.id} href={`#${it.id}`} className="chip" aria-current={it.on ? 'page' : undefined}>
            {it.label}
          </a>
        ))}
      </nav>
      {mode === 'rails' && <RailsPage activeTeam={activeTeam} />}
      {mode === 'crucible' && <CruciblePage stageId={stageId} activeTeam={activeTeam} />}
      {mode === 'nights' && <NightsPage />}
      {mode === 'depths' && <DepthsPage />}
    </div>
  );
}

// Hunter's Crucible: one boss at a time.
function CruciblePage({ stageId, activeTeam }) {
  const stage = CRUCIBLE_STAGE_BY_ID[stageId] ?? STAGES[0];
  // Picks per stage, kept while you switch between bosses.
  const [allPicks, setAllPicks] = useState({});
  const picks = allPicks[stage.id] ?? blankPicks();
  const setPicks = (patch) => setAllPicks((p) => ({ ...p, [stage.id]: { ...picks, ...patch } }));
  const score = crucibleScore(stage, picks);
  // "Your teams": every boss together, saved in this browser.
  const [mine, setMineState] = useState(loadMine);
  const setMine = (m) => {
    setMineState(m);
    saveMine(m);
  };
  // Boss HP with these picks, and the damage per second the target time asks for.
  const hps = bossHp(stage, picks.difficulty, picks.hp);
  const hpTotal = hps.reduce((a, b) => a + b, 0);
  const seconds = Number.parseInt(CRUCIBLE.conditions.targetTime[picks.time]?.label ?? '0', 10);
  const [exporting, setExporting] = useState(false);
  const C = CRUCIBLE.conditions;

  // The active team's elements: Resistance Up for any other element costs nothing.
  const teamEls = useMemo(
    () => new Set((activeTeam?.members ?? []).filter(Boolean).map((id) => CHARACTER_BY_ID[id]?.element)),
    [activeTeam],
  );
  const freeRes = teamEls.size ? (stage.resists ?? []).filter((el) => !teamEls.has(el)) : [];
  const hitters = stage.weakness ? CHARACTERS.filter((c) => c.element === stage.weakness && !c.upcoming) : [];

  return (
    <>
      <div className="chips crux-stages" role="group" aria-label="Hunter’s Crucible stages">
        {STAGES.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`chip${s.tallyOnly ? ' crux-stage--tally' : ''}`}
            aria-pressed={s.id === stage.id}
            onClick={() => navigate(`endgame-${s.id}`)}
          >
            <BossIcon stage={s} size={26} />
            {s.boss}
            {s.weakness && (
              <ElementGlyph element={s.weakness} size={14} title={`Weak to ${ELEMENT_BY_ID[s.weakness].name}`} />
            )}
          </button>
        ))}
      </div>

      <section className="crux">
        <div className="crux__head">
          <BossIcon stage={stage} size={96} />
          <div className="crux__title">
            <p className="crux__stage">
              {stage.name}
              {stage.tallyOnly && <span className="crux-tag">Tally only</span>}
            </p>
            <h3 className="crux__boss">
              {stage.boss}
              {stage.aka && <small className="muted"> · also {stage.aka}</small>}
            </h3>
            <p className="muted crux__levels">
              {CRUCIBLE.difficulties.map((d, k) => (
                <span key={d.id} className={picks.difficulty === d.id ? 'is-on' : undefined}>
                  {k > 0 && ' · '}
                  {d.label} Lv {bossLevel(stage, d.id)}
                </span>
              ))}
            </p>
          </div>
          <dl className="crux__facts">
            <div>
              <dt>Weak to</dt>
              <dd>
                {stage.weakness ? <ElementName id={stage.weakness} /> : <span className="muted">None shown</span>}
              </dd>
            </div>
            <div>
              <dt>Resistance conditions</dt>
              <dd className="crux__els">
                {(stage.resists ?? []).map((el) => (
                  <ElementName key={el} id={el} />
                ))}
              </dd>
            </div>
          </dl>
        </div>
        {stage.about && <p className="crux__about">{stage.about}</p>}
        {stage.tallyOnly && (
          <p className="banner">
            This stage gives no rewards of its own. Its score counts toward the {fmt(CRUCIBLE.scoreRewardTotal)} Score
            Reward total, and its conditions are worth {CRUCIBLE.tallyMultiplier}× the usual points.
          </p>
        )}

        <h4 className="crux__h">Score calculator</h4>
        <div className="crux-row">
          <span className="crux-row__label">Difficulty</span>
          <div className="chips" role="group" aria-label="Difficulty">
            {CRUCIBLE.difficulties.map((d) => (
              <button
                key={d.id}
                type="button"
                className="chip"
                aria-pressed={picks.difficulty === d.id}
                onClick={() => setPicks({ difficulty: d.id })}
              >
                {d.label}{' '}
                <span className="crux-pts">
                  Lv {bossLevel(stage, d.id)} · ×{d.multiplier}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="crux-row crux-row--stack">
          <span className="crux-row__label">Bonus objectives</span>
          <ul className="crux-objs">
            {(stage.bonusObjectives ?? []).map((o, i) => (
              <li key={i}>
                <label className="crux-obj">
                  <input
                    type="checkbox"
                    checked={picks.objectives.includes(i)}
                    onChange={(e) =>
                      setPicks({
                        objectives: e.target.checked
                          ? [...picks.objectives, i]
                          : picks.objectives.filter((x) => x !== i),
                      })
                    }
                  />
                  <span>{o.text}</span>
                  <span className="crux-pts">+{fmt(o.points)}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <OptionRow
          label="Target time"
          options={C.targetTime}
          value={picks.time}
          onChange={(time) => setPicks({ time })}
          stage={stage}
        />
        <OptionRow
          label="Enemy HP Up"
          options={C.enemyHp}
          value={picks.hp}
          onChange={(hp) => setPicks({ hp })}
          stage={stage}
        />
        <OptionRow
          label="Enemy ATK Up"
          options={C.enemyAtk}
          value={picks.atk}
          onChange={(atk) => setPicks({ atk })}
          stage={stage}
        />
        {(stage.resists ?? []).map((el) => (
          <OptionRow
            key={el}
            label={`${ELEMENT_BY_ID[el]?.name} Resistance Up`}
            options={C.resistance}
            value={picks.res[el] ?? -1}
            onChange={(v) => setPicks({ res: { ...picks.res, [el]: v } })}
            stage={stage}
          />
        ))}

        {freeRes.length > 0 && (
          <p className="crux-free">
            Your team “{activeTeam.name}” doesn’t deal {orList(freeRes.map((el) => ELEMENT_BY_ID[el].name))} damage, so{' '}
            {freeRes.length === 1 ? 'that resistance is' : 'those resistances are'} free points.{' '}
            <button
              type="button"
              className="btn btn--quiet btn--small"
              onClick={() =>
                setPicks({
                  res: { ...picks.res, ...Object.fromEntries(freeRes.map((el) => [el, C.resistance.length - 1])) },
                })
              }
            >
              Take them at +30%
            </button>
          </p>
        )}

        <p className="crux-hp">
          Boss HP: <strong>{hps.map(fmt).join(' + ')}</strong>
          {seconds > 0 && (
            <>
              . Clearing in {seconds}s takes about <strong>{fmt(Math.ceil(hpTotal / seconds / 100) * 100)}</strong>{' '}
              damage per second
            </>
          )}
          . <span className="muted small">Bonus objectives that raise HP aren’t counted.</span>
        </p>

        <div className="crux-total" aria-live="polite">
          <span>
            ({fmt(score.basic)} basic + {fmt(score.conditions)} conditions) × {score.multiplier}
          </span>
          <strong>{fmt(score.total)}</strong>
          <button type="button" className="btn btn--quiet btn--small" onClick={() => setPicks(blankPicks())}>
            Reset
          </button>
        </div>

        {hitters.length > 0 && (
          <>
            <h4 className="crux__h">Espers that hit its weakness</h4>
            <ul className="crux-espers">
              {hitters.map((c) => (
                <li key={c.id}>
                  <a href={`#character-${c.id}`} className="crux-esper">
                    <Portrait character={c} size="md" />
                    <span>{c.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}

        <MyCrucibleTeams
          stage={stage}
          mine={mine}
          onChange={setMine}
          calcScore={score.total > score.basic * score.multiplier || picks.difficulty !== 'easy' ? score.total : 0}
          calcDifficulty={picks.difficulty}
          activeTeam={activeTeam}
          onExport={() => setExporting(true)}
        />

        {!stage.tallyOnly && (
          <>
            <h4 className="crux__h">Rewards (once per stage, by best score)</h4>
            <ul className="crux-rewards">
              {CRUCIBLE.milestones.map((m) => (
                <li key={m.score} className={score.total >= m.score ? 'is-reached' : undefined}>
                  <span className="crux-rewards__score">{fmt(m.score)}</span>
                  <span className="crux-rewards__items">
                    {m.rewards.map(([name, n]) => (
                      <span key={name} className="crux-item" title={name}>
                        <MaterialIcon name={name} size={28} />
                        <span>
                          {name} ×{fmt(n)}
                        </span>
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      {exporting && (
        <ExportDialog
          title="Hunter’s Crucible card"
          name={mine.kind === 'suggest' ? 'crucible-teams-i-suggest' : 'crucible-my-run'}
          suffix="nte-crucible"
          onClose={() => setExporting(false)}
          render={(opts) => import('../lib/crucibleCard.js').then((m) => m.renderCrucibleCard(mine, opts))}
        />
      )}
    </>
  );
}
