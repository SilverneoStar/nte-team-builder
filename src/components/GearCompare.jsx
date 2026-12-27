import { awakenLevel } from '../lib/awakenLevels.js';
import { useMemo, useState } from 'react';
import { ARCS, ARC_BY_ID } from '../data/arcs.js';
import { AWAKENINGS } from '../data/awakenings.js';
import { CARTRIDGES, CARTRIDGE_BY_ID, cartridgesFor } from '../data/gear.js';
import { useShowBeta } from '../lib/betaInfo.js';
import { cartPurpose, compareGear, critMainRule, damageMains, rankedArcs } from '../lib/gearCompare.js';
import { loadMyBuilds } from '../lib/myBuilds.js';
import { ARC_PASSIVES } from '../data/arcPassives.js';
import { arcTextAt } from '../data/arcMix.js';
import { CHARACTER_BY_ID } from '../data/characters.js';
import { PRESETS } from '../data/presets.js';
import Carousel from './Carousel.jsx';

// Tools page: two Arc + Cartridge set and main stat picks on one Esper, side by side.
// How it scores is in lib/gearCompare.js.

const fmt = (k, v) => (k === 'ATK' ? Math.round(v).toLocaleString('en') : `${Math.round(v * 10) / 10}%`);

// Pick an Arc, a Cartridge set and its main stat to compare.
function Picker({ label, value, onChange, character, showBeta, own }) {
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
      <label className="setcmp__field">
        <span>Main stat</span>
        <select value={value.main ?? ''} onChange={(e) => onChange({ ...value, main: e.target.value })}>
          <option value="">{own ? 'My build’s' : 'Suggested'}</option>
          {damageMains(character).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

const first = (c) => c.name.split(' ')[0];
const NICE = { 'ATK%': 'ATK', 'DMG%': 'DMG', 'HP%': 'HP' };
// A team buff in a few words, e.g. "ATK +15%".
const buffText = (e) => `${e.res ? 'RES ignored' : (NICE[e.stat] ?? e.stat)} +${e.value}%`;

// A and B as a carousel: one at a time on phones (swipe), side by side on wide screens. Also used by the Compare tool.
export function PairTabs({ label, children }) {
  return (
    <Carousel label={label} perView={1} perViewWide={2}>
      {children}
    </Carousel>
  );
}

// One piece of a side (Arc or Cartridge set): what it's for, and what turns on for the Esper.
function Piece({ title, extra, purpose, lines, effects }) {
  return (
    <div className="setcmp__piece">
      <b className="setcmp__piece-name">{title}</b>
      {extra && <span className="muted small">{extra}</span>}
      {purpose && <p className="setcmp__purpose">{purpose}</p>}
      {lines.length > 0 && (
        <details className="setcmp__gametext">
          <summary>Game text</summary>
          {lines.map((l, i) => (
            <p key={i} className="setcmp__piece-text">
              {l}
            </p>
          ))}
        </details>
      )}
      {effects.length > 0 && (
        <ul className="setcmp__piece-fx">
          {effects.map((e, i) => (
            <li key={i} className={e.on ? 'is-on' : 'is-off'}>
              <span aria-hidden="true">{e.on ? '✓' : '✕'}</span> {e.text.replace(/^[^:]+:\s*/, '')}
              {e.part && <em> · only some hits</em>}
              {!e.on && e.why && <em> · {e.why}</em>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// What one side gives: the Arc, the Cartridge set, then the team. Also used by the Compare tool.
export function HowItWorks({ k, s, mates = [] }) {
  const a = ARC_BY_ID[s.arc];
  const c = CARTRIDGE_BY_ID[s.cartridge];
  const fx = (slot) => s.effects.filter((e) => e.slot === slot && !e.other);
  // The same buff from one source in steps shows as one line.
  const helped = [];
  for (const e of s.helped ?? []) {
    const same = helped.find((h) => h.from === e.from && h.stat === e.stat && h.el === e.el);
    if (same) same.value += e.value;
    else helped.push({ ...e });
  }
  return (
    <div className="setcmp__how-side">
      <span className="setcmp__badge">{k}</span>
      {a && (
        <Piece
          title={a.name}
          extra={`${a.rarity} ${a.type} Arc · M${s.mix ?? 1}`}
          purpose={
            a.signature && CHARACTER_BY_ID[a.signature] ? `${first(CHARACTER_BY_ID[a.signature])}’s signature.` : null
          }
          lines={
            (ARC_PASSIVES[a.id] && arcTextAt(a.id, ARC_PASSIVES[a.id].text, s.mix ?? 1)) ??
            ARC_PASSIVES[a.id]?.text ?? [a.passive]
          }
          effects={fx('arc')}
        />
      )}
      {c && (
        <Piece
          title={c.name}
          extra={`Cartridge set${s.main ? ` · Main stat: ${s.main}` : ''} · 2-piece: ${c.two}`}
          purpose={cartPurpose(c.id)}
          lines={[c.four]}
          effects={fx('set')}
        />
      )}
      <div className="setcmp__team">
        <b>For the team</b>
        {!helped.length ? (
          <p className="muted small">No team buffs from this side.</p>
        ) : (
          <ul>
            {helped.map((e, i) => (
              <li key={i}>
                <span>
                  {buffText(e)} <em>· {e.from.replace(/ (M\d|4-pc)$/, '')}</em>
                </span>
                <span className="setcmp__who">
                  {mates.length
                    ? e.who.length
                      ? `helps ${e.who.map((id) => first(CHARACTER_BY_ID[id])).join(', ')}`
                      : 'no one in this team uses it'
                    : 'helps the team'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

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
  // The teammates team buffs are counted for: one of the community teams with this Esper, or none.
  const teams = useMemo(
    () =>
      PRESETS.filter((p) => p.members.includes(c.id))
        .map((p) => p.members.filter((id) => id !== c.id && CHARACTER_BY_ID[id]))
        .filter((t) => t.length),
    [c.id],
  );
  const [teamIx, setTeamIx] = useState(0);
  const mates = useMemo(() => teams[teamIx] ?? [], [teams, teamIx]);
  const canUseMine = !!(mine?.pieces?.length || mine?.cartStats?.main?.stat);
  const [useMine, setUseMine] = useState(canUseMine);
  const res = useMemo(
    () => compareGear(c, A, B, awakened, useMine && canUseMine ? mine : null, mates),
    [c, A, B, awakened, useMine, canUseMine, mine, mates],
  );

  const crit = res ? critMainRule(res.A, res.B) : null;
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
    ? ['ATK', 'CRIT Rate', 'CRIT DMG', 'DMG%', 'DEF ignored', 'RES ignored']
        .map((k) => {
          const va = res.A.inCombat[k] ?? 0;
          const vb = res.B.inCombat[k] ?? 0;
          return { k, va, vb, max: Math.max(va, vb, k === 'CRIT Rate' ? 100 : 30) };
        })
        .filter((r) => r.va || r.vb)
    : [];

  return (
    <section className="setcmp setcmp--bare">
      <p className="muted small">
        {useMine && canUseMine
          ? 'Your build’s Cartridge and module stats on both sides'
          : 'The best build for each side’s picks (suggested Console layout, best S-rank stats)'}
        , so the difference comes from the Arc, the set and its main stat.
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
      {teams.length > 0 && (
        <label className="setcmp__field setcmp__teampick">
          <span>Team</span>
          <select value={teamIx} onChange={(e) => setTeamIx(Number(e.target.value))}>
            {teams.map((t, i) => (
              <option key={i} value={i}>
                With {t.map((id) => first(CHARACTER_BY_ID[id])).join(', ')}
              </option>
            ))}
            <option value={-1}>No team (team buffs count in full)</option>
          </select>
        </label>
      )}
      <div className="setcmp__picks">
        <Picker
          label="A"
          value={A}
          character={c}
          showBeta={showBeta}
          own={useMine && canUseMine}
          onChange={(v) => setPair({ A: v, B })}
        />
        <span className="setcmp__vs" aria-hidden="true">
          vs
        </span>
        <Picker
          label="B"
          value={B}
          character={c}
          showBeta={showBeta}
          own={useMine && canUseMine}
          onChange={(v) => setPair({ A, B: v })}
        />
      </div>
      <button
        type="button"
        className="btn btn--quiet btn--small setcmp__crit"
        onClick={() => setPair({ A: { ...A, main: 'CRIT Rate' }, B: { ...A, main: 'CRIT DMG' } })}
      >
        CRIT Rate or CRIT DMG main stat?
      </button>

      {!res && <p className="muted small">This Esper has no Console data yet, so there’s nothing to compare.</p>}
      {res && (
        <>
          <div className={`setcmp__verdict${verdict.win ? ` is-${verdict.win}` : ''}`} role="status">
            <b>{verdict.text}</b>
            <span>{verdict.sub}</span>
          </div>
          {crit && (
            <p className="muted small">
              CRIT DMG wins from about {crit.need}% CRIT Rate in combat without a CRIT Rate Cartridge. This setup has{' '}
              {crit.have}%.
            </p>
          )}
          {[
            ['A', res.A],
            ['B', res.B],
          ].map(
            ([k, s]) =>
              s.critOver > 0 && (
                <p key={k} className="muted small">
                  {k} has {s.critOver}% CRIT Rate over the 100% cap, which does nothing.
                </p>
              ),
          )}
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
                    <dt title={`How much of what the gear does turns on for ${c.name}`}>Gear fit</dt>
                    <dd>{Math.round(s.effectFit.all * 100)}%</dd>
                  </div>
                  {s.helped.length > 0 && (
                    <div>
                      <dt>Team buffs</dt>
                      <dd>{[...new Set(s.helped.map((e) => e.from))].length}</dd>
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
          <h5 className="setcmp__chart-title">What each side gives</h5>
          <PairTabs label="What each side gives">
            <HowItWorks k="A" s={{ ...res.A, mix: A.mix }} mates={mates} />
            <HowItWorks k="B" s={{ ...res.B, mix: B.mix }} mates={mates} />
          </PairTabs>
          {res.A.effects.some((e) => e.set === 'kit') && (
            <details className="setcmp__effects">
              <summary>{c.name}’s own buffs (both sides)</summary>
              <ul>
                {res.A.effects
                  .filter((e) => e.set === 'kit')
                  .map((e, i) => (
                    <li key={i} className={e.on ? 'is-on' : 'is-off'}>
                      <span aria-hidden="true">{e.on ? '✓' : '✕'}</span> {e.text}
                      {e.part && <em> · only some hits</em>}
                      {!e.on && e.why && <em> · {e.why}</em>}
                    </li>
                  ))}
              </ul>
            </details>
          )}
          <p className="muted small">
            Fit: 40 from what the gear does for {c.name}, 60 from{' '}
            {res.damage ? 'Damage in combat' : 'team buffs (40) and Damage (20)'}. Buffs at full stacks, against a
            same-level enemy with 20% RES.
          </p>
        </>
      )}
    </section>
  );
}
