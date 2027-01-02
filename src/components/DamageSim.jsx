// Damage sim (#damage-sim): what every button does in numbers, with your stats.
import { useEffect, useRef, useState } from 'react';
import { CHARACTER_BY_ID } from '../data/characters.js';
import { ELEMENT_BY_ID } from '../data/elements.js';
import { CART_SUB_S } from '../data/cartValues.js';
import { levelStats } from '../data/levelStats.js';
import { ENEMIES, KIND_LABEL, MOVES } from '../data/moves.js';
import { simulate, stainBonus } from '../lib/damage.js';
import { fmt } from '../lib/format.js';
import Plain from './Plain.jsx';
import Portrait from './Portrait.jsx';
import '../sim.css';

const KEY = 'nte-team-builder:sim';
const START = { char: 'nitsa', of: {}, enemy: 'crucible' };
const read = () => {
  try {
    const s = { ...START, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    return MOVES[s.char] ? s : START;
  } catch {
    return START;
  }
};

/** Base ATK with an S-rank Arc (570 at Lv. 80), and a fair starting build. */
const usualStats = (id) => {
  const top = levelStats(id)?.rows.at(-1);
  const baseAtk = (top?.atk ?? 600) + 570;
  const more = Object.fromEntries(
    ['def', 'hp']
      .filter((k) => top && MOVES[id].moves.some((m) => m[6]?.by === k))
      .flatMap((k) => [
        [k, Math.round((top[k] * 2) / 10) * 10],
        [k === 'def' ? 'baseDef' : 'baseHp', top[k]],
      ]),
  );
  return { ...more, baseAtk, atk: Math.round((baseAtk * 2.2) / 10) * 10, critRate: 65, critDmg: 150, element: 37.5 };
};

const FIELDS = [
  ['atk', 'ATK', 'From the Attributes screen'],
  ['baseAtk', 'Base ATK', 'Esper + Arc; ATK % grows from it'],
  ['def', 'DEF', 'Some hits grow with it', 'def'],
  ['hp', 'Max HP', 'Some hits grow with it', 'hp'],
  ['critRate', 'CRIT Rate %'],
  ['critDmg', 'CRIT DMG %'],
  ['element', 'element'],
  ['mental', 'Mental DMG %', null, 'mental'],
  ['dmg', 'Universal DMG %'],
];
const MORE = Object.entries(KIND_LABEL).map(([k, v]) => [k, `${v} DMG %`]);
const TEAM = [
  ['teamAtk', 'ATK buffs %', 'From teammates, of your Base ATK'],
  ['teamDmg', 'DMG buffs %'],
  ['defCut', 'Enemy DEF ignored or cut %'],
  ['resCut', 'Enemy RES cut %'],
];
const LINES = [
  ['CRIT Rate', 'critRate', CART_SUB_S['CRIT Rate']],
  ['CRIT DMG', 'critDmg', CART_SUB_S['CRIT DMG']],
  ['ATK%', 'atkPct', CART_SUB_S['ATK%']],
  ['DMG%', 'dmg', CART_SUB_S['DMG%']],
  ['DEF%', 'def', CART_SUB_S['DEF%'], 'baseDef'],
  ['HP%', 'hp', CART_SUB_S['HP%'], 'baseHp'],
];
const OF = { def: 'DEF', hp: 'Max HP' };
const num = (v) => Math.min(99999, Math.max(0, parseFloat(String(v).replace(/[^0-9.]/g, '')) || 0));
const int = (n) => fmt(Math.round(n));

function Field({ k, label, hint, stats, set }) {
  return (
    <label className="sim__field">
      <span>{label}</span>
      <input
        inputMode="decimal"
        key={k + (stats[k] ?? '')}
        defaultValue={stats[k] ?? ''}
        placeholder="0"
        onBlur={(e) => set({ [k]: num(e.target.value) })}
        onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
      />
      {hint && <em className="muted small">{hint}</em>}
    </label>
  );
}

/** A section you can fold: open on computers, closed on phones until tapped. */
function Fold({ title, children }) {
  const [open, setOpen] = useState(() => !window.matchMedia('(max-width: 760px)').matches);
  return (
    <details className="sim__fold" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{title}</summary>
      {children}
    </details>
  );
}

export default function DamageSim() {
  const [s, setS] = useState(read);
  const set = (patch) => {
    const n = { ...s, ...patch };
    setS(n);
    try {
      localStorage.setItem(KEY, JSON.stringify(n));
    } catch {
      /* not remembered */
    }
  };
  const who = useRef(null);
  // On phones the Espers are one row that scrolls sideways: bring the chosen one into view.
  useEffect(() => {
    const row = who.current;
    const on = row?.querySelector('.is-on');
    if (on && row.scrollWidth > row.clientWidth)
      row.scrollLeft = on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
  }, [s.char]);
  const kit = MOVES[s.char];
  const c = CHARACTER_BY_ID[s.char];
  const element = ELEMENT_BY_ID[c.element].name;
  const mine = { counts: {}, awake: [], kept: null, stain: false, ...(s.of[s.char] ?? {}) };
  const stats = { ...usualStats(s.char), ...(mine.stats ?? {}) };
  const setMine = (patch) => set({ of: { ...s.of, [s.char]: { ...mine, ...patch } } });
  const setStats = (patch) => setMine({ stats: { ...stats, ...patch } });
  const uses = (k) => kit.moves.some((m) => m[6]?.by === k || (k === 'mental' && m[6]?.mental));
  const canStain = ['psyche', 'lakshana'].includes(c.element);
  const run = (st, awake = mine.awake) =>
    simulate(kit, st, mine.counts, { awake, enemy: s.enemy, stain: canStain && mine.stain });
  const r = run(stats);
  const top = Math.max(1, ...r.rows.map((x) => x.total));
  const share = (n) => (r.total ? Math.round((n / r.total) * 100) : 0);
  const gains = LINES.filter(([, k, , base]) => !base || uses(k))
    .map(([name, k, step, base]) => {
      const st =
        k === 'atkPct'
          ? { ...stats, atk: stats.atk + (stats.baseAtk * step) / 100 }
          : { ...stats, [k]: (stats[k] || 0) + (base ? (stats[base] * step) / 100 : step) };
      return { name, step, gain: r.total ? run(st).total / r.total - 1 : 0 };
    })
    .sort((a, b) => b.gain - a.gain);
  const diff = mine.kept ? (r.total / mine.kept - 1) * 100 : 0;
  const awakenings = Object.keys(kit.awakenings);
  return (
    <section className="tool sim">
      <h3 className="mini-title">
        Damage sim <span>all {Object.keys(MOVES).length} released Espers</span>
      </h3>
      <p className="sim__warn">
        <b>The combos here are simple examples, not the best ones.</b> Use them to compare builds on one Esper and see
        where the damage comes from, not as what you should expect to hit: that depends on your timing, team and enemy.
        Combos differ in length, so the totals don’t rank Espers against each other.
      </p>
      <div className="sim__who" ref={who} role="radiogroup" aria-label="Esper">
        {Object.keys(MOVES).map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={id === s.char}
            className={id === s.char ? 'is-on' : ''}
            onClick={() => set({ char: id })}
          >
            <Portrait character={CHARACTER_BY_ID[id]} />
            <span>{CHARACTER_BY_ID[id].name}</span>
          </button>
        ))}
      </div>

      <div className="sim__total">
        <p>
          <b>{int(r.total)}</b>{' '}
          <span className="muted">
            average damage<span className="sim__wide"> for the example combo below</span>
          </span>
        </p>
        <div>
          {mine.kept && (
            <span className={diff >= 0 ? 'sim__up' : 'sim__down'}>
              {diff >= 0 ? '+' : ''}
              {diff.toFixed(1)}% <span className="sim__wide">against your saved build </span>({int(mine.kept)})
            </span>
          )}
          <button type="button" className="btn btn--quiet" onClick={() => setMine({ kept: r.total })}>
            Save<span className="sim__wide">{mine.kept ? ' this one instead' : ' to compare'}</span>
          </button>
        </div>
      </div>

      <div className="sim__set">
        <label className="setcmp__field">
          <span>Enemy</span>
          <select value={s.enemy} onChange={(e) => set({ enemy: e.target.value })}>
            {Object.entries(ENEMIES).map(([id, e]) => (
              <option key={id} value={id}>
                {e.label} ({e.res}% RES{e.level ? `, Lv. ${e.level}` : ''})
              </option>
            ))}
          </select>
        </label>
        {awakenings.length > 0 && (
          <div className="sim__awake" role="group" aria-label="Awakenings">
            <span className="muted small">Awakenings you have</span>
            {awakenings.map((a) => {
              const on = mine.awake.includes(a);
              const gain = !on && r.total ? run(stats, [...mine.awake, a]).total / r.total - 1 : null;
              return (
                <button
                  key={a}
                  type="button"
                  aria-pressed={on}
                  className={`chip ${on ? 'is-on' : ''}`}
                  onClick={() => setMine({ awake: on ? mine.awake.filter((x) => x !== a) : [...mine.awake, a] })}
                >
                  {a}
                  {gain > 0.0005 && <span className="muted"> +{(gain * 100).toFixed(1)}%</span>}
                </button>
              );
            })}
          </div>
        )}
        {canStain && (
          <label className="sim__check">
            <input type="checkbox" checked={mine.stain} onChange={(e) => setMine({ stain: e.target.checked })} /> Enemy
            has Stain (+{Math.round(stainBonus())}% {element} DMG)
          </label>
        )}
      </div>

      <h4>What each button does</h4>
      <ul className="sim__moves">
        {r.rows.map((m) => (
          <li key={m.id} className={m.count ? '' : 'is-off'}>
            <div className="sim__what">
              <b>{m.press}</b>
              <span>
                <Plain id={c.id}>{m.does}</Plain>
              </span>
              <span className="muted small sim__nums">
                {m.flat ? `${int(m.flat)} from ${m.from}` : `${+m.ratio.toFixed(1)}% of ${OF[m.by] ?? 'ATK'}`} ·{' '}
                {int(m.plain)} normal, {int(m.crit)} CRIT
              </span>
            </div>
            <div className="sim__count">
              <button
                type="button"
                aria-label={`One less ${m.press}`}
                disabled={!m.count}
                onClick={() => setMine({ counts: { ...mine.counts, [m.id]: m.count - 1 } })}
              >
                −
              </button>
              <span>{m.count}×</span>
              <button
                type="button"
                aria-label={`One more ${m.press}`}
                disabled={m.count >= 99}
                onClick={() => setMine({ counts: { ...mine.counts, [m.id]: m.count + 1 } })}
              >
                +
              </button>
            </div>
            <div className="sim__bar">
              <i style={{ width: `${(m.total / top) * 100}%` }} />
            </div>
            <span className="sim__share">{share(m.total)}%</span>
          </li>
        ))}
      </ul>
      <p className="muted small">
        Example combo: {kit.note}{' '}
        {Object.keys(mine.counts).length > 0 && (
          <button type="button" className="sim__link" onClick={() => setMine({ counts: {} })}>
            Back to the example combo
          </button>
        )}
      </p>

      <div className="sim__cols">
        <div>
          <h4>Your stats</h4>
          <div className="sim__grid">
            {FIELDS.filter((f) => !f[3] || uses(f[3])).map(([k, label, hint]) => (
              <Field
                key={k}
                k={k}
                label={label === 'element' ? `${element} DMG %` : label}
                hint={hint}
                stats={stats}
                set={setStats}
              />
            ))}
          </div>
          <Fold title="Teammates’ buffs">
            <div className="sim__grid">
              {TEAM.map(([k, label, hint]) => (
                <Field key={k} k={k} label={label} hint={hint} stats={stats} set={setStats} />
              ))}
            </div>
          </Fold>
          <details className="sim__fold">
            <summary>More DMG Bonuses</summary>
            <div className="sim__grid">
              {MORE.map(([k, label]) => (
                <Field key={k} k={k} label={label} stats={stats} set={setStats} />
              ))}
            </div>
          </details>
        </div>
        <div className="sim__next">
          <h4>What to raise next</h4>
          <p className="muted small">One more Cartridge sub stat, for {c.name} with these stats:</p>
          <ol className="sim__gains">
            {gains.map((g) => (
              <li key={g.name}>
                <span>
                  {g.name} <span className="muted small">+{g.step}</span>
                </span>
                <b>+{(g.gain * 100).toFixed(1)}%</b>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <Fold title="What’s counted, and what isn’t">
        <p className="muted small">
          {kit.missing} Skills at Lv. 10 (one higher with 3 awakenings, where the game gives it), you at Lv. 80 and the
          enemy at Lv. {(ENEMIES[s.enemy] ?? ENEMIES.crucible).level ?? 80}, one target, not broken. Esper Cycle damage
          and teammates’ hits aren’t counted, and Arc or Cartridge effects that only work in a fight aren’t added for
          you: type them in above. Use it to compare builds, not to predict exact numbers.
        </p>
      </Fold>
    </section>
  );
}
