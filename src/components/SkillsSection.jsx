// A character's Skills tab: combat skills, passives and a skill materials planner.
import { Suspense, lazy, useState } from 'react';
import MaterialIcon from './MaterialIcon.jsx';
import { LIFE_MAX, SKILL_LEVEL_COSTS, SKILL_MAX, SKILLS, skillCost } from '../data/skills.js';
import { PASSIVES } from '../data/passives.js';
import BetaHidden from './BetaHidden.jsx';
import { isBeta, useShowBeta } from '../lib/betaInfo.js';
import StatText from './StatText.jsx';
import { NameList } from './Plain.jsx';
import SkillOrder from './SkillOrder.jsx';
import { SKILL_PRIORITY } from '../data/skillPriority.js';
import SkillIcon, { SkillIconCredit } from './SkillIcon.jsx';
import { fmt } from '../lib/format.js';
import { PRESS } from '../data/press.js';
import { BuildViewPick, Glance, firstSentence, useBuildView } from './BuildView.jsx';

const MoveNumbers = lazy(() => import('./MoveNumbers.jsx'));

// "Basic Attack (Enhanced)" shows as the skill type with a smaller note under it.
function SkillType({ type }) {
  const m = /^(.*?) \((.+)\)$/.exec(type);
  return (
    <span className={`skill-type${m ? ' skill-type--variant' : ''}`}>
      {m ? m[1] : type}
      {m && <small>{m[2]}</small>}
    </span>
  );
}

const LEVELS = Array.from({ length: SKILL_MAX }, (_, i) => i + 1);

// A character's combat skills and passives, plus a planner for the materials
// needed to level them.
export default function SkillsSection({ character }) {
  const data = SKILLS[character.id];
  const showBeta = useShowBeta();
  const betaPas = isBeta(character.id, 'passives') && !showBeta;
  const pas = betaPas ? null : PASSIVES[character.id];
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(SKILL_MAX);
  const [passives, setPassives] = useState(true);
  const [life, setLife] = useState(true);
  const [showLevels, setShowLevels] = useState(false);
  const [view, setView] = useBuildView('skills');

  if (!data) {
    return (
      <section>
        <h3 className="mini-title">Skills</h3>
        <p className="muted small">Skills will be added once they’re published.</p>
      </section>
    );
  }

  if (view === 'simple')
    return (
      <section aria-labelledby="skills-title">
        <h3 id="skills-title" className="mini-title">
          Skills
        </h3>
        <BuildViewPick scope="skills" view={view} onChange={setView} />
        {SKILL_PRIORITY[character.id] && (
          <div className="awaken-order">
            <p className="awaken-order__title">
              Level-up priority <span>which skills to raise first</span>
            </p>
            <SkillOrder character={character} />
          </div>
        )}
        <Glance
          rows={data.combat
            .filter((sk) => (showBeta || !sk.beta) && !/\(/.test(sk.type))
            .map((sk) => ({
              label: sk.type,
              art: <SkillIcon character={character.id} k={sk.type} placeholder />,
              name: sk.name ?? 'Not published yet',
              sub: sk.summary && <StatText id={character.id}>{firstSentence(sk.summary)}</StatText>,
            }))}
        />
        {PRESS[character.id]?.remember && (
          <p>
            <b>If you remember one thing:</b> <StatText id={character.id}>{PRESS[character.id].remember}</StatText>
          </p>
        )}
        <SkillIconCredit character={character.id} />
      </section>
    );

  const cost = skillCost(character.id, { from, to, passives, life });

  return (
    <>
      <section aria-labelledby="skills-title">
        <h3 id="skills-title" className="mini-title">
          Combat skills <span>max Lv {SKILL_MAX}</span>
        </h3>
        <BuildViewPick scope="skills" view={view} onChange={setView} />
        {SKILL_PRIORITY[character.id] && (
          <div className="awaken-order">
            <p className="awaken-order__title">
              Level-up priority <span>which skills to raise first</span>
            </p>
            <SkillOrder character={character} />
          </div>
        )}
        <ol className="skill-list">
          {data.combat
            .filter((sk) => showBeta || !sk.beta)
            .map((sk) => (
              <li key={sk.type}>
                <SkillType type={sk.type} />
                <span className="awaken-body">
                  <b className="skill-name">
                    <SkillIcon character={character.id} k={sk.type.replace(/ \(.+\)$/, '')} placeholder />
                    {sk.name ?? 'Not published yet'}
                  </b>
                  {sk.summary && (
                    <span>
                      <StatText id={character.id}>{sk.summary}</StatText>
                    </span>
                  )}
                </span>
              </li>
            ))}
        </ol>

        {view === 'detailed' && (
          <>
            <h3 className="mini-title skill-life-title">Damage of each move</h3>
            <Suspense fallback={<p className="muted small">Loading…</p>}>
              <MoveNumbers id={character.id} name={character.name} />
            </Suspense>
          </>
        )}

        <h3 className="mini-title skill-life-title">
          Passives <span>unlocked with skill cards</span>
        </h3>
        {pas ? (
          <ol className="skill-list">
            {[
              ['Passive 1', pas.p1, 'p1'],
              ['Passive 2', pas.p2, 'p2'],
            ].map(([label, ps, key]) => (
              <li key={label}>
                <span className="skill-type skill-type--passive">{label}</span>
                <span className="awaken-body">
                  <b className="skill-name">
                    <SkillIcon character={character.id} k={key} />
                    {ps.name}
                    {[ps.boosts]
                      .flat()
                      .filter(Boolean)
                      .map((b) => (
                        <span key={b} className="passive-boost">
                          {b} Enhancement
                        </span>
                      ))}
                  </b>
                  <span>
                    <StatText id={character.id}>{ps.text}</StatText>
                  </span>
                </span>
              </li>
            ))}
          </ol>
        ) : betaPas ? (
          <BetaHidden what={`${character.name}’s passives`} />
        ) : (
          <p className="muted small">Passives will be added once they’re published.</p>
        )}

        {pas?.core && (
          <>
            <h3 className="mini-title skill-life-title">Core mechanic</h3>
            <p className="small">
              <b className="skill-name">
                <SkillIcon character={character.id} k="core" />
                {pas.core.name}.
              </b>{' '}
              <StatText id={character.id}>{pas.core.text}</StatText>
            </p>
          </>
        )}

        {pas?.trait && (
          <>
            <h3 className="mini-title skill-life-title">Other abilities</h3>
            <ol className="skill-list">
              <li>
                <span className="skill-type skill-type--trait">Trait</span>
                <span className="awaken-body">
                  <b className="skill-name">
                    <SkillIcon character={character.id} k="trait" />
                    {pas.trait.name}
                  </b>
                  <span>
                    <StatText>{pas.trait.text}</StatText>
                  </span>
                </span>
              </li>
            </ol>
          </>
        )}
        <NameList character={character} />
        <SkillIconCredit character={character.id} />
      </section>

      {cost && (
        <section className="ascend" aria-labelledby="skillmats-title">
          <div className="ascend__head">
            <h3 id="skillmats-title" className="mini-title">
              Skill materials
            </h3>
            <div className="ascend__range">
              <label>
                <span>All 4 skills, Lv</span>
                <select
                  id="skill-from"
                  value={from}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setFrom(v);
                    if (to < v) setTo(v);
                  }}
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <span aria-hidden="true">→</span>
              <label>
                <span className="sr-only">Target skill level</span>
                <select id="skill-to" value={to} onChange={(e) => setTo(Number(e.target.value))}>
                  {LEVELS.filter((l) => l >= from).map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          <div className="skill-opts">
            <label className="check">
              <input type="checkbox" checked={passives} onChange={(e) => setPassives(e.target.checked)} />
              Include both passives
            </label>
            <label className="check">
              <input type="checkbox" checked={life} onChange={(e) => setLife(e.target.checked)} />
              Include overworld ability (Lv 1 → {LIFE_MAX})
            </label>
          </div>

          {cost.length === 0 ? (
            <p className="muted small">Nothing needed for this range.</p>
          ) : (
            <ul className="mats">
              {cost.map((m) => (
                <li key={`${m.name}-${m.source ?? ''}`} className={`mat mat--${m.kind}`}>
                  <MaterialIcon name={m.name} />
                  <span className="mat__qty">{fmt(m.qty)}</span>
                  <span className="mat__name">
                    {m.name}
                    {m.source && <span className="mat__src">{m.source}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            className="btn btn--quiet ascend__toggle"
            aria-expanded={showLevels}
            onClick={() => setShowLevels((v) => !v)}
          >
            {showLevels ? 'Hide' : 'Show'} cost per level
          </button>
          {showLevels && (
            <div className="table-wrap">
              <table className="phase-table">
                <thead>
                  <tr>
                    <th scope="col">One skill</th>
                    <th scope="col">Skill cards + family</th>
                    <th scope="col" className="num-l">
                      Weekly
                    </th>
                    <th scope="col" className="num">
                      Beetle Coin
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SKILL_LEVEL_COSTS.map((r) => (
                    <tr key={r.level} className={r.level > from && r.level <= to ? 'in-range' : undefined}>
                      <td>
                        Lv {r.level - 1} → {r.level}
                      </td>
                      <td>
                        {r.qty} + {r.qty} × tier {r.tier}
                      </td>
                      <td className="num-l">{r.weekly || '—'}</td>
                      <td className="num">{fmt(r.coins)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="muted small">
            Each of the 4 combat skills costs the same. Life skill amounts vary between guides (56–96 Dreamless Seeds);
            check in-game.
          </p>
        </section>
      )}
    </>
  );
}
