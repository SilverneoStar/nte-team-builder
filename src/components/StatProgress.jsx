// "Stat progress" (ported from the ZZZ builder): a bar for each of the guides'
// endgame stat goals. Numbers come from your build (faded) until you type your
// own from the in-game Attributes screen.
import { useState } from 'react';
import { ENDGAME } from '../data/endgame.js';
import { estimateStats, fmtGoal, goalsOf, loadMyStats, saveMyStats } from '../lib/statGoals.js';

// The reader's stats against the goals.
export default function StatProgress({ character: c, build }) {
  const goals = goalsOf(c);
  const [mine, setMine] = useState(() => loadMyStats(c.id));
  const [shownFor, setShownFor] = useState(c.id);
  if (shownFor !== c.id) {
    setShownFor(c.id);
    setMine(loadMyStats(c.id));
  }
  if (!goals.length || c.upcoming) return null;
  const est = estimateStats(c, build);
  const eff = { ...est, ...mine };
  const fromBuild = (stat) => !Number.isFinite(mine[stat]) && Number.isFinite(est[stat]);
  const set = (stat, raw) => {
    const v = parseFloat(String(raw).replace(/[,%\s]/g, ''));
    const next = { ...mine };
    if (Number.isFinite(v)) next[stat] = v;
    else delete next[stat];
    setMine(next);
    saveMyStats(c.id, next);
  };
  const have = goals.filter((g) => Number.isFinite(eff[g.stat]));
  const met = have.filter((g) => eff[g.stat] >= g.value);
  // Next: the goal furthest behind.
  const behind = have
    .filter((g) => eff[g.stat] < g.value)
    .sort((a, b) => eff[a.stat] / a.value - eff[b.stat] / b.value)[0];
  const note = ENDGAME[c.id]?.notes?.find((n) => /before|after|buff/i.test(n));
  return (
    <section className="statprog" aria-labelledby="statprog-title">
      <div className="statprog__head">
        <span id="statprog-title" className="mini-title">
          Stat progress <span>toward the guides’ endgame stats</span>
        </span>
        {have.length > 0 && (
          <span className={`statprog__count${met.length === goals.length ? ' is-done' : ''}`}>
            {met.length}/{goals.length} goals
          </span>
        )}
      </div>
      {goals.map((g) => {
        const v = eff[g.stat];
        const est1 = fromBuild(g.stat);
        const pct = Number.isFinite(v) ? Math.min(100, (v / g.value) * 100) : 0;
        const done = Number.isFinite(v) && v >= g.value;
        return (
          <div
            key={g.stat}
            className={`statprog__row${done ? ' is-done' : ''}${est1 ? ' is-est' : ''}`}
            title={est1 ? 'Worked out from your build: type your in-game number to use it instead' : undefined}
          >
            <span className="statprog__label">{g.label}</span>
            <label className="statprog__bar">
              <span className="statprog__fill" style={{ width: `${pct}%` }} />
              <span className="statprog__nums">
                <input
                  inputMode="decimal"
                  aria-label={`Your ${g.label}`}
                  placeholder={est1 ? String(v) : 'yours'}
                  defaultValue={Number.isFinite(mine[g.stat]) ? mine[g.stat] : ''}
                  key={`${c.id}-${g.stat}`}
                  onChange={(e) => set(g.stat, e.target.value)}
                />
                <span>
                  / {fmtGoal(g.value, g.pct)}
                  {g.top ? `–${fmtGoal(g.top, g.pct)}` : ''}
                </span>
              </span>
            </label>
            <span className="statprog__tick" role="img" aria-label={done ? 'Reached' : 'Not yet'}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M7 12.5l3.2 3.2L17 9" />
              </svg>
            </span>
          </div>
        );
      })}
      {have.length > 0 && (
        <dl className="statprog__sum">
          <div>
            <dt>Next</dt>
            <dd>
              {behind
                ? `${behind.label} · ${fmtGoal(behind.value - eff[behind.stat], behind.pct)} to go`
                : met.length === goals.length
                  ? 'All goals met'
                  : 'Type the rest of your stats'}
            </dd>
          </div>
        </dl>
      )}
      {goals.some((g) => fromBuild(g.stat)) && (
        <p className="muted small statprog__hint">
          <span className="statprog__estdot" aria-hidden="true" /> Faded numbers are worked out from your build (Lv 80,
          out of combat, set effects and Arc passives not counted). Type your in-game number to replace one.
        </p>
      )}
      {note && <p className="muted small statprog__hint">{note}</p>}
    </section>
  );
}
