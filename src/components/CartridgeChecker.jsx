import { useMemo, useState } from 'react';
import { CHARACTER_BY_ID } from '../data/characters.js';
import { CARTRIDGES, CARTRIDGE_BY_ID, CARTRIDGE_MAIN_STATS, MODULE_SUB_STATS } from '../data/gear.js';
import { SHAPES, SHAPE_ORDER } from '../data/console.js';
import {
  DEFAULT_THRESHOLDS,
  GRADE_LETTERS,
  TIERS,
  allPresets,
  checkItem,
  clears,
  copyPreset,
  guidePreset,
  loadPresets,
  loadThresholds,
  savePresets,
  saveThresholds,
} from '../lib/cartCheck.js';
import { loadOwned, loadWanted, shortName } from '../lib/collection.js';
import { allMyBuilds } from '../lib/myBuilds.js';
import Portrait from './Portrait.jsx';
import { useShowBeta } from '../lib/betaInfo.js';

// "Cartridge checker" under Tools (as the ZZZ builder's Disc checker): enter a
// Cartridge or Console module, or pick one from your builds, and see which Espers
// it suits, now and once a module is levelled.

const TYPE = { 2: 'II', 3: 'III', 4: 'IV' };
const LEVELS = [0, 5, 10, 15, 20];
const blank = () => ({
  kind: 'cartridge',
  set: '',
  main: '',
  shape: 'Hen4',
  level: 20,
  subs: [0, 1, 2, 3].map(() => ({ stat: '', value: '' })),
});
const pct = (v) => `${Math.round(v * 100)}%`;
const FIT = { best: 'Main set', alt: 'Other set', off: 'Off-set' };

// A letter grade badge (S to D).
function Grade({ g, title }) {
  return (
    <span className={`disc-grade disc-grade--${g}`} title={title}>
      {g}
    </span>
  );
}

// Tools: the Cartridge checker.
export default function CartridgeChecker() {
  const [source, setSource] = useState('enter');
  const [form, setForm] = useState(blank);
  const [picked, setPicked] = useState(null);
  const [presets, setPresets] = useState(loadPresets);
  const [th, setTh] = useState(loadThresholds);
  const [group, setGroup] = useState('all');
  const [onlyUseful, setOnlyUseful] = useState(true);
  const [sort, setSort] = useState('score');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(null);
  const owned = useMemo(() => loadOwned() ?? new Set(), []);
  const wanted = useMemo(() => loadWanted(), []);

  const entered = useMemo(
    () => ({
      kind: form.kind,
      set: form.kind === 'cartridge' ? form.set || null : null,
      main: form.kind === 'cartridge' ? form.main || null : null,
      shape: form.kind === 'module' ? form.shape : null,
      level: form.kind === 'module' ? Number(form.level) : null,
      subs: form.subs.filter((x) => x.stat).map((x) => ({ stat: x.stat, value: Number(x.value) || 0 })),
    }),
    [form],
  );
  const item = source === 'enter' ? entered : picked?.item;
  const beta = useShowBeta(); // upcoming Espers' builds count only with beta info on
  const results = useMemo(
    () => (item ? checkItem(item, { presets: allPresets(presets), owned, wanted, th, sort }) : []),
    [item, presets, owned, wanted, th, sort, beta],
  );
  const shown = results.filter(
    (r) =>
      (group === 'all' ||
        (group === 'owned' && r.owned) ||
        (group === 'wanted' && r.wanted) ||
        (group === 'mine' && (r.owned || r.wanted))) &&
      (!onlyUseful || clears(r.grade, th) || clears(r.expGrade, th)) &&
      (!query || r.character.name.toLowerCase().includes(query.toLowerCase())),
  );
  const usefulNow = results.filter((r) => clears(r.grade, th));
  const setSub = (i, patch) =>
    setForm((f) => ({ ...f, subs: f.subs.map((x, k) => (k === i ? { ...x, ...patch } : x)) }));
  const updatePresets = (list) => {
    setPresets(list);
    savePresets(list);
  };
  const updateTh = (patch) => {
    const next = { ...th, ...patch };
    setTh(next);
    saveThresholds(next);
  };
  const builds = useMemo(() => allMyBuilds(), []);
  // A sub stat can't repeat, or match the Cartridge's main stat.
  const used = new Set([...form.subs.map((x) => x.stat), form.kind === 'cartridge' ? form.main : null].filter(Boolean));

  return (
    <section className="tool dcheck" aria-label="Cartridge checker">
      <h3 className="mini-title">Cartridge checker</h3>
      <p className="muted small">
        Check whether a Cartridge or Console module is worth keeping, and for whom: every Esper’s suggested build (or
        your own presets) scores it now and once a module is levelled. Owned and Wanted come from the Esper collection.
      </p>
      <div className="chips" role="tablist" aria-label="Item from">
        {[
          ['enter', 'Enter one'],
          ['builds', 'From my builds'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            className="chip"
            aria-selected={source === id}
            aria-pressed={source === id}
            onClick={() => setSource(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {source === 'enter' && (
        <div className="dcheck__form">
          <div className="dcheck__row">
            <div className="setcmp__field">
              <span>Item</span>
              <div className="dcheck__seg" role="group" aria-label="Item">
                {[
                  ['cartridge', 'Cartridge'],
                  ['module', 'Module'],
                ].map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={form.kind === k}
                    onClick={() => setForm({ ...form, kind: k })}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            {form.kind === 'cartridge' ? (
              <>
                <label className="setcmp__field dcheck__set">
                  <span>Set</span>
                  <select value={form.set} onChange={(e) => setForm({ ...form, set: e.target.value })}>
                    <option value="">Any set</option>
                    {CARTRIDGES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="setcmp__field">
                  <span>Main stat</span>
                  <select value={form.main} onChange={(e) => setForm({ ...form, main: e.target.value })}>
                    <option value="">Pick one</option>
                    {CARTRIDGE_MAIN_STATS.filter((s) => s === form.main || !form.subs.some((x) => x.stat === s)).map(
                      (s) => (
                        <option key={s}>{s}</option>
                      ),
                    )}
                  </select>
                </label>
              </>
            ) : (
              <>
                <label className="setcmp__field dcheck__set">
                  <span>Shape</span>
                  <select value={form.shape} onChange={(e) => setForm({ ...form, shape: e.target.value })}>
                    {SHAPE_ORDER.map((s) => (
                      <option key={s} value={s}>
                        Type {TYPE[SHAPES[s].type]} · {SHAPES[s].label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="setcmp__field">
                  <span>Level</span>
                  <select value={form.level} onChange={(e) => setForm({ ...form, level: Number(e.target.value) })}>
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>
                        Lv {l}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
          </div>
          <div className="dcheck__subs">
            {form.subs.map((x, i) => (
              <div key={i} className="dcheck__sub">
                <select
                  aria-label={`Sub stat ${i + 1}`}
                  value={x.stat}
                  onChange={(e) => setSub(i, { stat: e.target.value })}
                >
                  <option value="">
                    {form.kind === 'module' ? `Sub stat ${i + 1} (unlocks at Lv ${5 * (i + 1)})` : `Sub stat ${i + 1}`}
                  </option>
                  {MODULE_SUB_STATS.filter((s) => s === x.stat || !used.has(s)).map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <input
                  className="dcheck__val"
                  inputMode="decimal"
                  placeholder="Value"
                  aria-label={`Sub stat ${i + 1} value`}
                  value={x.value}
                  disabled={!x.stat}
                  onChange={(e) => setSub(i, { value: e.target.value.replace(/[^\d.]/g, '') })}
                />
              </div>
            ))}
          </div>
          <div>
            <button type="button" className="btn btn--quiet btn--small" onClick={() => setForm(blank())}>
              Clear
            </button>
            <span className="muted micro"> Values are optional: a blank one counts as an average roll.</span>
          </div>
        </div>
      )}

      {source === 'builds' && (
        <div className="dcheck__from">
          {builds.length ? (
            builds.map(({ characterId, build }) => {
              const c = CHARACTER_BY_ID[characterId];
              if (!c || !build) return null;
              const cs = build.cartStats;
              const cart = cs?.subs?.some((x) => x?.stat) && {
                kind: 'cartridge',
                set: build.cartridge ?? null,
                main: cs.main?.stat ?? null,
                subs: (cs.subs ?? []).filter((x) => x?.stat),
              };
              const mods = (build.pieces ?? build.console ?? [])
                .map((p, i) => ({
                  i,
                  item: {
                    kind: 'module',
                    shape: p.shape,
                    level: p.stats?.level ?? 20,
                    subs: (p.stats?.subs ?? []).filter((x) => x?.stat),
                  },
                }))
                .filter((x) => x.item.subs.length);
              if (!cart && !mods.length) return null;
              return (
                <div key={characterId} className="dcheck__src">
                  <span className="dcheck__src-who">
                    <Portrait character={c} size="sm" />
                    <span>{shortName(c)}</span>
                  </span>
                  <span className="dcheck__picks">
                    {cart && (
                      <button
                        type="button"
                        className="dcheck__pick"
                        aria-pressed={picked?.from === `${characterId}-c`}
                        onClick={() => setPicked({ item: cart, from: `${characterId}-c` })}
                      >
                        <b>Cartridge</b> {cart.main ?? ''}
                      </button>
                    )}
                    {mods.map((m) => (
                      <button
                        key={m.i}
                        type="button"
                        className="dcheck__pick"
                        aria-pressed={picked?.from === `${characterId}-${m.i}`}
                        onClick={() => setPicked({ item: m.item, from: `${characterId}-${m.i}` })}
                      >
                        <b>{TYPE[SHAPES[m.item.shape]?.type] ?? '?'}</b> {m.item.subs.map((x) => x.stat).join(', ')}
                      </button>
                    ))}
                  </span>
                </div>
              );
            })
          ) : (
            <p className="muted small">No saved builds yet: add one on an Esper’s My build tab.</p>
          )}
        </div>
      )}

      <Settings th={th} updateTh={updateTh} presets={presets} updatePresets={updatePresets} />

      <div className="dcheck__results">
        {!item || !(item.subs ?? []).length ? (
          <p className="muted small">
            {source === 'enter' ? 'Add at least one sub stat to see who it suits.' : 'Pick an item above.'}
          </p>
        ) : (
          <>
            <p className="dcheck__summary">
              {usefulNow.length ? (
                <>
                  <b>Useful for {usefulNow.length}</b> build{usefulNow.length > 1 ? 's' : ''} at {th.useful} or better
                  {usefulNow.filter((r) => r.owned).length > 0 &&
                    `, ${usefulNow.filter((r) => r.owned).length} of them your Espers`}
                  . Best:{' '}
                  {usefulNow
                    .slice(0, 3)
                    .map((r) => shortName(r.character))
                    .join(', ')}
                  .
                </>
              ) : (
                <>
                  <b>Not useful yet</b> for any build at {th.useful} or better
                  {results.some((r) => clears(r.expGrade, th)) ? ', but it could be once levelled.' : '.'}
                </>
              )}
            </p>
            <div className="dcheck__filters">
              <div className="chips" role="group" aria-label="Espers">
                {[
                  ['all', 'All Espers'],
                  ['mine', 'Owned + wanted'],
                  ['owned', `Owned (${owned.size})`],
                  ['wanted', `Wanted (${wanted.size})`],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className="chip"
                    aria-pressed={group === id}
                    onClick={() => setGroup(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label className="dcheck__check small">
                <input type="checkbox" checked={onlyUseful} onChange={(e) => setOnlyUseful(e.target.checked)} />{' '}
                {th.useful} or better (now or levelled)
              </label>
              <input
                className="dcheck__search"
                type="search"
                placeholder="Search Espers"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <label className="setcmp__field dcheck__sort">
                <span>Sort</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="score">Score now</option>
                  {item.kind === 'module' && <option value="potential">Once levelled</option>}
                  <option value="name">Name</option>
                </select>
              </label>
            </div>
            {shown.length ? (
              <ol className="dcheck__list">
                {shown.map((r) => {
                  const key = r.preset.id;
                  const isOpen = open === key;
                  return (
                    <li
                      key={key}
                      className={`dcheck__item${isOpen ? ' is-open' : ''}${item.kind === 'module' ? '' : ' no-pot'}`}
                    >
                      <button
                        type="button"
                        className="dcheck__head"
                        aria-expanded={isOpen}
                        onClick={() => setOpen(isOpen ? null : key)}
                      >
                        <Portrait character={r.character} size="sm" />
                        <span className="dcheck__who">
                          <b>{r.character.name}</b>
                          <span className="muted micro">
                            {r.preset.guide ? 'Suggested build' : r.preset.name}
                            {r.preset.team?.length > 0 &&
                              ` · with ${r.preset.team.map((id) => shortName(CHARACTER_BY_ID[id])).join(', ')}`}
                            {r.owned ? ' · owned' : r.wanted ? ' · wanted' : ''}
                          </span>
                        </span>
                        <span className="dcheck__tags">
                          {r.setFit !== 'none' && <span className={`dcheck__fit is-${r.setFit}`}>{FIT[r.setFit]}</span>}
                          {!r.mainOk && <span className="dcheck__fit is-off">Main</span>}
                        </span>
                        <span className="dcheck__score">
                          <Grade g={r.grade} title={`Now: ${pct(r.pct)}`} />
                          <span className="micro">{pct(r.pct)}</span>
                        </span>
                        {item.kind === 'module' && (
                          <span className="dcheck__pot" title="Once levelled: expected (best case)">
                            {r.left ? (
                              <>
                                → <Grade g={r.expGrade} /> <span className="micro muted">best {r.bestGrade}</span>
                              </>
                            ) : (
                              <span className="micro muted">maxed</span>
                            )}
                          </span>
                        )}
                      </button>
                      {isOpen && (
                        <div className="dcheck__detail">
                          <ul className="dcheck__rolls">
                            {r.rolls.map((x) => (
                              <li key={x.stat} className={x.w ? 'is-on' : 'is-off'}>
                                <span>{x.stat}</span>
                                <span className="micro">
                                  {x.guessed ? (
                                    <span title="No value entered: counted as an average roll">
                                      ~{Math.round(x.q * 100)}%
                                    </span>
                                  ) : x.q < 1 ? (
                                    `${Math.round(x.q * 100)}%`
                                  ) : (
                                    ''
                                  )}
                                </span>
                                <span className={`dcheck__tier is-${(x.tier ?? 'none').split('·')[0]}`}>
                                  {x.tier
                                    ? x.tier.includes('flat')
                                      ? `${x.tier.split('·')[0]} (flat)`
                                      : x.tier
                                    : 'unused'}
                                </span>
                              </li>
                            ))}
                          </ul>
                          <p className="small">
                            Now <b>{pct(r.pct)}</b>
                            {r.left > 0 && (
                              <>
                                {' '}
                                · {r.left} sub stat{r.left > 1 ? 's' : ''} still to unlock: expected{' '}
                                <b>{pct(r.expPct)}</b>, best case <b>{pct(r.bestPct)}</b>
                              </>
                            )}
                            .
                          </p>
                          {r.notes.length > 0 && (
                            <p className="muted small">
                              {r.notes.map((n) => n[0].toUpperCase() + n.slice(1)).join(' · ')}.
                            </p>
                          )}
                          <p className="muted micro">
                            Sub stats: T1 {r.preset.tiers.T1.join(', ') || '—'} · T2{' '}
                            {r.preset.tiers.T2.join(', ') || '—'} · T3 {r.preset.tiers.T3.join(', ') || '—'} · Main:{' '}
                            {r.preset.mains.join(' / ') || 'any'} · Sets:{' '}
                            {r.preset.sets.map((s) => CARTRIDGE_BY_ID[s]?.name).join(', ') || 'any'}
                          </p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="muted small">No builds match these filters.</p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

// Checker settings: presets and grade thresholds.
function Settings({ th, updateTh, presets, updatePresets }) {
  const [charId, setCharId] = useState('');
  const [editing, setEditing] = useState(null);
  const chars = useMemo(
    () =>
      allPresets([])
        .map((p) => CHARACTER_BY_ID[p.characterId])
        .sort((a, b) => a.name.localeCompare(b.name)),
    [],
  );
  const mine = presets.filter((p) => p.characterId === charId);
  const edit = presets.find((p) => p.id === editing);
  const put = (p) => updatePresets(presets.map((x) => (x.id === p.id ? p : x)));
  const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const setTier = (stat, tier) => {
    const tiers = Object.fromEntries(TIERS.map((t) => [t, edit.tiers[t].filter((s) => s !== stat)]));
    if (tier) tiers[tier] = [...tiers[tier], stat];
    put({ ...edit, tiers });
  };
  const c = CHARACTER_BY_ID[charId];
  const g = c && guidePreset(c.id);

  return (
    <details className="dcheck__settings">
      <summary>Presets and rating thresholds</summary>
      <div className="dcheck__th">
        <span className="small">Grade at</span>
        {['S', 'A', 'B', 'C'].map((x) => (
          <label key={x} className="dcheck__thin">
            <Grade g={x} />
            <input
              type="number"
              min="0"
              max="100"
              value={th[x]}
              onChange={(e) => updateTh({ [x]: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
            />
            %
          </label>
        ))}
        <label className="dcheck__thin">
          Useful from
          <select value={th.useful} onChange={(e) => updateTh({ useful: e.target.value })}>
            {GRADE_LETTERS.slice(0, 4).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn--quiet btn--small" onClick={() => updateTh(DEFAULT_THRESHOLDS)}>
          Reset
        </button>
      </div>
      <div className="dcheck__presets">
        <label className="setcmp__field">
          <span>Presets for</span>
          <select
            value={charId}
            onChange={(e) => {
              setCharId(e.target.value);
              setEditing(null);
            }}
          >
            <option value="">Pick an Esper</option>
            {chars.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        {c && (
          <div className="dcheck__plist">
            <p className="micro muted">
              Suggested: T1 {g?.tiers.T1.join(', ') || '—'} · T2 {g?.tiers.T2.join(', ') || '—'} · T3{' '}
              {g?.tiers.T3.join(', ') || '—'}
            </p>
            {mine.map((p) => (
              <div key={p.id} className="dcheck__prow">
                <button
                  type="button"
                  className="chip"
                  aria-pressed={editing === p.id}
                  onClick={() => setEditing(editing === p.id ? null : p.id)}
                >
                  {p.name}
                  {p.team?.length ? ` · with ${p.team.map((id) => shortName(CHARACTER_BY_ID[id])).join(', ')}` : ''}
                  {p.replaces ? ' · replaces suggested' : ''}
                </button>
                <button
                  type="button"
                  className="btn btn--quiet btn--small"
                  onClick={() => updatePresets(presets.filter((x) => x.id !== p.id))}
                >
                  Delete
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn--small"
              onClick={() => {
                const p = copyPreset(c.id);
                updatePresets([...presets, p]);
                setEditing(p.id);
              }}
            >
              + New preset from the suggested build
            </button>
          </div>
        )}
        {edit && (
          <div className="dcheck__edit">
            <div className="dcheck__row">
              <label className="setcmp__field">
                <span>Name</span>
                <input value={edit.name} onChange={(e) => put({ ...edit, name: e.target.value.slice(0, 40) })} />
              </label>
              <label className="setcmp__field">
                <span>For a team with (optional)</span>
                <select
                  value=""
                  onChange={(e) =>
                    e.target.value &&
                    put({ ...edit, team: [...new Set([...(edit.team ?? []), e.target.value])].slice(0, 3) })
                  }
                >
                  <option value="">
                    {edit.team?.length
                      ? `With ${edit.team.map((id) => shortName(CHARACTER_BY_ID[id])).join(', ')}`
                      : 'Any team'}
                  </option>
                  {chars
                    .filter((x) => x.id !== edit.characterId)
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                </select>
              </label>
              {edit.team?.length > 0 && (
                <button type="button" className="btn btn--quiet btn--small" onClick={() => put({ ...edit, team: [] })}>
                  Any team
                </button>
              )}
              <label className="dcheck__check small">
                <input
                  type="checkbox"
                  checked={!!edit.replaces}
                  onChange={(e) => put({ ...edit, replaces: e.target.checked })}
                />{' '}
                Use instead of the suggested build
              </label>
            </div>
            <p className="micro muted">Sub stat tiers: T1 counts most, T2 about half as much, T3 a little.</p>
            <div className="dcheck__tiers">
              {MODULE_SUB_STATS.map((s) => {
                const cur = TIERS.find((t) => edit.tiers[t].includes(s)) ?? '';
                return (
                  <div key={s} className="dcheck__tierrow">
                    <span>{s}</span>
                    <div className="dcheck__seg" role="group" aria-label={`${s} tier`}>
                      {['', ...TIERS].map((t) => (
                        <button key={t || 'none'} type="button" aria-pressed={cur === t} onClick={() => setTier(s, t)}>
                          {t || '—'}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="dcheck__mains">
              <span className="micro muted">Main</span>
              {CARTRIDGE_MAIN_STATS.map((m) => (
                <button
                  key={m}
                  type="button"
                  className="chip chip--small"
                  aria-pressed={edit.mains.includes(m)}
                  onClick={() => put({ ...edit, mains: toggle(edit.mains, m) })}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="dcheck__mains">
              <span className="micro muted">Sets</span>
              {CARTRIDGES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="chip chip--small"
                  aria-pressed={edit.sets.includes(s.id)}
                  onClick={() => put({ ...edit, sets: toggle(edit.sets, s.id) })}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <p className="micro muted">The first set picked is the one modules are checked against (its shapes).</p>
          </div>
        )}
      </div>
    </details>
  );
}
