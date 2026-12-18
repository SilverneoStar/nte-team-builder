// "Your teams" for Hunter's Crucible (ported from the ZZZ builder's My endgame
// teams): the team you cleared a boss with, or would suggest, plus difficulty
// and score. All bosses are kept together and shared as one card.
import { useState } from 'react';
import { CHARACTERS, CHARACTER_BY_ID } from '../data/characters.js';
import { CRUCIBLE } from '../data/crucible.js';
import { emptyMine, emptyStage, filledStages, hasMine } from '../lib/myCrucible.js';
import ExportIcon from './ExportIcon.jsx';
import Portrait from './Portrait.jsx';

const OPTIONS = CHARACTERS.filter((c) => !c.upcoming)
  .slice()
  .sort((a, b) => a.name.localeCompare(b.name));
const fmt = (n) => n.toLocaleString('en-US');
const diffLabel = (id) => CRUCIBLE.difficulties.find((d) => d.id === id)?.label;

// The reader's own teams for a stage.
export default function MyCrucibleTeams({ stage, mine, onChange, calcScore, calcDifficulty, activeTeam, onExport }) {
  const entry = mine.stages[stage.id] ?? emptyStage();
  const setEntry = (patch) => onChange({ ...mine, stages: { ...mine.stages, [stage.id]: { ...entry, ...patch } } });
  const [open, setOpen] = useState(() => hasMine(mine, CRUCIBLE.stages));
  const filled = filledStages(mine, CRUCIBLE.stages);
  const total = filled.reduce((n, f) => n + (f.entry.score ?? 0), 0);
  const active = (activeTeam?.members ?? []).filter(Boolean);

  return (
    <details className="eg-mine" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="eg-mine__summary">
        <span className="mini-title">Your teams</span>
        <span className="muted small">Share the teams you used or suggest</span>
      </summary>
      <p className="muted small">
        Fill in the team you cleared {stage.boss} with, or the one you’d suggest. Every boss is kept together and shared
        as one card. Saved in this browser.
      </p>
      <div className="chips" role="radiogroup" aria-label="Card says">
        {[
          ['used', 'Teams I used'],
          ['suggest', 'Teams I suggest'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="radio"
            className="chip"
            aria-checked={mine.kind === id}
            aria-pressed={mine.kind === id}
            onClick={() => onChange({ ...mine, kind: id })}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="eg-mine__rows">
        <div className="eg-mine__row">
          <div className="eg-mine__head">
            <b>{stage.boss}</b> <span className="muted">{stage.name}</span>
          </div>
          <div className="eg-mine__slots" role="group" aria-label={`Team for ${stage.boss}`}>
            {entry.team.map((id, k) => (
              <select
                key={k}
                className="eg-mine__select"
                value={id ?? ''}
                aria-label={`${stage.boss}, slot ${k + 1}`}
                onChange={(e) => setEntry({ team: entry.team.map((x, j) => (j === k ? e.target.value || null : x)) })}
              >
                <option value="">Slot {k + 1}</option>
                {OPTIONS.map((c) => (
                  <option key={c.id} value={c.id} disabled={c.id !== id && entry.team.includes(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>
            ))}
          </div>
          <div className="eg-mine__extra">
            {active.length > 0 && (
              <button
                type="button"
                className="btn btn--quiet btn--small"
                onClick={() => setEntry({ team: entry.team.map((_, k) => activeTeam.members[k] ?? null) })}
              >
                Use “{activeTeam.name}”
              </button>
            )}
            <label className="eg-mine__buff">
              <span>Difficulty</span>
              <select value={entry.difficulty ?? ''} onChange={(e) => setEntry({ difficulty: e.target.value || null })}>
                <option value="">Not set</option>
                {CRUCIBLE.difficulties.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="eg-mine__score">
              <span>Score</span>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                placeholder="Optional"
                aria-label={`${stage.boss} score`}
                value={entry.score ?? ''}
                onChange={(e) =>
                  setEntry({ score: e.target.value === '' ? null : Math.max(0, Math.round(Number(e.target.value))) })
                }
              />
            </label>
            {calcScore > 0 && calcScore !== entry.score && (
              <button
                type="button"
                className="btn btn--quiet btn--small"
                onClick={() => setEntry({ score: calcScore, difficulty: calcDifficulty })}
              >
                Use calculator ({fmt(calcScore)})
              </button>
            )}
          </div>
        </div>
      </div>

      {filled.length > 0 && (
        <div className="eg-mine__all">
          <p className="mini-title">
            On your card{' '}
            <span>
              {filled.length === 1 ? 'one boss' : `${filled.length} bosses`} · total {fmt(total)}
            </span>
          </p>
          <ul>
            {filled.map(({ stage: st, entry: en }) => (
              <li key={st.id} className={st.id === stage.id ? 'is-here' : undefined}>
                <a href={`#endgame-${st.id}`}>{st.boss}</a>
                <span className="eg-mine__faces">
                  {en.team.filter(Boolean).map((id) => (
                    <Portrait key={id} character={CHARACTER_BY_ID[id]} size="sm" />
                  ))}
                </span>
                <span className="muted small">
                  {[diffLabel(en.difficulty), en.score != null ? fmt(en.score) : null].filter(Boolean).join(' · ')}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="eg-mine__actions">
        <button type="button" className="btn btn--primary" onClick={onExport} disabled={!filled.length}>
          <ExportIcon />
          Export my card
        </button>
        <button
          type="button"
          className="btn btn--quiet"
          onClick={() => {
            const { [stage.id]: _, ...rest } = mine.stages;
            onChange({ ...mine, stages: rest });
          }}
          disabled={!filled.some((f) => f.stage.id === stage.id)}
        >
          Clear this boss
        </button>
        <button
          type="button"
          className="btn btn--quiet"
          onClick={() => onChange(emptyMine())}
          disabled={!filled.length}
        >
          Clear all
        </button>
      </div>
    </details>
  );
}
