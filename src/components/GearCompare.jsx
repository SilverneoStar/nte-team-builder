import { awakenLevel } from '../lib/awakenLevels.js';
import { useMemo, useState } from 'react';
import { ARCS, ARC_BY_ID } from '../data/arcs.js';
import { AWAKENINGS } from '../data/awakenings.js';
import { CARTRIDGES, CARTRIDGE_BY_ID, cartridgesFor } from '../data/gear.js';
import { useShowBeta } from '../lib/betaInfo.js';
import { compareGear, rankedArcs } from '../lib/gearCompare.js';
import { loadMyBuilds } from '../lib/myBuilds.js';

// Tools page: two Arc + Cartridge set picks on one Esper, side by side.
// How it scores is in lib/gearCompare.js.

const fmt = (k, v) => (k === 'ATK' ? Math.round(v).toLocaleString('en') : `${Math.round(v * 10) / 10}%`);

// Pick an Arc and Cartridges to compare.
function Picker({ label, value, onChange, character, showBeta }) {
  const ranked = rankedArcs(character);
  const arcs = ARCS.filter((a) => a.type === character.arcType && (!a.upcoming || showBeta));
  const rest = arcs.filter((a) => !ranked.includes(a.id));
  const sets = cartridgesFor(character);
  return (
    <div className="setcmp__side" data-side={label}>
      <span className="setcmp__badge">{label}</span>
      <div className="setcmp__wrow">
        <label className="setcmp__field">
          <span>Arc</span>
          <select value={value.arc ?? ''} onChange={(e) => onChange({ ...value, arc: e.target.value })}>
            {ranked.length > 0 && (
              <optgroup label="Recommended">
                {ranked
                  .filter((id) => ARC_BY_ID[id])
                  .map((id) => (
                    <option key={id} value={id}>
                      {ARC_BY_ID[id].name}
                      {ARC_BY_ID[id].signature === character.id ? ' (signature)' : ''}
                    </option>
                  ))}
              </optgroup>
            )}
            <optgroup label={`Other ${character.arcType} Arcs`}>
              {rest.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.rarity})
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <label className="setcmp__field">
          <span>Mixing</span>
          <select value={value.mix} onChange={(e) => onChange({ ...value, mix: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5].map((m) => (
              <option key={m} value={m}>
                M{m}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="setcmp__field">
        <span>Cartridge set</span>
        <select value={value.cartridge ?? ''} onChange={(e) => onChange({ ...value, cartridge: e.target.value })}>
          {sets.length > 0 && (
            <optgroup label="Recommended">
              {sets.map((id) => (
                <option key={id} value={id}>
                  {CARTRIDGE_BY_ID[id].name}
                </option>
              ))}
            </optgroup>
          )}
          <optgroup label="Other sets">
            {CARTRIDGES.filter((c) => !sets.includes(c.id)).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
    </div>
  );
}

const rankText = (r) => (r === 0 ? '#1 pick' : r > 0 ? `#${r + 1} pick` : 'Not in the guides');

// Compare two gear setups side by side.
export default function GearCompare({ character: c }) {
  const showBeta = useShowBeta();
  const mine = useMemo(() => loadMyBuilds()[c.id] ?? null, [c.id]);
  const [{ A, B }, setPair] = useState(() => {
    const arcs = rankedArcs(c);
    const sets = cartridgesFor(c);
    const mix = Math.min(5, (mine?.arcDupes ?? 0) + 1);
    const A = { arc: mine?.arc ?? arcs[0] ?? null, cartridge: mine?.cartridge ?? sets[0] ?? CARTRIDGES[0].id, mix };
    const B = {
      arc: arcs.find((x) => x !== A.arc) ?? A.arc,
      cartridge: sets.find((x) => x !== A.cartridge) ?? A.cartridge,
      mix: 1,
    };
    return { A, B };
  });
  const list = AWAKENINGS[c.id] ?? [];
  const [awakened, setAwakened] = useState(() => (mine?.awakeningOrder ?? []).slice(0, awakenLevel(c.id)));
  const canUseMine = !!(mine?.pieces?.length || mine?.cartStats?.main?.stat);
  const [useMine, setUseMine] = useState(canUseMine);
  const res = useMemo(
    () => compareGear(c, A, B, awakened, useMine && canUseMine ? mine : null),
    [c, A, B, awakened, useMine, canUseMine, mine],
  );

  let verdict = null;
  if (res) {
    const d = res.B.fit - res.A.fit;
    const g = res.gain;
    const out = `Damage in combat: B is ${Math.abs(g) < 0.05 ? 'level with' : `${Math.abs(g).toFixed(1)}% ${g > 0 ? 'higher than' : 'lower than'}`} A.`;
    verdict =
      Math.abs(d) <= 2
        ? { text: `About even for ${c.name}`, sub: out }
        : { win: d > 0 ? 'B' : 'A', text: `${d > 0 ? 'B' : 'A'} fits ${c.name} better`, sub: out };
  }
  const rows = res
    ? ['ATK', 'CRIT Rate', 'CRIT DMG', 'DMG%', 'DEF ignored', 'RES ignored'].map((k) => {
        const va = res.A.inCombat[k] ?? 0;
        const vb = res.B.inCombat[k] ?? 0;
        return { k, va, vb, max: Math.max(va, vb, k === 'CRIT Rate' ? 100 : 30) };
      })
    : [];

  return (
    <section className="setcmp setcmp--bare">
      <p className="muted small">
        {useMine && canUseMine
          ? `Both sides use your ${c.name} build’s Cartridge and module stats (from My build): on a side with your set, your build as it is; on the other, your rolls moved onto that set’s Console layout.`
          : 'Each side is the best build for its picks: the suggested Console layout for that Cartridge set and the recommended stats at their best S-rank values, so the difference comes from the Arc and set.'}{' '}
        {c.name}’s passives and the Awakenings below count on both sides.
      </p>
      {canUseMine ? (
        <label className="setcmp__mine">
          <input type="checkbox" checked={useMine} onChange={(e) => setUseMine(e.target.checked)} /> Use my build’s sub
          stats
        </label>
      ) : (
        <p className="muted small">
          Save {c.name}’s build under My build to compare with your own Cartridge and module sub stats.
        </p>
      )}
      {list.length > 0 && (
        <fieldset className="setcmp__awaken">
          <legend>Awakenings (both sides)</legend>
          {list.map((aw) => (
            <label key={aw.id} title={`${aw.name}: ${aw.effect}`}>
              <input
                type="checkbox"
                checked={awakened.includes(aw.id)}
                onChange={(e) =>
                  setAwakened((cur) => (e.target.checked ? [...cur, aw.id] : cur.filter((x) => x !== aw.id)))
                }
              />
              {aw.id}
            </label>
          ))}
        </fieldset>
      )}
      <div className="setcmp__picks">
        <Picker label="A" value={A} character={c} showBeta={showBeta} onChange={(v) => setPair({ A: v, B })} />
        <span className="setcmp__vs" aria-hidden="true">
          vs
        </span>
        <Picker label="B" value={B} character={c} showBeta={showBeta} onChange={(v) => setPair({ A, B: v })} />
      </div>

      {!res && <p className="muted small">This Esper has no Console data yet, so there’s nothing to compare.</p>}
      {res && (
        <>
          <div className={`setcmp__verdict${verdict.win ? ` is-${verdict.win}` : ''}`} role="status">
            <b>{verdict.text}</b>
            <span>{verdict.sub}</span>
          </div>
          <div className="setcmp__kpis">
            {[
              ['A', res.A],
              ['B', res.B],
            ].map(([k, s]) => (
              <div key={k} className={`setcmp__kpi${verdict.win === k ? ' is-win' : ''}`}>
                <div className="setcmp__fit">
                  <span className="setcmp__badge">{k}</span>
                  <b>{s.fit}</b>
                  <span className="muted small">/100 fit</span>
                </div>
                <div className="setcmp__meter" aria-hidden="true">
                  <i style={{ width: `${s.fit}%` }} />
                </div>
                <dl>
                  <div>
                    <dt>Damage</dt>
                    <dd>{k === 'A' ? '100' : (100 + res.gain).toFixed(1)}</dd>
                  </div>
                  <div>
                    <dt>Arc</dt>
                    <dd>{rankText(s.rankArc)}</dd>
                  </div>
                  <div>
                    <dt>Cartridge set</dt>
                    <dd>{rankText(s.rankSet)}</dd>
                  </div>
                  {s.squad['ATK%'] + s.squad['CRIT DMG'] + s.squad['DMG%'] > 0 && (
                    <div>
                      <dt>Team buff</dt>
                      <dd>
                        {[
                          s.squad['ATK%'] && `ATK +${s.squad['ATK%']}%`,
                          s.squad['CRIT DMG'] && `CRIT DMG +${s.squad['CRIT DMG']}%`,
                          s.squad['DMG%'] && `DMG +${s.squad['DMG%']}%`,
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            ))}
          </div>
          <h5 className="setcmp__chart-title">In combat, at full stacks</h5>
          <div className="setcmp__chart">
            {rows.map((r) => (
              <div key={r.k} className="setcmp__row">
                <span className="setcmp__label">{r.k === 'DMG%' ? 'DMG bonus' : r.k}</span>
                <div className="setcmp__bars">
                  {[
                    ['A', r.va],
                    ['B', r.vb],
                  ].map(([k, v]) => (
                    <div key={k} className={`setcmp__bar setcmp__bar--${k}`}>
                      <span className="setcmp__track">
                        <i style={{ width: `${Math.max(2, (v / r.max) * 100)}%` }} />
                      </span>
                      <span className="setcmp__val">
                        <b>{k}</b> {fmt(r.k, v)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <details className="setcmp__effects">
            <summary>What each side turns on</summary>
            {[
              ['A', res.A.effects.filter((e) => e.set !== 'kit')],
              ['B', res.B.effects.filter((e) => e.set !== 'kit')],
              [`${c.name} (both sides)`, res.A.effects.filter((e) => e.set === 'kit')],
            ].map(([k, l]) => (
              <ul key={k}>
                <li className="setcmp__effects-head">
                  {k.length === 1 ? <span className="setcmp__badge">{k}</span> : <b>{k}</b>}
                </li>
                {k.length > 1 && !l.length && (
                  <li className="is-off">Nothing in their passives or chosen Awakenings this comparison counts.</li>
                )}
                {l.map((e, i) => (
                  <li key={i} className={e.on ? 'is-on' : 'is-off'}>
                    <span aria-hidden="true">{e.on ? '✓' : '✕'}</span> {e.text}
                    {e.part && <em> · counted at half, only some hits</em>}
                    {!e.on && e.why && <em> · {e.why}</em>}
                  </li>
                ))}
              </ul>
            ))}
          </details>
          <p className="muted small">
            Fit: 40 from where the Arc and set sit in the guides, 60 from{' '}
            {res.damage ? 'Damage in combat' : 'team buffs (40) and Damage (20)'}. Buffs are at full stacks; Arc
            passives grow by a quarter per extra copy (M5 doubles them), so real fights land a bit lower for both.
          </p>
        </>
      )}
    </section>
  );
}
